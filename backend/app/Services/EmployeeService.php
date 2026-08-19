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
            $query->where('name', 'ilike', '%' . $search . '%')
                  ->orWhere('email', 'ilike', '%' . $search . '%')
                  ->orWhere('nip', 'ilike', '%' . $search . '%');
        }

        return $query->orderBy('name', 'asc')->get();
    }
}
