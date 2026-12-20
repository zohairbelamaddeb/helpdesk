<?php

namespace App\Jobs;

use App\Enums\TicketStatus;
use App\Models\Ticket;
use App\Models\TicketHistory;
use App\Notifications\SlaDeadlineWarningNotification;
use App\Services\SlaService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

/**
 * Section 12: run by the Laravel Scheduler every few minutes. Warns
 * assigned agents of approaching deadlines, flags overdue tickets, and
 * auto-escalates according to the organization's SLA configuration.
 */
class CheckSlaDeadlinesJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function handle(SlaService $slaService): void
    {
        Ticket::withoutGlobalScopes()
            ->whereNotIn('status', [TicketStatus::RESOLVED, TicketStatus::CLOSED])
            ->whereNotNull('resolution_due_at')
            ->chunkById(200, function ($tickets) use ($slaService) {
                foreach ($tickets as $ticket) {
                    $this->processTicket($ticket, $slaService);
                }
            });
    }

    private function processTicket(Ticket $ticket, SlaService $slaService): void
    {
        if ($ticket->isOverdue()) {
            $ticket->assignedAgent?->notify(new SlaDeadlineWarningNotification($ticket, isOverdue: true));

            if ($slaService->autoEscalatesFor($ticket) && $ticket->status !== TicketStatus::ESCALATED) {
                $ticket->status = TicketStatus::ESCALATED;
                $ticket->save();

                TicketHistory::create([
                    'organization_id' => $ticket->organization_id,
                    'ticket_id' => $ticket->id,
                    'event' => 'auto_escalated',
                    'meta' => ['reason' => 'sla_breach'],
                ]);
            }

            return;
        }

        if ($slaService->isApproachingDeadline($ticket)) {
            $ticket->assignedAgent?->notify(new SlaDeadlineWarningNotification($ticket, isOverdue: false));
        }
    }
}
