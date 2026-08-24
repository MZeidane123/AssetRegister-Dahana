<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\NotebookAsset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Maatwebsite\Excel\Facades\Excel;
use App\Exports\NotebookAssetExport;
use App\Http\Requests\StoreNotebookAssetRequest;
use App\Http\Requests\UpdateNotebookAssetRequest;
use App\Http\Requests\TransferNotebookAssetRequest;
use App\Http\Requests\BulkUpdateNotebookDatesRequest;
use App\Services\NotebookAssetService;

class NotebookAssetController extends Controller
{
    public function __construct(
        protected NotebookAssetService $notebookService
    ) {}

    /**
     * Generate BAST PDF
     */
    public function generateBast(Request $request, int $id)
    {
        $bast = $this->notebookService->generateBastPdf($id, $request->all());
        return $bast['pdf']->stream($bast['filename']);
    }

    public function index(Request $request): JsonResponse
    {
        $query = $this->notebookService->buildQuery($request->all());
        $assets = $query->orderBy('id', 'desc')->paginate($request->get('per_page', 15));

        return response()->json($assets);
    }

    public function export(Request $request)
    {
        $query = $this->notebookService->buildQuery($request->all())->orderBy('id', 'desc');
        return Excel::download(new NotebookAssetExport($query), 'Laporan_Aset_Notebook_' . now()->format('Ymd_His') . '.xlsx');
    }

    public function store(StoreNotebookAssetRequest $request): JsonResponse
    {
        $asset = $this->notebookService->createNotebook($request->validated());
        return response()->json($asset, 201);
    }

    public function show(int $id): JsonResponse
    {
        $asset = NotebookAsset::with(['vendor', 'userHistories'])->findOrFail($id);
        return response()->json($asset);
    }

    public function update(UpdateNotebookAssetRequest $request, int $id): JsonResponse
    {
        $asset = NotebookAsset::findOrFail($id);
        $updated = $this->notebookService->updateNotebook($asset, $request->validated());
        return response()->json($updated);
    }

    public function destroy(int $id): JsonResponse
    {
        NotebookAsset::findOrFail($id)->delete();
        Cache::forget('dashboard_stats_data');
        return response()->json(['message' => 'Notebook asset deleted']);
    }

    public function transfer(TransferNotebookAssetRequest $request, int $id): JsonResponse
    {
        $asset = NotebookAsset::findOrFail($id);
        $result = $this->notebookService->transferNotebook($asset, $request->validated());
        return response()->json($result);
    }

    public function deviceTypes(): JsonResponse
    {
        $types = NotebookAsset::select('device_type')
            ->whereNotNull('device_type')
            ->where('device_type', '!=', '')
            ->distinct()
            ->orderBy('device_type')
            ->pluck('device_type');

        return response()->json($types);
    }

    public function bulkUpdateDates(BulkUpdateNotebookDatesRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $affected = $this->notebookService->bulkUpdateDates(
            $validated['device_type'],
            $validated['activation_date'] ?? null,
            $validated['contract_end_date'] ?? null
        );

        return response()->json([
            'message' => "Successfully updated $affected notebook(s).",
            'affected' => $affected,
        ]);
    }

    public function syncEmployees(): JsonResponse
    {
        $result = $this->notebookService->syncEmployeesWithNotebooks();
        return response()->json([
            'status' => 'success',
            ...$result,
        ]);
    }
}
