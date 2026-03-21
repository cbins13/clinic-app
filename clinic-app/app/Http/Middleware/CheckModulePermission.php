<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckModulePermission
{
    /**
     * Usage: ->middleware('module:dashboard,read')
     *        ->middleware('module:user-management,create')
     *
     * @param  string  $moduleSlug  The module slug to check
     * @param  string  $action      The CRUD action: create, read, update, or delete
     */
    public function handle(Request $request, Closure $next, string $moduleSlug, string $action = 'read'): Response
    {
        $user = $request->user();

        if (! $user || ! $user->hasModulePermission($moduleSlug, $action)) {
            abort(403, 'You do not have permission to access this module.');
        }

        return $next($request);
    }
}
