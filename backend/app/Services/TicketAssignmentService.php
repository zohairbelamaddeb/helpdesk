<?php

namespace App\Services;

use App\Enums\TicketStatus;
use App\Models\Department;
use App\Models\Ticket;
use App\Models\TicketAssignment;
use App\Models\TicketHistory;
use App\Models\User;
use App\Notifications\TicketAssignedNotification;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Section 9: Automatic Ticket Assignment.
 *
 * Real (non-simulated) rules-based assignment algorithm:
 *   1. Resolve the ticket's department from its category.
 *   2. Find agents in that department who specialize in the category.
 *   3. Filter out unavailable / inactive / overloaded agents.
 *   4. Prefer the agent with the fewest active tickets (fair distribution).
 *   5. Assign, record history + an auditable TicketAssignment row, notify.
 *   6. If nobody is eligible, leave the ticket unassigned in its routed
 *      department queue (or the general queue when no department applies).
 */
class TicketAssignmentService
{
    public function autoAssign(Ticket $ticket): bool
    {
        $department = $this->resolveDepartment($ticket);

        if ($department) {
            $ticket->department_id = $department->id;
        }

        $agent = $this->selectAgent($ticket, $department);

        if (! $agent) {
            $ticket->save();

            TicketHistory::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'event' => 'unassigned_queue',
                'meta' => ['reason' => 'no_eligible_agent'],
            ]);

            return false;
        }

        $this->assignTicketToAgent($ticket, $agent, method: 'automatic', reason: 'auto_assignment_algorithm');

        return true;
    }

    public function manualAssign(Ticket $ticket, User $agent, User $assignedBy): void
    {
        $this->assignTicketToAgent($ticket, $agent, method: 'manual', assignedBy: $assignedBy);
    }

    /** Let a reachable agent take ownership of an unassigned ticket safely. */
    public function claim(Ticket $ticket, User $agent): bool
    {
        return DB::transaction(function () use ($ticket, $agent) {
            $lockedTicket = Ticket::query()->lockForUpdate()->findOrFail($ticket->id);

            if ($lockedTicket->assigned_agent_id !== null || ! $agent->hasCapacity()) {
                return false;
            }

            $this->assignTicketToAgent(
                $lockedTicket,
                $agent,
                method: 'manual',
                assignedBy: null,
                reason: 'agent_claim',
            );

            return true;
        });
    }

    public function reassign(Ticket $ticket, User $newAgent, User $assignedBy): void
    {
        DB::transaction(function () use ($ticket, $newAgent, $assignedBy) {
            $ticket->assignments()
                ->whereNull('unassigned_at')
                ->update(['unassigned_at' => now()]);

            TicketHistory::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'actor_id' => $assignedBy->id,
                'event' => 'reassigned',
                'field' => 'assigned_agent_id',
                'old_value' => (string) $ticket->assigned_agent_id,
                'new_value' => (string) $newAgent->id,
            ]);

            $this->assignTicketToAgent($ticket, $newAgent, method: 'manual', assignedBy: $assignedBy, reason: 'manual_reassignment');
        });
    }

    private function resolveDepartment(Ticket $ticket): ?Department
    {
        // General requests belong to the shared company queue so any support
        // agent can handle them, regardless of department configuration.
        if (! $ticket->category || in_array($ticket->category, ['general_inquiry', 'other'], true)) {
            return null;
        }

        return Department::forOrganization($ticket->organization_id)
            ->where('is_active', true)
            ->get()
            ->first(fn (Department $d) => $d->handlesCategory($ticket->category));
    }

    private function selectAgent(Ticket $ticket, ?Department $department): ?User
    {
        $query = User::forOrganization($ticket->organization_id)
            ->where('role', 'support_agent')
            ->where('is_active', true)
            ->where('is_available', true);

        if ($department) {
            $query->whereHas('departments', fn ($q) => $q->where('departments.id', $department->id));
        }

        $eligibleAgents = $this->eligibleAgents($query->get(), $ticket);

        // A small organization may not have an agent in the matching
        // department (or all its members may be at capacity). Let another
        // available company agent handle it instead of stranding the ticket.
        if ($eligibleAgents->isEmpty() && $department) {
            $fallbackAgents = User::forOrganization($ticket->organization_id)
                ->where('role', 'support_agent')
                ->where('is_active', true)
                ->where('is_available', true)
                ->get();
            $eligibleAgents = $this->eligibleAgents($fallbackAgents, $ticket);
        }

        if ($eligibleAgents->isEmpty()) {
            return null;
        }

        // Prefer agents with fewer active tickets for fair distribution.
        return $eligibleAgents->sortBy(fn (User $agent) => $agent->activeAssignedTicketsCount())->first();
    }

    private function eligibleAgents(Collection $agents, Ticket $ticket): Collection
    {
        return $agents->filter(function (User $agent) use ($ticket) {
            // Specialization match when the agent declares specializations;
            // agents with no declared specialization are considered generalists.
            $specializes = empty($agent->specializations) || in_array($ticket->category, $agent->specializations, true);

            return $specializes && $agent->hasCapacity();
        });
    }

    private function assignTicketToAgent(Ticket $ticket, User $agent, string $method, ?User $assignedBy = null, string $reason = 'manual_assignment'): void
    {
        DB::transaction(function () use ($ticket, $agent, $method, $assignedBy, $reason) {
            $previousAgentId = $ticket->assigned_agent_id;

            $ticket->assigned_agent_id = $agent->id;
            if ($ticket->status->value === 'new') {
                $ticket->status = TicketStatus::OPEN;
            }
            $ticket->save();

            TicketAssignment::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'agent_id' => $agent->id,
                'assigned_by' => $assignedBy?->id,
                'method' => $method,
                'reason' => $reason,
            ]);

            TicketHistory::create([
                'organization_id' => $ticket->organization_id,
                'ticket_id' => $ticket->id,
                'actor_id' => $assignedBy?->id,
                'event' => $previousAgentId ? 'reassigned' : 'assigned',
                'field' => 'assigned_agent_id',
                'old_value' => $previousAgentId ? (string) $previousAgentId : null,
                'new_value' => (string) $agent->id,
            ]);

            $agent->notify(new TicketAssignedNotification($ticket));
        });
    }
}
