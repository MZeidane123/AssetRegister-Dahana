<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SoftwareAppAsset;
use App\Models\SoftwareTechStack;
use App\Models\TechStackLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SoftwareTechStackController extends Controller
{
    /**
     * GET /software-app-assets/{id}/tech-stacks
     * Return current tech stack state for a software asset.
     */
    public function index(int $softwareId): JsonResponse
    {
        $asset = SoftwareAppAsset::findOrFail($softwareId);
        return response()->json($asset->techStacks()->get());
    }

    /**
     * POST /software-app-assets/{id}/tech-stacks
     * Add a new tech stack entry. Logs as 'created'.
     */
    public function store(Request $request, int $softwareId): JsonResponse
    {
        $asset = SoftwareAppAsset::findOrFail($softwareId);

        $validated = $request->validate([
            'category_type' => 'required|string|max:100',
            'tech_name'     => 'required|string|max:255',
            'version'       => 'nullable|string|max:100',
            'notes'         => 'nullable|string',
        ]);

        $techStack = $asset->techStacks()->create($validated);

        // Auto-log: created
        TechStackLog::create([
            'software_app_asset_id' => $softwareId,
            'version_tag'           => $techStack->tech_name . ($techStack->version ? ' ' . $techStack->version : ''),
            'category_type'         => $techStack->category_type,
            'description'           => 'Tech stack baru ditambahkan: ' . $techStack->tech_name . ($techStack->version ? ' v' . $techStack->version : ''),
            'changed_by'            => Auth::user()?->name ?? 'System',
            'action'                => 'created',
            'old_value'             => null,
            'new_value'             => [
                'category_type' => $techStack->category_type,
                'tech_name'     => $techStack->tech_name,
                'version'       => $techStack->version,
            ],
        ]);

        return response()->json($techStack, 201);
    }

    /**
     * PUT /software-app-assets/{id}/tech-stacks/{techId}
     * Update existing tech stack entry. Auto-logs old vs new value.
     */
    public function update(Request $request, int $softwareId, int $techId): JsonResponse
    {
        $techStack = SoftwareTechStack::where('software_app_asset_id', $softwareId)
            ->findOrFail($techId);

        $validated = $request->validate([
            'category_type' => 'required|string|max:100',
            'tech_name'     => 'required|string|max:255',
            'version'       => 'nullable|string|max:100',
            'notes'         => 'nullable|string',
        ]);

        // Capture old values before update
        $oldValue = [
            'category_type' => $techStack->category_type,
            'tech_name'     => $techStack->tech_name,
            'version'       => $techStack->version,
        ];

        $techStack->update($validated);

        $newValue = [
            'category_type' => $techStack->category_type,
            'tech_name'     => $techStack->tech_name,
            'version'       => $techStack->version,
        ];

        // Auto-log: updated
        TechStackLog::create([
            'software_app_asset_id' => $softwareId,
            'version_tag'           => $techStack->tech_name . ($techStack->version ? ' ' . $techStack->version : ''),
            'category_type'         => $techStack->category_type,
            'description'           => 'Tech stack diperbarui: '
                . $oldValue['tech_name'] . ($oldValue['version'] ? ' v' . $oldValue['version'] : '')
                . ' → '
                . $techStack->tech_name . ($techStack->version ? ' v' . $techStack->version : ''),
            'changed_by'            => Auth::user()?->name ?? 'System',
            'action'                => 'updated',
            'old_value'             => $oldValue,
            'new_value'             => $newValue,
        ]);

        return response()->json($techStack);
    }

    /**
     * DELETE /software-app-assets/{id}/tech-stacks/{techId}
     * Delete tech stack entry. Auto-logs as 'deleted'.
     */
    public function destroy(int $softwareId, int $techId): JsonResponse
    {
        $techStack = SoftwareTechStack::where('software_app_asset_id', $softwareId)
            ->findOrFail($techId);

        $oldValue = [
            'category_type' => $techStack->category_type,
            'tech_name'     => $techStack->tech_name,
            'version'       => $techStack->version,
        ];

        $techStack->delete();

        // Auto-log: deleted (immutable — always created)
        TechStackLog::create([
            'software_app_asset_id' => $softwareId,
            'version_tag'           => $oldValue['tech_name'] . ($oldValue['version'] ? ' ' . $oldValue['version'] : ''),
            'category_type'         => $oldValue['category_type'],
            'description'           => 'Tech stack dihapus: '
                . $oldValue['tech_name'] . ($oldValue['version'] ? ' v' . $oldValue['version'] : ''),
            'changed_by'            => Auth::user()?->name ?? 'System',
            'action'                => 'deleted',
            'old_value'             => $oldValue,
            'new_value'             => null,
        ]);

        return response()->json(['message' => 'Tech stack berhasil dihapus dan riwayat otomatis dicatat']);
    }

    /**
     * GET /software-app-assets/{id}/tech-stack-logs
     * Return immutable change log (read-only).
     */
    public function logs(int $softwareId): JsonResponse
    {
        SoftwareAppAsset::findOrFail($softwareId);
        $logs = TechStackLog::where('software_app_asset_id', $softwareId)
            ->orderBy('id', 'desc')
            ->get();
        return response()->json($logs);
    }
}
