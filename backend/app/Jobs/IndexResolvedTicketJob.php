<?php

namespace App\Jobs;

use App\Models\Ticket;
use App\Services\AI\AIResolutionMemoryService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

/**
 * Section 18-G background indexing: after a ticket is resolved, generate
 * and store its resolution-memory embedding for future semantic recall.
 */
class IndexResolvedTicketJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 2;

    public function __construct(public readonly int $ticketId) {}

    public function handle(AIResolutionMemoryService $service): void
    {
        $ticket = Ticket::withoutGlobalScopes()->find($this->ticketId);

        if ($ticket) {
            $service->indexResolvedTicket($ticket);
        }
    }
}
