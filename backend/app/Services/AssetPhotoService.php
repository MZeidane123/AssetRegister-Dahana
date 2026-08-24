<?php

namespace App\Services;

use App\Models\AssetPhoto;
use App\Models\NotebookAsset;
use App\Models\PhysicalAsset;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class AssetPhotoService
{
    public function uploadDeviceTypePhoto(string $deviceType, UploadedFile $file): AssetPhoto
    {
        $disk = env('MEDIA_DISK', 'public');

        $existing = AssetPhoto::forDeviceType('notebook', $deviceType)->first();
        if ($existing) {
            Storage::disk($disk)->delete($existing->file_path);
            $existing->delete();
        }

        $fileName = $file->getClientOriginalName();
        $path = $file->store('notebook-photos/device-types', $disk);

        return AssetPhoto::create([
            'asset_type'  => 'notebook',
            'asset_id'    => null,
            'device_type' => $deviceType,
            'file_path'   => $path,
            'file_name'   => $fileName,
            'mime_type'   => $file->getClientMimeType(),
        ]);
    }

    public function uploadItemPhoto(string $assetType, int $assetId, UploadedFile $file): AssetPhoto
    {
        $disk = env('MEDIA_DISK', 'public');

        $existing = AssetPhoto::forAssetItem($assetType, $assetId)->first();
        if ($existing) {
            Storage::disk($disk)->delete($existing->file_path);
            $existing->delete();
        }

        $folder = $assetType === 'notebook' ? 'notebook-photos/items' : 'physical-photos/items';
        $fileName = $file->getClientOriginalName();
        $path = $file->store($folder, $disk);

        return AssetPhoto::create([
            'asset_type'  => $assetType,
            'asset_id'    => $assetId,
            'device_type' => null,
            'file_path'   => $path,
            'file_name'   => $fileName,
            'mime_type'   => $file->getClientMimeType(),
        ]);
    }

    public function getDeviceTypePhoto(string $deviceType): ?AssetPhoto
    {
        return AssetPhoto::forDeviceType('notebook', $deviceType)->latest()->first();
    }

    public function getItemPhoto(int $id): array
    {
        $asset = NotebookAsset::findOrFail($id);
        $photo = AssetPhoto::resolveForNotebook($asset->id, $asset->device_type);

        $itemPhoto = AssetPhoto::forAssetItem('notebook', $id)->latest()->first();
        $typePhoto = AssetPhoto::forDeviceType('notebook', $asset->device_type)->latest()->first();

        return [
            'resolved_photo' => $photo,
            'item_photo'     => $itemPhoto,
            'type_photo'     => $typePhoto,
        ];
    }

    public function getPhysicalItemPhoto(int $id): array
    {
        $asset = PhysicalAsset::findOrFail($id);
        $photo = AssetPhoto::forAssetItem('physical', $asset->id)->latest()->first();

        return [
            'resolved_photo' => $photo,
            'item_photo'     => $photo,
            'type_photo'     => null,
        ];
    }

    public function deletePhoto(int $photoId): void
    {
        $disk = env('MEDIA_DISK', 'public');
        $photo = AssetPhoto::findOrFail($photoId);

        Storage::disk($disk)->delete($photo->file_path);
        $photo->delete();
    }
}
