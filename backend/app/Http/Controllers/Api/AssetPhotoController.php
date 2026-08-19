<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UploadDeviceTypePhotoRequest;
use App\Http\Requests\UploadItemPhotoRequest;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use App\Services\AssetPhotoService;
use Illuminate\Http\JsonResponse;

class AssetPhotoController extends Controller
{
    public function __construct(
        protected AssetPhotoService $photoService
    ) {}

    public function uploadDeviceTypePhoto(UploadDeviceTypePhotoRequest $request): JsonResponse
    {
        $photo = $this->photoService->uploadDeviceTypePhoto(
            $request->input('device_type'),
            $request->file('photo')
        );

        return response()->json($photo, 201);
    }

    public function uploadItemPhoto(UploadItemPhotoRequest $request, int $id): JsonResponse
    {
        $asset = NotebookAsset::findOrFail($id);
        $photo = $this->photoService->uploadItemPhoto('notebook', $asset->id, $request->file('photo'));

        return response()->json($photo, 201);
    }

    public function getDeviceTypePhoto(string $deviceType): JsonResponse
    {
        $photo = $this->photoService->getDeviceTypePhoto($deviceType);
        return response()->json(['photo' => $photo]);
    }

    public function getItemPhoto(int $id): JsonResponse
    {
        $data = $this->photoService->getItemPhoto($id);
        return response()->json($data);
    }

    public function uploadPhysicalItemPhoto(UploadItemPhotoRequest $request, int $id): JsonResponse
    {
        $asset = PhysicalAsset::findOrFail($id);
        $photo = $this->photoService->uploadItemPhoto('physical', $asset->id, $request->file('photo'));

        return response()->json($photo, 201);
    }

    public function getPhysicalItemPhoto(int $id): JsonResponse
    {
        $data = $this->photoService->getPhysicalItemPhoto($id);
        return response()->json($data);
    }

    public function destroy(int $photoId): JsonResponse
    {
        $this->photoService->deletePhoto($photoId);
        return response()->json(['message' => 'Foto berhasil dihapus']);
    }
}
