<?php

namespace App\Models;

use App\Enums\UserRole;
use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Auth\MustVerifyEmail as MustVerifyEmailTrait;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable implements MustVerifyEmail
{
    use BelongsToOrganization, HasApiTokens, HasFactory, MustVerifyEmailTrait, Notifiable, SoftDeletes;

    protected $fillable = [
        'organization_id', 'name', 'email', 'password', 'role',
        'phone', 'avatar_path', 'is_active',
        'specializations', 'is_available', 'max_concurrent_tickets',
    ];

    protected $hidden = [
        'password', 'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'role' => UserRole::class,
        'is_active' => 'boolean',
        'is_available' => 'boolean',
        'specializations' => 'array',
    ];

    // --- Role helpers -----------------------------------------------------

    public function isSuperAdmin(): bool
    {
        return $this->role === UserRole::SUPER_ADMIN;
    }

    public function isCompanyAdmin(): bool
    {
        return $this->role === UserRole::COMPANY_ADMIN || $this->isActingCompanyAdmin();
    }

    /**
     * If the organization has no active Company Admin, its oldest active
     * Support Agent temporarily receives organization-management access.
     */
    public function isActingCompanyAdmin(): bool
    {
        if (! $this->isSupportAgent() || ! $this->organization_id || ! $this->is_active) {
            return false;
        }

        $organizationUsers = static::query()->where('organization_id', $this->organization_id);

        if ((clone $organizationUsers)->where('role', UserRole::COMPANY_ADMIN->value)->where('is_active', true)->exists()) {
            return false;
        }

        $firstActiveAgentId = (clone $organizationUsers)
            ->where('role', UserRole::SUPPORT_AGENT->value)
            ->where('is_active', true)
            ->orderBy('created_at')
            ->orderBy('id')
            ->value('id');

        return (int) $firstActiveAgentId === (int) $this->id;
    }

    public function isSupportAgent(): bool
    {
        return $this->role === UserRole::SUPPORT_AGENT;
    }

    public function isClient(): bool
    {
        return $this->role === UserRole::CLIENT;
    }

    public function isStaff(): bool
    {
        return in_array($this->role, [UserRole::COMPANY_ADMIN, UserRole::SUPPORT_AGENT], true);
    }

    // --- Relationships ------------------------------------------------

    public function departments(): BelongsToMany
    {
        return $this->belongsToMany(Department::class);
    }

    public function assignedTickets(): HasMany
    {
        return $this->hasMany(Ticket::class, 'assigned_agent_id');
    }

    public function clientTickets(): HasMany
    {
        return $this->hasMany(Ticket::class, 'client_id');
    }

    public function activeAssignedTicketsCount(): int
    {
        return $this->assignedTickets()
            ->whereNotIn('status', ['resolved', 'closed'])
            ->count();
    }

    public function hasCapacity(): bool
    {
        return $this->is_available && $this->activeAssignedTicketsCount() < $this->max_concurrent_tickets;
    }
}
