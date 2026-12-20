<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Enums\OrganizationStatus;
use App\Enums\SubscriptionPlanName;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterClientRequest;
use App\Http\Requests\Auth\RegisterOrganizationRequest;
use App\Http\Resources\OrganizationResource;
use App\Http\Resources\UserResource;
use App\Models\Organization;
use App\Models\Subscription;
use App\Models\SubscriptionPlan;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Public self-service signup: creates the Organization (on the FREE
     * plan) and its first Company Admin in a single transaction.
     */
    public function registerOrganization(RegisterOrganizationRequest $request)
    {
        $result = DB::transaction(function () use ($request) {
            $organization = Organization::create([
                'name' => $request->organization_name,
                'slug' => $this->uniqueSlug($request->organization_name),
                'status' => OrganizationStatus::ACTIVE,
            ]);

            $admin = User::create([
                'organization_id' => $organization->id,
                'name' => $request->admin_name,
                'email' => $request->admin_email,
                'password' => Hash::make($request->password),
                'role' => UserRole::COMPANY_ADMIN,
            ]);

            $freePlan = SubscriptionPlan::firstOrCreate(
                ['name' => SubscriptionPlanName::FREE],
                ['display_name' => 'Free', 'max_agents' => 3, 'monthly_ticket_limit' => 100, 'features' => [], 'price_monthly' => 0]
            );

            Subscription::create([
                'organization_id' => $organization->id,
                'subscription_plan_id' => $freePlan->id,
                'status' => 'active',
                'starts_at' => now(),
                'current_period_started_at' => now(),
            ]);

            event(new Registered($admin));

            return [$organization, $admin];
        });

        [$organization, $admin] = $result;
        $token = $admin->createToken('api')->plainTextToken;

        return $this->success([
            'organization' => new OrganizationResource($organization),
            'user' => new UserResource($admin),
            'token' => $token,
        ], 'Organization registered successfully.', 201);
    }

    /**
     * A client self-registers against one company's workspace.
     */
    public function registerClient(RegisterClientRequest $request)
    {
        $organization = Organization::where('slug', $request->organization_slug)->firstOrFail();

        if (! $organization->isActive()) {
            return $this->failure('This organization is not currently accepting new clients.', 403);
        }

        $client = User::create([
            'organization_id' => $organization->id,
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => UserRole::CLIENT,
        ]);

        event(new Registered($client));
        $token = $client->createToken('api')->plainTextToken;

        return $this->success([
            'user' => new UserResource($client),
            'token' => $token,
        ], 'Account created successfully.', 201);
    }

    public function login(LoginRequest $request)
    {
        $query = User::withoutGlobalScopes()->where('email', $request->email);

        if ($request->filled('organization_slug')) {
            $organization = Organization::where('slug', $request->organization_slug)->first();
            $query->where('organization_id', $organization?->id);
        } else {
            $query->whereNull('organization_id'); // Super Admin login
        }

        $user = $query->first();

        if (! $user || ! Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages(['email' => ['The provided credentials are incorrect.']]);
        }

        if (! $user->is_active) {
            return $this->failure('Your account has been deactivated.', 403);
        }

        if (! $user->isSuperAdmin() && $user->organization && ! $user->organization->isActive()) {
            return $this->failure('This organization has been suspended.', 403);
        }

        $token = $user->createToken('api')->plainTextToken;

        return $this->success([
            'user' => new UserResource($user),
            'token' => $token,
        ], 'Login successful.');
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return $this->success(null, 'Logged out.');
    }

    public function me(Request $request)
    {
        return $this->success(new UserResource($request->user()->load('organization')));
    }

    private function uniqueSlug(string $name): string
    {
        $base = Str::slug($name);
        $slug = $base;
        $i = 1;

        while (Organization::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }
}
