<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\EmployeeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function __construct(
        protected EmployeeService $employeeService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $employees = $this->employeeService->getEmployees($request->input('search'));

        return response()->json([
            'status' => 'success',
            'data'   => $employees,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'nip' => 'nullable|string|max:50',
            'nik' => 'nullable|string|max:50',
            'name' => 'required|string|max:150',
            'email' => 'nullable|string|max:150',
            'accounts' => 'nullable|array',
            'vpn_account' => 'nullable|string|max:150',
            'spos_account' => 'nullable|string|max:150',
            'is_active' => 'boolean',
            'departement' => 'nullable|string|max:150',
            'divisi' => 'nullable|string|max:150',
            'job_position' => 'nullable|string|max:150',
            'phone' => 'nullable|string|max:50',
        ]);

        $employee = $this->employeeService->createEmployee($validated);

        return response()->json([
            'status'  => 'success',
            'message' => 'Data karyawan berhasil ditambahkan',
            'data'    => $employee,
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $employee = \App\Models\Employee::findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data'   => $employee,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'nip' => 'nullable|string|max:50',
            'nik' => 'nullable|string|max:50',
            'name' => 'required|string|max:150',
            'email' => 'nullable|string|max:150',
            'accounts' => 'nullable|array',
            'vpn_account' => 'nullable|string|max:150',
            'spos_account' => 'nullable|string|max:150',
            'is_active' => 'boolean',
            'departement' => 'nullable|string|max:150',
            'divisi' => 'nullable|string|max:150',
            'job_position' => 'nullable|string|max:150',
            'phone' => 'nullable|string|max:50',
        ]);

        $employee = $this->employeeService->updateEmployee($id, $validated);

        return response()->json([
            'status'  => 'success',
            'message' => 'Data karyawan berhasil diperbarui',
            'data'    => $employee,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->employeeService->deleteEmployee($id);

        return response()->json([
            'status'  => 'success',
            'message' => 'Data karyawan berhasil dihapus',
        ]);
    }
}
