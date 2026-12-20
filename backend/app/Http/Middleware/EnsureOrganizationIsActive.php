<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Blocks all API access for users whose organization has been suspended
 * by the Super Admin (section 4/5-A), except Super Admins themselves.
 */
class EnsureOrganizationIsActive
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->isSuperAdmin() && $user->organization && ! $user->organization->isActive()) {
            abort(403, 'This organization has been suspended. Please contact the platform administrator.');
        }

        return $next($request);
    }
}
