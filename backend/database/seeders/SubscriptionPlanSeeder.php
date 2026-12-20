<?php

namespace Database\Seeders;

use App\Enums\SubscriptionPlanName;
use App\Models\SubscriptionPlan;
use Illuminate\Database\Seeder;

class SubscriptionPlanSeeder extends Seeder
{
    public function run(): void
    {
        SubscriptionPlan::updateOrCreate(['name' => SubscriptionPlanName::FREE], [
            'display_name' => 'Free',
            'max_agents' => 3,
            'monthly_ticket_limit' => 100,
            'features' => ['knowledge_base'],
            'price_monthly' => 0,
        ]);

        SubscriptionPlan::updateOrCreate(['name' => SubscriptionPlanName::PRO], [
            'display_name' => 'Pro',
            'max_agents' => 15,
            'monthly_ticket_limit' => 2000,
            'features' => ['knowledge_base', 'ai_features', 'analytics'],
            'price_monthly' => 49,
        ]);

        SubscriptionPlan::updateOrCreate(['name' => SubscriptionPlanName::ENTERPRISE], [
            'display_name' => 'Enterprise',
            'max_agents' => null,
            'monthly_ticket_limit' => null,
            'features' => ['knowledge_base', 'ai_features', 'analytics', 'priority_support', 'sso'],
            'price_monthly' => 199,
        ]);
    }
}
