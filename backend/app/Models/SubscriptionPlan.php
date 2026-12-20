<?php

namespace App\Models;

use App\Enums\SubscriptionPlanName;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class SubscriptionPlan extends Model
{
    use HasFactory;

    protected $fillable = [
        'name', 'display_name', 'max_agents', 'monthly_ticket_limit', 'features', 'price_monthly', 'is_active',
    ];

    protected $casts = [
        'name' => SubscriptionPlanName::class,
        'features' => 'array',
        'is_active' => 'boolean',
        'price_monthly' => 'decimal:2',
    ];

    public function subscriptions(): HasMany
    {
        return $this->hasMany(Subscription::class);
    }

    public function hasFeature(string $feature): bool
    {
        return in_array($feature, $this->features ?? [], true);
    }
}
