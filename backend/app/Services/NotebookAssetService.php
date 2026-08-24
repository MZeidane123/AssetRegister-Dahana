<?php

namespace App\Services;

use App\Models\NotebookAsset;
use App\Models\NotebookUserHistory;
use Illuminate\Support\Facades\Cache;
use Illuminate\Database\Eloquent\Builder;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;

class NotebookAssetService
{
    public function buildQuery(array $filters = []): Builder
    {
        $query = NotebookAsset::with(['vendor', 'userHistories', 'photos']);

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('device_type', 'ilike', "%{$search}%")
                  ->orWhere('serial_number', 'ilike', "%{$search}%")
                  ->orWhere('asset_no', 'ilike', "%{$search}%")
                  ->orWhere('user_name', 'ilike', "%{$search}%");
            });
        }

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }

        if (!empty($filters['vendor_id'])) {
            $query->where('vendor_id', $filters['vendor_id']);
        }

        if (!empty($filters['user_name'])) {
            $userName = $filters['user_name'];
            $query->where('user_name', 'ilike', "%{$userName}%");
        }

        if (!empty($filters['sort_by'])) {
            $sortBy = $filters['sort_by'];
            $sortDir = strtolower($filters['sort_dir'] ?? 'asc') === 'desc' ? 'desc' : 'asc';
            if (in_array($sortBy, ['contract_end_date', 'activation_date', 'asset_no', 'device_type', 'user_name', 'status', 'created_at', 'id'])) {
                $query->orderBy($sortBy, $sortDir);
            }
        }

        return $query;
    }

    public function createNotebook(array $validated): NotebookAsset
    {
        if (empty($validated['asset_no'])) {
            $validated['asset_no'] = LabelGeneratorService::generateAssetNo('notebook');
        }

        $assignedUser = $validated['user_name'] ?? null;
        $hasActualUser = !empty($assignedUser) && strtolower($assignedUser) !== 'gudang sti';

        if ($hasActualUser) {
            $validated['user_name'] = $assignedUser;
            $validated['status'] = $validated['status'] ?? 'Active';
        } else {
            $validated['user_name'] = 'Gudang STI';
            $validated['status'] = $validated['status'] ?? 'In Stock';
        }

        $asset = NotebookAsset::create($validated);

        NotebookUserHistory::create([
            'notebook_asset_id' => $asset->id,
            'from_user_name'    => $hasActualUser ? 'Gudang STI' : null,
            'to_user_name'      => $hasActualUser ? $assignedUser : 'Gudang STI',
            'transfer_date'     => now(),
            'remarks'           => $hasActualUser ? 'Initial assignment to user' : 'Initial assignment to warehouse',
        ]);

        Cache::forget('dashboard_stats_data');
        return $asset->load(['vendor', 'userHistories']);
    }

    public function updateNotebook(NotebookAsset $asset, array $validated): NotebookAsset
    {
        $oldUser = $asset->user_name;

        if (array_key_exists('user_name', $validated)) {
            $newUserName = $validated['user_name'];
            $hasActualUser = !empty($newUserName) && strtolower($newUserName) !== 'gudang sti';

            if ($hasActualUser) {
                if (!isset($validated['status']) || $validated['status'] === 'In Stock') {
                    $validated['status'] = 'Active';
                }
            } else {
                $validated['user_name'] = 'Gudang STI';
                if (!isset($validated['status']) || $validated['status'] === 'Active') {
                    $validated['status'] = 'In Stock';
                }
            }

            if ($oldUser && $oldUser !== $validated['user_name']) {
                NotebookUserHistory::create([
                    'notebook_asset_id' => $asset->id,
                    'from_user_name'    => $oldUser,
                    'to_user_name'      => $validated['user_name'],
                    'transfer_date'     => now(),
                    'remarks'           => 'User updated via edit asset',
                    'department'        => $validated['user_division'] ?? $asset->user_division,
                    'job_position'      => $validated['user_position'] ?? $asset->user_position,
                ]);
            }
        }

        $asset->fill($validated);
        $asset->save();

        Cache::forget('dashboard_stats_data');

        return $asset->load(['vendor', 'userHistories']);
    }

    public function deleteNotebook(int $id): void
    {
        NotebookAsset::findOrFail($id)->delete();
        Cache::forget('dashboard_stats_data');
    }

    public function transferNotebook(NotebookAsset $asset, array $validated): array
    {
        $toUser = $validated['to_user_name'];
        $isToGudang = strtolower(trim($toUser)) === 'gudang sti';

        $history = NotebookUserHistory::create([
            'notebook_asset_id' => $asset->id,
            'from_user_name'    => $asset->user_name,
            'to_user_name'      => $toUser,
            'transfer_date'     => $validated['transfer_date'],
            'remarks'           => $validated['remarks'] ?? null,
            'department'        => $validated['department'] ?? null,
            'job_position'      => $validated['job_position'] ?? null,
        ]);

        $updateData = [
            'user_name' => $toUser,
            'status'    => !empty($validated['status']) ? $validated['status'] : ($isToGudang ? 'In Stock' : 'Active'),
        ];

        if (array_key_exists('department', $validated)) {
            $updateData['department'] = $validated['department'];
        }
        if (array_key_exists('job_position', $validated)) {
            $updateData['job_position'] = $validated['job_position'];
        }

        $asset->update($updateData);
        Cache::forget('dashboard_stats_data');

        $responseData = $asset->load(['vendor', 'userHistories'])->toArray();
        $responseData['latest_history_id'] = $history->id;

        return $responseData;
    }

    public function bulkUpdateDates(string $deviceType, ?string $activationDate, ?string $contractEndDate): int
    {
        $updateData = [];
        if ($activationDate !== null) {
            $updateData['activation_date'] = $activationDate;
        }
        if ($contractEndDate !== null) {
            $updateData['contract_end_date'] = $contractEndDate;
        }

        $affected = NotebookAsset::where('device_type', $deviceType)->update($updateData);

        return $affected;
    }

    public function generateBastPdf(int $id, array $params = []): array
    {
        $notebook = NotebookAsset::with('vendor')->findOrFail($id);
        $is_return = !empty($params['is_return']) && filter_var($params['is_return'], FILTER_VALIDATE_BOOLEAN);
        $giver = $params['giver'] ?? null;
        $receiver = $params['receiver'] ?? null;

        $history_id = $params['history_id'] ?? null;
        if ($history_id) {
            $history = NotebookUserHistory::find($history_id);
            if ($history && $history->notebook_asset_id == $id) {
                if (strtolower($history->to_user_name) === 'gudang sti') {
                    $is_return = true;
                    $giver = $giver ?: ($history->from_user_name ?: '(.........................)');
                    $receiver = $receiver ?: 'Sistem Teknologi Informasi';
                } else {
                    $giver = $giver ?: (strtolower($history->from_user_name) === 'gudang sti' ? 'Sistem Teknologi Informasi' : ($history->from_user_name ?: 'Sistem Teknologi Informasi'));
                    $receiver = $receiver ?: ($history->to_user_name ?: '(.........................)');
                }
            }
        }

        if ($is_return) {
            if (!$giver) {
                $lastHolder = NotebookUserHistory::where('notebook_asset_id', $id)
                    ->whereNotNull('from_user_name')
                    ->where('from_user_name', '!=', '')
                    ->whereRaw('LOWER(from_user_name) != ?', ['gudang sti'])
                    ->latest('id')
                    ->first();
                $giver = $lastHolder?->from_user_name ?: ($notebook->user_name && strtolower($notebook->user_name) !== 'gudang sti' ? $notebook->user_name : '(.........................)');
            }
            if (!$receiver) {
                $receiver = 'Sistem Teknologi Informasi';
            }
        } else {
            if (!$giver) {
                $giver = 'Sistem Teknologi Informasi';
            }
            if (!$receiver) {
                $receiver = ($notebook->user_name && strtolower($notebook->user_name) !== 'gudang sti')
                    ? $notebook->user_name
                    : '(.........................)';
            }
        }

        $giver_title = $is_return ? 'Pihak yang Mengembalikan' : 'Pihak yang Menyerahkan';
        $receiver_title = $is_return ? 'Pihak yang Menerima Kembali' : 'Pihak yang Menerima';

        $custom_date = $params['custom_date'] ?? null;
        if ($custom_date) {
            $formatted_date = Carbon::parse($custom_date)->translatedFormat('d F Y');
        } else {
            $formatted_date = now()->translatedFormat('d F Y');
        }

        $include_tas = !empty($params['include_tas']) && filter_var($params['include_tas'], FILTER_VALIDATE_BOOLEAN);
        $spec_display = $params['spec_display'] ?? null;
        $spec_battery = $params['spec_battery'] ?? null;
        $spec_keyboard = $params['spec_keyboard'] ?? null;
        $spec_warranty = $params['spec_warranty'] ?? null;

        $custom_items = $params['custom_items'] ?? [];
        if (is_string($custom_items)) {
            $custom_items = json_decode($custom_items, true) ?: [];
        }

        $pdf = Pdf::loadView('pdf.bast', compact(
            'notebook',
            'is_return',
            'giver',
            'receiver',
            'giver_title',
            'receiver_title',
            'formatted_date',
            'include_tas',
            'spec_display',
            'spec_battery',
            'spec_keyboard',
            'spec_warranty',
            'custom_items'
        ))->setPaper('a4', 'portrait');

        $filename = ($is_return ? 'BAST_Pengembalian_' : 'BAST_Serah_Terima_') . str_replace('/', '_', $notebook->asset_no) . '.pdf';

        return [
            'pdf'      => $pdf,
            'filename' => $filename,
        ];
    }

    public function syncEmployeesWithNotebooks(): array
    {
        $notebooks = NotebookAsset::whereNotNull('user_name')
            ->where('user_name', '!=', '')
            ->get();

        $updatedCount = 0;
        foreach ($notebooks as $notebook) {
            $rawName = trim($notebook->user_name);
            if (empty($rawName) || strtolower($rawName) === 'gudang sti' || $rawName === '-') {
                continue;
            }

            // Resolve official email from Klola HRIS Master API data
            $email = \App\Services\EmployeeResolverService::resolveEmail($rawName);

            if (!empty($email) && $notebook->license_email !== $email) {
                $notebook->license_email = $email;
                if ($notebook->status === 'In Stock') {
                    $notebook->status = 'Active';
                }
                $notebook->save();
                $updatedCount++;
            } elseif (empty($email) && !empty($notebook->license_email)) {
                // Clear out fake email if not matched in real API
                $notebook->license_email = null;
                $notebook->save();
            }

            \App\Services\EmployeeResolverService::syncWhitelistForNotebook($notebook);
        }

        Cache::forget('dashboard_stats_data');

        return [
            'total_notebooks' => $notebooks->count(),
            'updated_count' => $updatedCount,
            'message' => "Sinkronisasi selesai! {$updatedCount} data pemegang aset notebook berhasil dihubungkan dengan email resmi Klola HRIS API.",
        ];
    }
}
