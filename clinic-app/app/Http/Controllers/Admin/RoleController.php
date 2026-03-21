<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\Role;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RoleController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/roles/index', [
            'roles' => Role::with('modules')->get(),
            'modules' => Module::all(),
            'moduleCategories' => ModuleCategory::with('modules')->get(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name'],
        ]);

        Role::create([
            'name' => $validated['name'],
            'guard_name' => 'web',
        ]);

        return back();
    }

    public function update(Request $request, Role $role): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', "unique:roles,name,{$role->id}"],
        ]);

        $role->update($validated);

        return back();
    }

    public function destroy(Role $role): RedirectResponse
    {
        $role->delete();

        return back();
    }

    public function syncModules(Request $request, Role $role): RedirectResponse
    {
        $validated = $request->validate([
            'modules' => ['required', 'array'],
            'modules.*.module_id' => ['required', 'exists:modules,id'],
            'modules.*.can_create' => ['boolean'],
            'modules.*.can_read' => ['boolean'],
            'modules.*.can_update' => ['boolean'],
            'modules.*.can_delete' => ['boolean'],
        ]);

        $syncData = [];
        foreach ($validated['modules'] as $modulePermission) {
            $syncData[$modulePermission['module_id']] = [
                'can_create' => $modulePermission['can_create'] ?? false,
                'can_read' => $modulePermission['can_read'] ?? false,
                'can_update' => $modulePermission['can_update'] ?? false,
                'can_delete' => $modulePermission['can_delete'] ?? false,
            ];
        }

        $role->modules()->sync($syncData);

        return back();
    }
}
