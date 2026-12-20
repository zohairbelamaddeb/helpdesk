<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Http\Request;

class SubscriptionController extends Controller
{
    public function currentPlan(Request $request)
    {
        $subscription = Subscription::with('plan')
            ->where('organization_id', $request->user()->organization_id)
            ->latest()
            ->first();

        $agentCount = User::where('organization_id', $request->user()->organization_id)
            ->where('role', 'support_agent')->count();

        return $this->success([
            'subscription' => $subscription,
            'current_agent_count' => $agentCount,
            'agent_limit_reached' => $subscription?->hasReachedAgentLimit($agentCount) ?? false,
            'ticket_limit_reached' => $subscription?->hasReachedTicketLimit() ?? false,
        ]);
    }

    // --- Super Admin plan management -----------------------------------

    public function listPlans()
    {
        return $this->success(SubscriptionPlan::all());
    }

    public function createPlan(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'in:free,pro,enterprise'],
            'display_name' => ['required', 'string', 'max:255'],
            'max_agents' => ['nullable', 'integer', 'min:1'],
            'monthly_ticket_limit' => ['nullable', 'integer', 'min:1'],
            'features' => ['nullable', 'array'],
            'price_monthly' => ['required', 'numeric', 'min:0'],
        ]);

        $plan = SubscriptionPlan::create($validated);

        return $this->success($plan, 'Plan created.', 201);
    }

    public function updatePlan(Request $request, SubscriptionPlan $plan)
    {
        $validated = $request->validate([
            'display_name' => ['sometimes', 'string', 'max:255'],
            'max_agents' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'monthly_ticket_limit' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'features' => ['sometimes', 'array'],
            'price_monthly' => ['sometimes', 'numeric', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $plan->update($validated);

        return $this->success($plan->fresh(), 'Plan updated.');
    }

    public function assignPlanToOrganization(Request $request)
    {
        $validated = $request->validate([
            'organization_id' => ['required', 'exists:organizations,id'],
            'plan_id' => ['required', 'exists:subscription_plans,id'],
        ]);

        $subscription = Subscription::create([
            'organization_id' => $validated['organization_id'],
            'subscription_plan_id' => $validated['plan_id'],
            'status' => 'active',
            'starts_at' => now(),
            'current_period_started_at' => now(),
        ]);

        return $this->success($subscription->load('plan'), 'Plan assigned.', 201);
    }
}
