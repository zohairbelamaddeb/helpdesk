<?php

namespace App\Services;

use App\Enums\TicketStatus;
use App\Jobs\ClassifyTicketJob;
use App\Jobs\IndexResolvedTicketJob;
use App\Models\Ticket;
use App\Models\TicketHistory;
use App\Models\User;
use App\Notifications\TicketStatusChangedNotification;
use Illuminate\Support\Facades\DB;

class TicketService
{
    public function __construct(
        private readonly SlaService $slaService,
        private readonly TicketAssignmentService $assignmentService,
    ) {}

    public function createTicket(User $client, array $data): Ticket
    {
        return DB::transaction(function () use ($client, $data) {
            $ticket = Ticket::create([
                'organization_id' => $client->organization_id,
                'client_id' => $client->id,
                'reference' => $this->generateReference($client->organization_id),
                'title' => $data['title'],
                'description' => $data['description'],
                'category' => $data['category'] ?? null,
                'priority' => $data['priority'] ?? 'medium',
                'status' => TicketStatus::NEW,
            ]);

            $this->slaService->applyDeadlines($ticket);
            $ticket->save();

            TicketHistory::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'actor_id' => $client->id,
                'event' => 'created',
            ]);

            // AI classification (if configured) runs in the background and,
            // once done, triggers auto-assignment -- this keeps ticket
            // creation fast and fully functional even without AI.
            ClassifyTicketJob::dispatch($ticket->id)->afterCommit();

            // Attempt immediate assignment too (covers the no-AI / AI-disabled
            // case, and re-runs harmlessly if classification already assigned it).
            if (! $ticket->assigned_agent_id) {
                $this->assignmentService->autoAssign($ticket->fresh());
            }

            return $ticket->fresh();
        });
    }

    public function changeStatus(Ticket $ticket, TicketStatus $newStatus, User $actor): Ticket
    {
        $oldStatus = $ticket->status;

        if ($oldStatus === $newStatus) {
            return $ticket;
        }

        $ticket->status = $newStatus;

        if ($newStatus === TicketStatus::RESOLVED) {
            $ticket->resolved_at = now();
        }

        if ($newStatus === TicketStatus::CLOSED) {
            $ticket->closed_at = now();
        }

        $ticket->save();

        TicketHistory::create([
            'organization_id' => $ticket->organization_id,
            'ticket_id' => $ticket->id,
            'actor_id' => $actor->id,
            'event' => 'status_changed',
            'field' => 'status',
            'old_value' => $oldStatus->value,
            'new_value' => $newStatus->value,
        ]);

        $ticket->client->notify(new TicketStatusChangedNotification($ticket, $oldStatus->value));

        if ($newStatus === TicketStatus::RESOLVED) {
            IndexResolvedTicketJob::dispatch($ticket->id)->afterCommit();
        }

        return $ticket;
    }

    private function generateReference(int $organizationId): string
    {
        $count = Ticket::forOrganization($organizationId)->withTrashed()->count() + 1;

        return 'HD-'.str_pad((string) $organizationId, 3, '0', STR_PAD_LEFT).'-'.str_pad((string) $count, 5, '0', STR_PAD_LEFT);
    }
}
