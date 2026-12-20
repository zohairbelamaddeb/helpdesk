<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\OrganizationResource;
use App\Models\Organization;
use Illuminate\Http\Request;

class OrganizationController extends Controller
{
    public function show(Request $request)
    {
        $organization = $this->resolveOrganizationOrFail($request);

        $this->authorize('view', $organization);

        return $this->success(new OrganizationResource($organization));
    }

    public function update(Request $request)
    {
        $organization = $this->resolveOrganizationOrFail($request);

        $this->authorize('update', $organization);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'contact_email' => ['sometimes', 'nullable', 'email'],
            'contact_phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'settings' => ['sometimes', 'array'],
        ]);

        $organization->update($validated);

        return $this->success(new OrganizationResource($organization->fresh()), 'Organization updated.');
    }

    public function uploadLogo(Request $request)
    {
        $organization = $this->resolveOrganizationOrFail($request);

        $this->authorize('update', $organization);

        $request->validate(['logo' => ['required', 'image', 'max:2048']]);

        $path = $request->file('logo')->store("organizations/{$organization->id}/logo", 'public');
        $organization->update(['logo_path' => $path]);

        return $this->success(new OrganizationResource($organization->fresh()), 'Logo updated.');
    }

    /**
     * These endpoints operate on "my organization" and are meaningless for
     * a Super Admin, who has no organization_id. The route group this
     * controller sits in already excludes the super_admin role, but we
     * guard here too: passing a null $organization into
     * `$this->authorize()` throws an unhandled exception (Laravel cannot
     * resolve a policy class from null) rather than a clean error
     * response, so we fail predictably with a 422 instead.
     */
    private function resolveOrganizationOrFail(Request $request): Organization
    {
        $organization = $request->user()->organization;

        if (! $organization) {
            abort(422, 'This account is not associated with an organization.');
        }

        return $organization;
    }
}
