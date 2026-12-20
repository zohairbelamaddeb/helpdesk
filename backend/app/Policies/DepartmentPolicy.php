<?php

namespace App\Policies;

use App\Models\Department;
use App\Models\User;

class DepartmentPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function manage(User $user, ?Department $department = null): bool
    {
        if ($department && $user->organization_id !== $department->organization_id) {
            return false;
        }

        return $user->isCompanyAdmin();
    }
}
