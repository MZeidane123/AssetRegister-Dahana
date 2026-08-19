<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class UserService
{
    public function getUsers(): Collection
    {
        $users = User::with('roles')->orderBy('name')->get();

        $users->transform(function ($user) {
            if ($user->plain_password) {
                try {
                    $user->raw_password = Crypt::decryptString($user->plain_password);
                } catch (\Exception $e) {
                    $user->raw_password = null;
                }
            } else {
                $user->raw_password = null;
            }
            return $user;
        });

        return $users;
    }

    public function createUser(array $validated): User
    {
        $user = User::create([
            'name'           => $validated['name'],
            'email'          => $validated['email'],
            'password'       => Hash::make($validated['password']),
            'plain_password' => Crypt::encryptString($validated['password']),
        ]);

        if (!empty($validated['role_ids'])) {
            $user->syncRoles($validated['role_ids']);
        } elseif (!empty($validated['role'])) {
            $user->assignRole($validated['role']);
        }

        return $user->load('roles');
    }

    public function updateUser(User $user, array $validated): User
    {
        if (isset($validated['password']) && $validated['password']) {
            $validated['plain_password'] = Crypt::encryptString($validated['password']);
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $user->update($validated);

        if (isset($validated['role_ids'])) {
            $user->syncRoles($validated['role_ids']);
        } elseif (isset($validated['role'])) {
            $user->syncRoles($validated['role']);
        }

        return $user->load('roles');
    }

    public function deleteUser(int $id): void
    {
        User::findOrFail($id)->delete();
    }

    public function getRoles(): Collection
    {
        return Role::all();
    }
}
