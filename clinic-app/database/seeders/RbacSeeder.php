<?php

namespace Database\Seeders;

use App\Models\Module;
use App\Models\ModuleCategory;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RbacSeeder extends Seeder
{
    public function run(): void
    {
        // --- Cleanup legacy roles ---
        Role::whereIn('name', ['Doctor', 'Doctor(Intern)', 'Doctor(Resident)'])->each(function (Role $role) {
            $role->modules()->detach();
            $role->delete();
        });

        // --- Roles ---
        $admin = Role::firstOrCreate(['name' => 'Administrator', 'guard_name' => 'web']);
        $clerk = Role::firstOrCreate(['name' => 'Clerk', 'guard_name' => 'web']);
        $doctorIntern = Role::firstOrCreate(['name' => 'Doctor (Intern)', 'guard_name' => 'web']);
        $doctorResident = Role::firstOrCreate(['name' => 'Doctor (Resident)', 'guard_name' => 'web']);
        $nurse = Role::firstOrCreate(['name' => 'Nurse', 'guard_name' => 'web']);

        // --- Module Categories ---
        $general = ModuleCategory::firstOrCreate(['name' => 'General'], ['description' => 'General system modules']);
        $clinicOps = ModuleCategory::firstOrCreate(['name' => 'Clinic Operations'], ['description' => 'Day-to-day clinic operation modules']);
        $reports = ModuleCategory::firstOrCreate(['name' => 'Reports'], ['description' => 'Reporting and analytics modules']);
        $administration = ModuleCategory::firstOrCreate(['name' => 'Administration'], ['description' => 'System administration modules']);

        // --- Modules ---
        $dashboard = Module::firstOrCreate(['slug' => 'dashboard'], [
            'module_category_id' => $general->id,
            'name' => 'Dashboard',
            'description' => 'Main dashboard overview',
        ]);

        $queueControl = Module::firstOrCreate(['slug' => 'clinic-queue-control'], [
            'module_category_id' => $clinicOps->id,
            'name' => 'Clinic Queue Control',
            'description' => 'Manage and control the clinic queue',
        ]);

        $queueGeneration = Module::firstOrCreate(['slug' => 'clinic-queue-generation'], [
            'module_category_id' => $clinicOps->id,
            'name' => 'Clinic Queue Generation',
            'description' => 'Generate queue tickets for patients',
        ]);

        $clinicReports = Module::firstOrCreate(['slug' => 'clinic-reports'], [
            'module_category_id' => $reports->id,
            'name' => 'Clinic Reports',
            'description' => 'View and generate clinic reports',
        ]);

        $userManagement = Module::firstOrCreate(['slug' => 'user-management'], [
            'module_category_id' => $administration->id,
            'name' => 'User Management',
            'description' => 'Manage system users',
        ]);

        $roleManagement = Module::firstOrCreate(['slug' => 'role-management'], [
            'module_category_id' => $administration->id,
            'name' => 'Role Management',
            'description' => 'Manage roles and module permissions',
        ]);

        // --- Role-Module Assignments ---
        $allModules = Module::all();

        // Administrator: full CRUD on everything
        foreach ($allModules as $module) {
            $admin->modules()->syncWithoutDetaching([
                $module->id => [
                    'can_create' => true,
                    'can_read' => true,
                    'can_update' => true,
                    'can_delete' => true,
                ],
            ]);
        }

        // Clerk: full access to queue modules, read-only on dashboard and reports
        $clerkPermissions = [
            $dashboard->id => ['can_create' => false, 'can_read' => true, 'can_update' => false, 'can_delete' => false],
            $queueControl->id => ['can_create' => true, 'can_read' => true, 'can_update' => true, 'can_delete' => true],
            $queueGeneration->id => ['can_create' => true, 'can_read' => true, 'can_update' => true, 'can_delete' => true],
            $clinicReports->id => ['can_create' => false, 'can_read' => true, 'can_update' => false, 'can_delete' => false],
        ];
        $clerk->modules()->sync($clerkPermissions);

        // Doctor (Intern): read dashboard, read+update queue control, read+create+update reports
        $doctorInternPermissions = [
            $dashboard->id => ['can_create' => false, 'can_read' => true, 'can_update' => false, 'can_delete' => false],
            $queueControl->id => ['can_create' => false, 'can_read' => true, 'can_update' => true, 'can_delete' => false],
            $clinicReports->id => ['can_create' => true, 'can_read' => true, 'can_update' => true, 'can_delete' => false],
        ];
        $doctorIntern->modules()->sync($doctorInternPermissions);

        // Doctor (Resident): read dashboard, read+update queue control, read+create+update reports
        $doctorResidentPermissions = [
            $dashboard->id => ['can_create' => false, 'can_read' => true, 'can_update' => false, 'can_delete' => false],
            $queueControl->id => ['can_create' => false, 'can_read' => true, 'can_update' => true, 'can_delete' => false],
            $clinicReports->id => ['can_create' => true, 'can_read' => true, 'can_update' => true, 'can_delete' => false],
        ];
        $doctorResident->modules()->sync($doctorResidentPermissions);

        // Nurse: read dashboard, manage queue
        $nursePermissions = [
            $dashboard->id => ['can_create' => false, 'can_read' => true, 'can_update' => false, 'can_delete' => false],
            $queueControl->id => ['can_create' => true, 'can_read' => true, 'can_update' => true, 'can_delete' => false],
            $queueGeneration->id => ['can_create' => true, 'can_read' => true, 'can_update' => false, 'can_delete' => false],
        ];
        $nurse->modules()->sync($nursePermissions);

        // --- Default Admin User ---
        $adminUser = User::firstOrCreate(
            ['username' => 'admin'],
            [
                'name' => 'Administrator',
                'password' => Hash::make('password'),
            ]
        );
        $adminUser->assignRole($admin);
    }
}
