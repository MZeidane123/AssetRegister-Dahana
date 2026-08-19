<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $modules = ['physical', 'license', 'notebook', 'software'];
        $actions = ['view', 'create', 'update', 'delete', 'export'];

        foreach ($modules as $module) {
            foreach ($actions as $action) {
                Permission::findOrCreate("{$module}.{$action}");
            }
        }

        Permission::findOrCreate('dashboard.view');
        Permission::findOrCreate('masterdata.view');
        Permission::findOrCreate('masterdata.create');
        Permission::findOrCreate('masterdata.update');
        Permission::findOrCreate('masterdata.delete');
        Permission::findOrCreate('user.view');
        Permission::findOrCreate('user.create');
        Permission::findOrCreate('user.update');
        Permission::findOrCreate('user.delete');
        Permission::findOrCreate('audit.view');
        Permission::findOrCreate('audit.export');
        Permission::findOrCreate('notification.view');

        $admin = Role::findOrCreate('Admin IT');
        $admin->givePermissionTo(Permission::all());

        $editor = Role::findOrCreate('Editor');
        $editor->givePermissionTo([
            'physical.create', 'physical.update', 'physical.view', 'physical.export',
            'license.create', 'license.update', 'license.view', 'license.export',
            'notebook.create', 'notebook.update', 'notebook.view', 'notebook.export',
            'software.create', 'software.update', 'software.view', 'software.export',
            'dashboard.view',
            'masterdata.view',
            'audit.view',
            'notification.view',
        ]);

        $viewer = Role::findOrCreate('Viewer');
        $viewer->givePermissionTo([
            'physical.view',
            'license.view',
            'notebook.view',
            'software.view',
            'dashboard.view',
            'audit.view',
        ]);
    }
}
