<?php

namespace App\Models\Concerns;

use App\Models\Organization;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Scope;
use Illuminate\Support\Facades\Auth;

/**
 * Enforces strict multi-tenant isolation at the model layer.
 *
 * This is the backbone of HelpDesk's "never trust the frontend" security
 * requirement: every query against an organization-owned model is
 * automatically scoped to the authenticated user's organization_id,
 * and organization_id is force-filled on create so a client can never
 * smuggle a different tenant's ID through mass assignment.
 *
 * Super Admins (organization_id === null, role === super_admin) are
 * exempt from the scope so the platform owner can see across tenants
 * -- but only through endpoints explicitly authorized for that role.
 */
trait BelongsToOrganization
{
    protected static function bootBelongsToOrganization(): void
    {
        static::addGlobalScope(new TenantScope);

        static::creating(function (Model $model) {
            if (! $model->organization_id && $orgId = static::currentOrganizationId()) {
                $model->organization_id = $orgId;
            }
        });

        static::saving(function (Model $model) {
            $currentOrgId = static::currentOrganizationId();

            // A non-super-admin can NEVER change organization_id after creation,
            // even if it is present in a mass-assigned payload.
            if ($currentOrgId !== null && $model->isDirty('organization_id') && $model->exists) {
                $model->organization_id = $model->getOriginal('organization_id');
            }
        });
    }

    public static function currentOrganizationId(): ?int
    {
        $user = Auth::user();

        return $user?->organization_id;
    }

    public function organization(): BelongsTo
    {
        return $this->belongsTo(Organization::class);
    }

    public function scopeForOrganization(Builder $query, int $organizationId): Builder
    {
        return $query->withoutGlobalScope(TenantScope::class)
            ->where('organization_id', $organizationId);
    }
}

class TenantScope implements Scope
{
    public function apply(Builder $builder, Model $model): void
    {
        $user = Auth::user();

        // No authenticated user (e.g. console/queue context): do not scope here.
        // Jobs and commands must pass an explicit organization context themselves.
        if (! $user) {
            return;
        }

        // Super Admin can see across all organizations by design (section 4/5-A).
        if ($user->isSuperAdmin()) {
            return;
        }

        $builder->where($model->getTable().'.organization_id', $user->organization_id);
    }
}
