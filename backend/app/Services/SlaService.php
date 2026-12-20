<?php

namespace App\Services;

use App\Models\SlaConfiguration;
use App\Models\Ticket;

/**
 * Section 12: SLA and Priority Management.
 * Computes response/resolution deadlines from the organization's
 * per-priority SLA configuration (falls back to sane defaults when the
 * Company Admin has not configured SLA rules yet).
 */
class SlaService
{
    private const array DEFAULTS = [
        'urgent' => ['response_minutes' => 30, 'resolution_minutes' => 240],
        'high' => ['response_minutes' => 60, 'resolution_minutes' => 480],
        'medium' => ['response_minutes' => 240, 'resolution_minutes' => 1440],
        'low' => ['response_minutes' => 480, 'resolution_minutes' => 4320],
    ];

    public function applyDeadlines(Ticket $ticket): void
    {
        $config = SlaConfiguration::forOrganization($ticket->organization_id)
            ->where('priority', $ticket->priority->value)
            ->first();

        $responseMinutes = $config->response_minutes ?? self::DEFAULTS[$ticket->priority->value]['response_minutes'];
        $resolutionMinutes = $config->resolution_minutes ?? self::DEFAULTS[$ticket->priority->value]['resolution_minutes'];

        $base = $ticket->created_at ?? now();

        $ticket->response_due_at = $base->copy()->addMinutes($responseMinutes);
        $ticket->resolution_due_at = $base->copy()->addMinutes($resolutionMinutes);
    }

    public function autoEscalatesFor(Ticket $ticket): bool
    {
        $config = SlaConfiguration::forOrganization($ticket->organization_id)
            ->where('priority', $ticket->priority->value)
            ->first();

        return $config?->auto_escalate ?? true;
    }

    public function isApproachingDeadline(Ticket $ticket, int $warningWindowMinutes = 60): bool
    {
        if (! $ticket->resolution_due_at) {
            return false;
        }

        return $ticket->isOpen()
            && now()->lt($ticket->resolution_due_at)
            && now()->diffInMinutes($ticket->resolution_due_at, false) <= $warningWindowMinutes;
    }
}
