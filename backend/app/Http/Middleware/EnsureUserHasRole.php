<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Usage: ->middleware('role:company_admin,support_agent')
 * Backend-enforced RBAC gate -- never relies on the frontend hiding buttons.
 */
class EnsureUserHasRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        $hasRole = $user && in_array($user->role->value, $roles, true);
        $isActingAdmin = $user
            && in_array('company_admin', $roles, true)
            && $user->isActingCompanyAdmin();

        if (! $hasRole && ! $isActingAdmin) {
            abort(403, 'You do not have permission to perform this action.');
        }

        return $next($request);
    }
}
