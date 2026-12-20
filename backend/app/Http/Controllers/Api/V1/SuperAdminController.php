<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\OrganizationStatus;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Resources\OrganizationResource;
use App\Http\Resources\UserResource;
use App\Models\Organization;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Section 5-A: Super Admin platform-wide management.
 * Every method here is gated by the `role:super_admin` middleware on
 * the route group -- never by a frontend check.
 */
class SuperAdminController extends Controller
{
    public function listOrganizations(Request $request)
    {
        $organizations = Organization::withoutGlobalScopes()
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', "%{$request->search}%"))
            ->withCount('users', 'tickets')
            ->paginate($request->integer('per_page', 20));

        return $this->success(OrganizationResource::collection($organizations)->response()->getData(true));
    }

    public function createOrganization(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'admin_name' => ['required', 'string', 'max:255'],
            'admin_email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:8'],
            'plan_id' => ['nullable', 'exists:subscription_plans,id'],
        ]);

        $organization = Organization::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']).'-'.Str::random(4),
            'status' => OrganizationStatus::ACTIVE,
        ]);

        User::create([
            'organization_id' => $organization->id,
            'name' => $validated['admin_name'],
            'email' => $validated['admin_email'],
            'password' => Hash::make($validated['password']),
            'role' => UserRole::COMPANY_ADMIN,
        ]);

        if ($plan = SubscriptionPlan::find($validated['plan_id'] ?? null)) {
            Subscription::create([
                'organization_id' => $organization->id,
                'subscription_plan_id' => $plan->id,
                'status' => 'active',
                'starts_at' => now(),
                'current_period_started_at' => now(),
            ]);
        }

        return $this->success(new OrganizationResource($organization), 'Organization created.', 201);
    }

    public function updateStatus(Request $request, Organization $organization)
    {
        $validated = $request->validate(['status' => ['required', 'in:active,suspended,pending']]);

        $organization->update([
            'status' => $validated['status'],
            'suspended_at' => $validated['status'] === 'suspended' ? now() : null,
        ]);

        return $this->success(new OrganizationResource($organization->fresh()), 'Organization status updated.');
    }

    public function listUsers(Request $request)
    {
        $users = User::withoutGlobalScopes()
            ->when($request->filled('organization_id'), fn ($q) => $q->where('organization_id', $request->organization_id))
            ->when($request->filled('role'), fn ($q) => $q->where('role', $request->role))
            ->paginate($request->integer('per_page', 20));

        return $this->success(UserResource::collection($users)->response()->getData(true));
    }

    public function platformStats()
    {
        return $this->success([
            'total_organizations' => Organization::withoutGlobalScopes()->count(),
            'active_organizations' => Organization::withoutGlobalScopes()->where('status', OrganizationStatus::ACTIVE)->count(),
            'suspended_organizations' => Organization::withoutGlobalScopes()->where('status', OrganizationStatus::SUSPENDED)->count(),
            'total_users' => User::withoutGlobalScopes()->count(),
            'total_tickets' => Ticket::withoutGlobalScopes()->count(),
            'tickets_last_30_days' => Ticket::withoutGlobalScopes()->where('created_at', '>=', now()->subDays(30))->count(),
            'subscriptions_by_plan' => Subscription::withoutGlobalScopes()
                ->selectRaw('subscription_plan_id, count(*) as total')
                ->groupBy('subscription_plan_id')
                ->with('plan:id,name,display_name')
                ->get(),
        ]);
    }
}
