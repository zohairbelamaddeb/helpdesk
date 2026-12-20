<?php

namespace App\Policies;

use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return true; // each controller/query still scopes to tenant + role
    }

    public function view(User $user, Ticket $ticket): bool
    {
        if ($user->organization_id !== $ticket->organization_id) {
            return false;
        }

        return match (true) {
            $user->isCompanyAdmin() => true,
            $user->isSupportAgent() => $this->agentCanAccessTicket($user, $ticket),
            $user->isClient() => $ticket->client_id === $user->id,
            default => false,
        };
    }

    public function create(User $user): bool
    {
        return $user->isClient();
    }

    public function update(User $user, Ticket $ticket): bool
    {
        if ($user->organization_id !== $ticket->organization_id) {
            return false;
        }

        return $user->isCompanyAdmin()
            || ($user->isSupportAgent() && $ticket->assigned_agent_id === $user->id);
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->organization_id === $ticket->organization_id && $user->isCompanyAdmin();
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return $user->organization_id === $ticket->organization_id && $user->isCompanyAdmin();
    }

    public function claim(User $user, Ticket $ticket): bool
    {
        return $user->organization_id === $ticket->organization_id
            && $user->isSupportAgent()
            && $ticket->assigned_agent_id === null
            && $this->agentCanAccessTicket($user, $ticket);
    }

    public function addInternalNote(User $user, Ticket $ticket): bool
    {
        if ($user->organization_id !== $ticket->organization_id || ! $user->isStaff()) {
            return false;
        }

        // Company Admin can note any ticket; an agent only one they can
        // actually access (assigned to them, or still unassigned and
        // within their reach) -- matches view() so an agent never gets
        // to write on a ticket they aren't even allowed to read.
        return $user->isCompanyAdmin() || $this->agentCanAccessTicket($user, $ticket);
    }

    public function reply(User $user, Ticket $ticket): bool
    {
        if ($user->organization_id !== $ticket->organization_id) {
            return false;
        }

        return $user->isCompanyAdmin()
            || ($user->isSupportAgent() && $ticket->assigned_agent_id === $user->id)
            || ($user->isClient() && $ticket->client_id === $user->id);
    }

    public function useAiFeatures(User $user, Ticket $ticket): bool
    {
        if ($user->organization_id !== $ticket->organization_id || ! $user->isStaff()) {
            return false;
        }

        return $user->isCompanyAdmin() || $this->agentCanAccessTicket($user, $ticket);
    }

    public function rate(User $user, Ticket $ticket): bool
    {
        return $user->isClient() && $ticket->client_id === $user->id && $ticket->status->value === 'resolved';
    }

    /**
     * Shared visibility/access rule for Support Agents (section 5-C / 9).
     *
     * An agent may access a ticket when:
     *   - it is assigned to them, OR
     *   - it is still unassigned AND either has no department resolved yet
     *     (the general unassigned queue) or is routed to a department they
     *     belong to.
     *
     * An agent must NEVER access a ticket assigned to a different agent,
     * nor an unassigned ticket routed to a department they don't belong
     * to. This is the single source of truth for agent ticket access --
     * TicketController::index must filter listings with the exact same
     * rule, or an agent could see a ticket in a list that a subsequent
     * `show`/reply/AI call then (correctly) rejects.
     */
    private function agentCanAccessTicket(User $user, Ticket $ticket): bool
    {
        if ($ticket->assigned_agent_id !== null) {
            return $ticket->assigned_agent_id === $user->id;
        }

        if ($ticket->department_id === null) {
            return true;
        }

        return $user->departments()->where('departments.id', $ticket->department_id)->exists();
    }
}
