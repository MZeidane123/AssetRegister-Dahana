<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreVirtualMachineRequest;
use App\Http\Requests\UpdateVirtualMachineRequest;
use App\Services\VirtualMachineService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VirtualMachineController extends Controller
{
    public function __construct(
        protected VirtualMachineService $vmService
    ) {}

    public function index(int $hostId, Request $request): JsonResponse
    {
        $vms = $this->vmService->getVirtualMachines($hostId, $request->user());
        return response()->json($vms);
    }

    public function store(StoreVirtualMachineRequest $request, int $hostId): JsonResponse
    {
        $vm = $this->vmService->createVirtualMachine($hostId, $request->validated());

        return response()->json($vm, 201);
    }

    public function update(UpdateVirtualMachineRequest $request, int $id): JsonResponse
    {
        $vm = $this->vmService->updateVirtualMachine($id, $request->validated());

        return response()->json($vm);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->vmService->deleteVirtualMachine($id);
        return response()->json(null, 204);
    }
}
