<?php

namespace App\Policies;

use App\Models\User;

class UserPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isSuperAdmin() || $user->isCompanyAdmin();
    }

    public function view(User $user, User $target): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->organization_id === $target->organization_id
            && ($user->isCompanyAdmin() || $user->id === $target->id);
    }

    public function update(User $user, User $target): bool
    {
        if ($user->id === $target->id) {
            return true; // profile self-management
        }

        return $user->isCompanyAdmin() && $user->organization_id === $target->organization_id;
    }

    public function manageAgents(User $user): bool
    {
        return $user->isCompanyAdmin();
    }

    public function delete(User $user, User $target): bool
    {
        return $user->isCompanyAdmin() && $user->organization_id === $target->organization_id && $user->id !== $target->id;
    }
}
