<?php

namespace App\Services;

use App\Models\PhysicalAsset;
use App\Models\VirtualMachine;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Crypt;

class VirtualMachineService
{
    private function isUserAdmin($user): bool
    {
        if (!$user) {
            return false;
        }
        try {
            $existingRoles = \Spatie\Permission\Models\Role::pluck('name')->toArray();
            $adminRoles = array_intersect(['Admin IT', 'Admin', 'admin', 'Super Admin'], $existingRoles);
            return !empty($adminRoles) && $user->hasAnyRole($adminRoles);
        } catch (\Throwable $e) {
            return false;
        }
    }

    public function getVirtualMachines(int $hostId, $user = null): Collection
    {
        $host = PhysicalAsset::findOrFail($hostId);
        $vms = $host->virtualMachines()->orderBy('vm_name')->get();

        $isAdmin = $this->isUserAdmin($user);

        $vms->transform(function ($vm) use ($isAdmin) {
            if ($isAdmin) {
                if ($vm->admin_password) {
                    try {
                        $vm->admin_password = Crypt::decryptString($vm->admin_password);
                    } catch (\Exception $e) {
                        $vm->admin_password = null;
                    }
                }
            } else {
                $vm->makeHidden('admin_password');
            }
            return $vm;
        });

        return $vms;
    }

    public function createVirtualMachine(int $hostId, array $validated): VirtualMachine
    {
        $host = PhysicalAsset::findOrFail($hostId);

        if (isset($validated['admin_password']) && $validated['admin_password']) {
            $validated['admin_password'] = Crypt::encryptString($validated['admin_password']);
        }

        return $host->virtualMachines()->create($validated);
    }

    public function updateVirtualMachine(int $id, array $validated): VirtualMachine
    {
        $vm = VirtualMachine::findOrFail($id);

        if (array_key_exists('admin_password', $validated)) {
            if ($validated['admin_password']) {
                $validated['admin_password'] = Crypt::encryptString($validated['admin_password']);
            } else {
                $validated['admin_password'] = null;
            }
        }

        $vm->update($validated);

        return $vm;
    }

    public function deleteVirtualMachine(int $id): void
    {
        VirtualMachine::findOrFail($id)->delete();
    }
}
