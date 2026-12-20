<?php

namespace App\Models;

use App\Models\Concerns\BelongsToOrganization;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Subscription extends Model
{
    use BelongsToOrganization, HasFactory;

    protected $fillable = [
        'organization_id', 'subscription_plan_id', 'status', 'starts_at', 'ends_at',
        'tickets_used_this_period', 'current_period_started_at',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'current_period_started_at' => 'datetime',
    ];

    public function plan(): BelongsTo
    {
        return $this->belongsTo(SubscriptionPlan::class, 'subscription_plan_id');
    }

    public function hasReachedTicketLimit(): bool
    {
        $limit = $this->plan->monthly_ticket_limit;

        return $limit !== null && $this->tickets_used_this_period >= $limit;
    }

    public function hasReachedAgentLimit(int $currentAgentCount): bool
    {
        $limit = $this->plan->max_agents;

        return $limit !== null && $currentAgentCount >= $limit;
    }
}
