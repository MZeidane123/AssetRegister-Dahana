<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RoleSeeder::class,
            MasterDataSeeder::class,
        ]);

        $adminRole = Role::findByName('Admin IT');
        $admin = User::updateOrCreate(
            ['email' => 'admin@dahana.co.id'],
            [
                'name' => 'Admin IT',
                'password' => Hash::make('password'),
                'employee_id' => 'EMP001',
                'department' => 'IT',
                'position' => 'System Administrator',
                'email_verified_at' => now(),
            ]
        );
        $admin->syncRoles([$adminRole]);

        $editorRole = Role::findByName('Editor');
        $editor = User::updateOrCreate(
            ['email' => 'editor@dahana.co.id'],
            [
                'name' => 'Editor User',
                'password' => Hash::make('password'),
                'employee_id' => 'EMP002',
                'department' => 'IT',
                'position' => 'IT Staff',
                'email_verified_at' => now(),
            ]
        );
        $editor->syncRoles([$editorRole]);

        $viewerRole = Role::findByName('Viewer');
        $viewer = User::updateOrCreate(
            ['email' => 'viewer@dahana.co.id'],
            [
                'name' => 'Viewer User',
                'password' => Hash::make('password'),
                'employee_id' => 'EMP003',
                'department' => 'Operations',
                'position' => 'Staff',
                'email_verified_at' => now(),
            ]
        );
        $viewer->syncRoles([$viewerRole]);
    }
}
