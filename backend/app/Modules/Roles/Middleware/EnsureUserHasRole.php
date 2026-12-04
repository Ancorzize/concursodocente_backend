<?php

namespace App\Modules\Roles\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Handle an incoming request using effective role priority (ADMIN over STUDENT).
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, string ...$allowedRoles): Response
    {
        $user = $request->user();

        if (! $user instanceof User) {
            return response()->json([
                'status' => 'error',
                'message' => 'No tienes permisos para acceder a este recurso.',
            ], Response::HTTP_FORBIDDEN);
        }

        $effectiveRole = $this->resolveEffectiveRole($user);

        if ($effectiveRole === null || ! in_array($effectiveRole, $allowedRoles, true)) {
            return response()->json([
                'status' => 'error',
                'message' => 'No tienes permisos para acceder a este recurso.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }

    /**
     * Resolve the effective role code for a user (ADMIN takes precedence over STUDENT).
     */
    private function resolveEffectiveRole(User $user): ?string
    {
        $roleCodes = $user->roles()
            ->pluck('roles.code')
            ->map(static fn (mixed $code): string => (string) $code)
            ->all();

        if (in_array('ADMIN', $roleCodes, true)) {
            return 'ADMIN';
        }

        if (in_array('STUDENT', $roleCodes, true)) {
            return 'STUDENT';
        }

        return null;
    }
}
