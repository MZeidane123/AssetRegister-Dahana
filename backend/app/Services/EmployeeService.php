<?php

namespace App\Services;

use App\Models\Employee;
use Illuminate\Database\Eloquent\Collection;

class EmployeeService
{
    public function getEmployees(?string $search = null): Collection
    {
        $query = Employee::query();

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'ilike', '%' . $search . '%')
                  ->orWhere('email', 'ilike', '%' . $search . '%')
                  ->orWhere('nip', 'ilike', '%' . $search . '%')
                  ->orWhere('vpn_account', 'ilike', '%' . $search . '%')
                  ->orWhere('spos_account', 'ilike', '%' . $search . '%')
                  ->orWhere('departement', 'ilike', '%' . $search . '%');
            });
        }

        return $query->orderBy('name', 'asc')->get();
    }

    protected function syncAccounts(array &$validated): void
    {
        if (isset($validated['accounts']) && is_array($validated['accounts'])) {
            foreach ($validated['accounts'] as $acc) {
                $type = strtolower(trim($acc['account_type'] ?? ''));
                $name = trim($acc['account_name'] ?? '');
                if ($type === 'email' && empty($validated['email'])) {
                    $validated['email'] = $name;
                } elseif ($type === 'vpn' && empty($validated['vpn_account'])) {
                    $validated['vpn_account'] = $name;
                } elseif ($type === 'spos' && empty($validated['spos_account'])) {
                    $validated['spos_account'] = $name;
                }
            }
        }
    }

    public function createEmployee(array $validated): Employee
    {
        if (!isset($validated['is_active'])) {
            $validated['is_active'] = true;
        }
        $validated['last_updated'] = now();
        $this->syncAccounts($validated);

        return Employee::create($validated);
    }

    public function updateEmployee(int $id, array $validated): Employee
    {
        $employee = Employee::findOrFail($id);
        $validated['last_updated'] = now();
        $this->syncAccounts($validated);
        $employee->update($validated);

        return $employee;
    }

    public function deleteEmployee(int $id): void
    {
        Employee::findOrFail($id)->delete();
    }
}

