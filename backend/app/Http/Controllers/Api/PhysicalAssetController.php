<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DisposalRequest;
use App\Http\Requests\StoreMaintenanceLogRequest;
use App\Http\Requests\StoreMaintenanceScheduleRequest;
use App\Http\Requests\StorePhysicalAssetRequest;
use App\Http\Requests\TransferPhysicalAssetRequest;
use App\Http\Requests\UniqueCheckRequest;
use App\Http\Requests\UpdateMaintenanceScheduleRequest;
use App\Http\Requests\UpdatePhysicalAssetRequest;
use App\Models\PhysicalAsset;
use App\Services\PhysicalAssetService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PhysicalAssetController extends Controller
{
    public function __construct(
        protected PhysicalAssetService $physicalService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $assets = $this->physicalService->getPhysicalAssets(
            $request->all(),
            $request->integer('per_page', 15),
            $request->user()
        );

        return response()->json($assets);
    }

    public function export(Request $request): BinaryFileResponse
    {
        return $this->physicalService->export($request->all());
    }

    public function store(StorePhysicalAssetRequest $request): JsonResponse
    {
        $asset = $this->physicalService->createPhysical($request->validated());
        return response()->json($asset, 201);
    }

    public function show(int $id, Request $request): JsonResponse
    {
        $asset = $this->physicalService->getPhysicalDetail($id, $request->user());
        return response()->json($asset);
    }

    public function update(UpdatePhysicalAssetRequest $request, int $id): JsonResponse
    {
        $asset = PhysicalAsset::findOrFail($id);
        $updated = $this->physicalService->updatePhysical($asset, $request->validated());
        return response()->json($updated);
    }

    public function destroy(int $id): JsonResponse
    {
        $asset = PhysicalAsset::findOrFail($id);
        $asset->delete();
        return response()->json(null, 204);
    }

    public function transfer(TransferPhysicalAssetRequest $request, int $id): JsonResponse
    {
        $asset = PhysicalAsset::findOrFail($id);
        $updated = $this->physicalService->transferPhysical($asset, $request->validated());
        return response()->json($updated);
    }

    public function uniqueCheck(UniqueCheckRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $isUnique = $this->physicalService->checkUnique($validated['field'], $validated['value']);
        return response()->json(['unique' => $isUnique]);
    }

    public function maintenanceSchedules(int $assetId): JsonResponse
    {
        $schedules = $this->physicalService->getMaintenanceSchedules($assetId);
        return response()->json($schedules);
    }

    public function storeMaintenanceSchedule(StoreMaintenanceScheduleRequest $request, int $assetId): JsonResponse
    {
        $schedule = $this->physicalService->createMaintenanceSchedule($assetId, $request->validated());
        return response()->json($schedule, 201);
    }

    public function updateMaintenanceSchedule(UpdateMaintenanceScheduleRequest $request, int $assetId, int $scheduleId): JsonResponse
    {
        $schedule = $this->physicalService->updateMaintenanceSchedule($assetId, $scheduleId, $request->validated());
        return response()->json($schedule);
    }

    public function destroyMaintenanceSchedule(int $assetId, int $scheduleId): JsonResponse
    {
        $this->physicalService->deleteMaintenanceSchedule($assetId, $scheduleId);
        return response()->json(['message' => 'Schedule deleted']);
    }

    public function maintenanceLogs(int $assetId): JsonResponse
    {
        $logs = $this->physicalService->getMaintenanceLogs($assetId);
        return response()->json($logs);
    }

    public function storeMaintenanceLog(StoreMaintenanceLogRequest $request, int $assetId): JsonResponse
    {
        $log = $this->physicalService->createMaintenanceLog($assetId, $request->validated());
        return response()->json($log, 201);
    }

    public function disposal(DisposalRequest $request, int $assetId): JsonResponse
    {
        $asset = PhysicalAsset::findOrFail($assetId);
        $result = $this->physicalService->recordDisposal($asset, $request->validated());
        return response()->json($result, 201);
    }
}
