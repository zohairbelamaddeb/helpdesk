<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\StoreDepartmentRequest;
use App\Http\Resources\DepartmentResource;
use App\Models\Department;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DepartmentController extends Controller
{
    public function index()
    {
        $departments = Department::withCount('agents')->get();

        return $this->success(DepartmentResource::collection($departments));
    }

    public function store(StoreDepartmentRequest $request)
    {
        $this->authorize('manage', Department::class);

        $department = Department::create($request->validated() + ['organization_id' => $request->user()->organization_id]);

        return $this->success(new DepartmentResource($department), 'Department created.', 201);
    }

    public function update(Request $request, Department $department)
    {
        $this->authorize('manage', $department);

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string', 'max:2000'],
            'categories' => ['sometimes', 'array'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $department->update($validated);

        return $this->success(new DepartmentResource($department->fresh()), 'Department updated.');
    }

    public function destroy(Department $department)
    {
        $this->authorize('manage', $department);

        $department->delete();

        return $this->success(null, 'Department removed.');
    }

    public function assignAgents(Request $request, Department $department)
    {
        $this->authorize('manage', $department);

        // SECURITY FIX: the previous `exists:users,id` rule accepted ANY
        // user id platform-wide -- including an agent (or even a client)
        // belonging to a DIFFERENT organization, which `sync()` would then
        // happily attach to this department's pivot table, leaking a
        // cross-tenant relationship. Agent ids must be constrained to
        // support agents within THIS department's own organization.
        $validated = $request->validate([
            'agent_ids' => ['required', 'array'],
            'agent_ids.*' => [
                'integer',
                Rule::exists('users', 'id')
                    ->where('organization_id', $department->organization_id)
                    ->where('role', 'support_agent'),
            ],
        ]);

        $department->agents()->sync($validated['agent_ids']);

        return $this->success(new DepartmentResource($department->fresh()->loadCount('agents')), 'Agents assigned.');
    }
}
