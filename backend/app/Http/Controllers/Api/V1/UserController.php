<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    /**
     * List users within the current organization (Company Admin), or --
     * for a Super Admin, whose queries bypass the tenant scope entirely
     * (see TenantScope::apply) -- across every organization, optionally
     * narrowed with ?organization_id=. A Company Admin's organization_id
     * filter is ignored: their query is already scoped to their own
     * tenant by the model's global scope, and it must never be possible
     * to widen or redirect it to another organization via a query param.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', User::class);

        $users = User::query()
            ->when($request->user()->isCompanyAdmin(), fn ($query) => $query->with('departments:id,name'))
            ->when(
                $request->filled('organization_id') && $request->user()->isSuperAdmin(),
                fn ($q) => $q->where('organization_id', $request->integer('organization_id'))
            )
            ->when($request->filled('role'), fn ($q) => $q->where('role', $request->role))
            ->when($request->filled('department_id'), fn ($q) => $q->whereHas('departments', fn ($d) => $d->where('departments.id', $request->department_id)))
            ->when($request->filled('search'), fn ($q) => $q->where('name', 'like', "%{$request->search}%"))
            ->paginate($request->integer('per_page', 20));

        return $this->success(UserResource::collection($users)->response()->getData(true));
    }

    public function show(User $user)
    {
        $this->authorize('view', $user);

        return $this->success(new UserResource($user->load('departments')));
    }

    public function update(Request $request, User $user)
    {
        $this->authorize('update', $user);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'is_active' => [
                'sometimes', 'boolean',
                Rule::prohibitedIf(! $request->user()->isCompanyAdmin() || $request->user()->is($user)),
            ],
            'is_available' => ['sometimes', 'boolean'],
            'max_concurrent_tickets' => ['sometimes', 'integer', 'min:1', 'max:200'],
            'specializations' => ['sometimes', 'array'],
            'specializations.*' => Rule::in(config('ai.categories')),
            // SECURITY FIX: previously unvalidated -- a Company Admin could
            // submit a department_id belonging to a different organization
            // (or a nonexistent one) and it would be synced onto the pivot
            // table unchecked. Must be constrained to departments within
            // the ACTING admin's own organization (same tenant as $user,
            // since both are already guaranteed same-org by the `update`
            // policy above).
            'department_ids' => ['sometimes', 'array'],
            'department_ids.*' => [
                'integer',
                Rule::exists('departments', 'id')->where('organization_id', $request->user()->organization_id),
            ],
        ]);

        $user->update(collect($validated)->except('department_ids')->toArray());

        if (isset($validated['department_ids']) && $request->user()->isCompanyAdmin()) {
            $user->departments()->sync($validated['department_ids']);
        }

        return $this->success(new UserResource($user->fresh()), 'User updated.');
    }

    public function destroy(User $user)
    {
        $this->authorize('delete', $user);

        $user->update(['is_active' => false]);
        $user->delete();

        return $this->success(null, 'User removed.');
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'current_password' => ['required_with:password', 'current_password'],
            'password' => ['sometimes', 'string', 'min:8', 'confirmed'],
        ]);

        if (isset($validated['password'])) {
            $validated['password'] = bcrypt($validated['password']);
        }

        $user->update(collect($validated)->except('current_password')->toArray());

        return $this->success(new UserResource($user->fresh()), 'Profile updated.');
    }
}
