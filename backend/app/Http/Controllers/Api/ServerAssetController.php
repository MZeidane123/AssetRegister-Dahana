<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMaintenanceLogRequest;
use App\Http\Requests\StoreMaintenanceScheduleRequest;
use App\Http\Requests\StoreServerAssetRequest;
use App\Http\Requests\UpdateServerAssetRequest;
use App\Models\PhysicalAsset;
use App\Services\ServerAssetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ServerAssetController extends Controller
{
    public function __construct(
        protected ServerAssetService $serverService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $assets = $this->serverService->getServers(
            $request->all(),
            $request->integer('per_page', 10)
        );

        return response()->json($assets);
    }

    public function export(Request $request): BinaryFileResponse
    {
        return $this->serverService->export($request->all());
    }

    public function store(StoreServerAssetRequest $request): JsonResponse
    {
        $asset = $this->serverService->createServer($request->validated());

        return response()->json($asset, 201);
    }

    public function show(int $id): JsonResponse
    {
        $asset = $this->serverService->getServerDetail($id);
        return response()->json($asset);
    }

    public function update(UpdateServerAssetRequest $request, int $id): JsonResponse
    {
        $asset = PhysicalAsset::findOrFail($id);
        $updated = $this->serverService->updateServer($asset, $request->validated());

        return response()->json($updated);
    }

    public function destroy(int $id): JsonResponse
    {
        $this->serverService->deleteServer($id);
        return response()->json(null, 204);
    }

    public function maintenanceSchedules(int $id): JsonResponse
    {
        $schedules = $this->serverService->getMaintenanceSchedules($id);
        return response()->json($schedules);
    }

    public function storeMaintenanceSchedule(StoreMaintenanceScheduleRequest $request, int $id): JsonResponse
    {
        $schedule = $this->serverService->createMaintenanceSchedule($id, $request->validated());

        return response()->json($schedule, 201);
    }

    public function maintenanceLogs(int $id): JsonResponse
    {
        $logs = $this->serverService->getMaintenanceLogs($id);
        return response()->json($logs);
    }

    public function storeMaintenanceLog(StoreMaintenanceLogRequest $request, int $id): JsonResponse
    {
        $log = $this->serverService->createMaintenanceLog($id, $request->validated());

        return response()->json($log, 201);
    }
}
