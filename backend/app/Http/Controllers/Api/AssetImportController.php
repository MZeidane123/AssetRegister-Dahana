<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ImportAssetRequest;
use App\Services\AssetImportService;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;

class AssetImportController extends Controller
{
    public function __construct(
        protected AssetImportService $importService
    ) {}

    public function import(ImportAssetRequest $request): JsonResponse
    {
        try {
            $this->importService->importExcel($request->file('file'));

            return response()->json([
                'message' => 'Assets successfully imported from Excel.',
            ], 200);
        } catch (\Throwable $e) {
            Log::error('Import Throwable Error: ' . $e->getMessage() . ' Trace: ' . $e->getTraceAsString());
            return response()->json([
                'message' => 'Error importing file: ' . $e->getMessage(),
            ], 500);
        }
    }

    public function downloadTemplate()
    {
        return $this->importService->downloadTemplate();
    }
}
