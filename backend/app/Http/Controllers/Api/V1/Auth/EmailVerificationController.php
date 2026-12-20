<?php

namespace App\Http\Controllers\Api\V1\Auth;

use App\Http\Controllers\Controller;
use App\Models\Concerns\TenantScope;
use App\Models\User;
use Illuminate\Http\Request;

class EmailVerificationController extends Controller
{
    public function resend(Request $request)
    {
        if ($request->user()->hasVerifiedEmail()) {
            return $this->success(null, 'Email already verified.');
        }

        $request->user()->sendEmailVerificationNotification();

        return $this->success(null, 'Verification link sent.');
    }

    public function verify(Request $request, string $id, string $hash)
    {
        $user = User::withoutGlobalScope(TenantScope::class)->findOrFail($id);
        $expectedHash = sha1($user->getEmailForVerification());

        if (! hash_equals($expectedHash, $hash)) {
            return $this->failure('Invalid verification link.', 403);
        }

        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        if ($request->expectsJson()) {
            return $this->success(null, 'Email verified successfully.');
        }

        $frontendUrl = rtrim(config('app.frontend_url'), '/');

        return redirect()->away(
            "{$frontendUrl}/verify-email/{$user->getKey()}/{$expectedHash}?verified=1"
        );
    }
}
