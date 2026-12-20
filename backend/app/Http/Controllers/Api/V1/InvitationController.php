<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Organization\InviteUserRequest;
use App\Models\Invitation;
use App\Models\User;
use App\Notifications\InvitationNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class InvitationController extends Controller
{
    public function index(Request $request)
    {
        $this->authorize('manageAgents', User::class);

        return $this->success(Invitation::whereNull('accepted_at')->latest()->paginate(20));
    }

    public function store(InviteUserRequest $request)
    {
        $invitation = Invitation::create([
            'organization_id' => $request->user()->organization_id,
            'invited_by' => $request->user()->id,
            'email' => $request->email,
            'role' => $request->role,
            'department_id' => $request->department_id,
            'token' => Str::random(48),
            'expires_at' => now()->addDays(7),
        ]);

        $invitation->notify(new InvitationNotification($invitation));

        return $this->success($invitation, 'Invitation sent.', 201);
    }

    public function accept(Request $request, string $token)
    {
        $invitation = Invitation::where('token', $token)->firstOrFail();

        if ($invitation->isAccepted() || $invitation->isExpired()) {
            return $this->failure('This invitation is no longer valid.', 410);
        }

        // Refuse legacy pending administrator invitations if an owner
        // already exists. New invitations can only be sent to agents.
        if ($invitation->role === UserRole::COMPANY_ADMIN->value
            && User::where('organization_id', $invitation->organization_id)
                ->where('role', UserRole::COMPANY_ADMIN->value)
                ->exists()) {
            return $this->failure('This organization already has a Company Admin.', 409);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::create([
            'organization_id' => $invitation->organization_id,
            'name' => $validated['name'],
            'email' => $invitation->email,
            'password' => Hash::make($validated['password']),
            'role' => $invitation->role === 'company_admin' ? UserRole::COMPANY_ADMIN : UserRole::SUPPORT_AGENT,
        ]);

        if ($invitation->department_id) {
            $user->departments()->attach($invitation->department_id);
        }

        $invitation->update(['accepted_at' => now()]);
        $token = $user->createToken('api')->plainTextToken;

        return $this->success(['user' => $user, 'token' => $token], 'Invitation accepted.', 201);
    }

    public function destroy(Invitation $invitation)
    {
        $this->authorize('manageAgents', User::class);
        $invitation->delete();

        return $this->success(null, 'Invitation revoked.');
    }
}
