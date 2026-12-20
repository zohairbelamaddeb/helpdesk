<?php

namespace App\Jobs;

use App\Models\Ticket;
use App\Services\AI\AIClassificationService;
use App\Services\AI\Exceptions\AIProviderException;
use App\Services\TicketAssignmentService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

/**
 * Runs AI classification for a newly created ticket in the background so
 * ticket creation itself is never slowed down by (or dependent on) the AI
 * provider. If AI is unavailable or misconfigured, this job fails
 * gracefully and the ticket simply stays with its client-submitted (or
 * unassigned) category -- the rest of the platform is unaffected.
 */
class ClassifyTicketJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 2;

    public function __construct(public readonly int $ticketId) {}

    public function handle(AIClassificationService $classifier, TicketAssignmentService $assignmentService): void
    {
        $ticket = Ticket::withoutGlobalScopes()->find($this->ticketId);

        if (! $ticket || $ticket->category) {
            return; // ticket gone, or client/agent already set a category
        }

        try {
            $result = $classifier->classify($ticket);

            $ticket->category = $result['category'];
            $ticket->ai_classified = true;
            $ticket->save();

            if (! $ticket->assigned_agent_id) {
                $assignmentService->autoAssign($ticket->fresh());
            }
        } catch (AIProviderException $e) {
            Log::info('ai.classification_skipped', ['ticket_id' => $this->ticketId, 'reason' => $e->getMessage()]);
        }
    }
}
