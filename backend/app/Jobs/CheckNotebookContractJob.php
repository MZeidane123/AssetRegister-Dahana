<?php

namespace App\Jobs;

use App\Models\NotebookAsset;
use App\Models\NotificationConfig;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;

class CheckNotebookContractJob implements ShouldQueue
{
    use Dispatchable, Queueable;

    public function __construct(
        public bool $force = false
    ) {}

    public function handle(): void
    {
        $thresholdDays = NotificationConfig::getValue('notebook_contract_days', 90);

        $expiringNotebooks = NotebookAsset::whereIn('status', ['Allocated', 'Active'])
            ->whereNotNull('contract_end_date')
            ->where('contract_end_date', '<=', Carbon::today()->addDays($thresholdDays))
            ->get();

        $recipients = User::role(['Admin IT', 'Editor'])->get();

        foreach ($expiringNotebooks as $notebook) {
            $endDate = Carbon::parse($notebook->contract_end_date);
            $daysLeft = (int) Carbon::today()->diffInDays($endDate, false);
            $formattedDate = $endDate->format('d/m/Y');

            // Jika mode reguler/cron harian, ikuti jadwal milestone: H-90, H-60, H-30, H-14, H-7, H-3, H-0
            if (!$this->force && $daysLeft > 0) {
                $milestones = [90, 60, 30, 14, 7, 3, 1, 0];
                if (!in_array($daysLeft, $milestones)) {
                    continue;
                }
            }

            if ($daysLeft < 0) {
                $daysText = "telah berakhir pada {$formattedDate}";
                $title = 'ALERT: Kontrak Notebook Telah Berakhir';
            } elseif ($daysLeft <= 7) {
                $daysText = "berakhir dalam {$daysLeft} hari lagi ({$formattedDate})";
                $title = "URGENT: Kontrak Notebook Hampir Habis (H-{$daysLeft})";
            } else {
                $daysText = "berakhir dalam {$daysLeft} hari ({$formattedDate})";
                $title = "Peringatan: Kontrak Notebook Akan Berakhir (H-{$daysLeft})";
            }

            $data = [
                'type' => 'notebook_contract',
                'title' => $title,
                'message' => "Notebook {$notebook->device_type} - {$notebook->user_name} (No: {$notebook->asset_no}) kontrak {$daysText}",
                'asset_id' => $notebook->id,
                'contract_end_date' => $notebook->contract_end_date,
            ];

            foreach ($recipients as $recipient) {
                if ($this->force) {
                    // Mode Testing: Kirim langsung untuk verifikasi instan
                    $recipient->notify(new \App\Notifications\AssetNotification($data));
                    continue;
                }
                $lastNotification = $recipient->notifications
                    ->filter(function ($n) use ($notebook) {
                        return ($n->data['asset_id'] ?? null) == $notebook->id
                            && ($n->data['type'] ?? null) === 'notebook_contract';
                    })
                    ->sortByDesc('created_at')
                    ->first();

                $shouldSend = false;

                if (!$lastNotification) {
                    // 1. Belum pernah dikirim sama sekali
                    $shouldSend = true;
                } else {
                    $lastEndDate = $lastNotification->data['contract_end_date'] ?? null;
                    $daysSinceLast = (int) Carbon::parse($lastNotification->created_at)->diffInDays(Carbon::now());

                    if ($lastEndDate !== $notebook->contract_end_date) {
                        // 2. Tanggal kontrak baru saja diedit oleh admin
                        $shouldSend = true;
                    } elseif ($daysLeft <= 3 && $daysSinceLast >= 1) {
                        // 3. Masa kritis (H-3 s/d H-0), ingatkan setiap hari
                        $shouldSend = true;
                    } elseif ($daysLeft <= 7 && $daysSinceLast >= 3) {
                        // 4. Menjelang habis (H-7 s/d H-4), ingatkan 3 hari sekali
                        $shouldSend = true;
                    } elseif ($daysSinceLast >= 7) {
                        // 5. Jangka panjang (> 7 hari atau sudah kedaluwarsa), ingatkan berkala seminggu sekali
                        $shouldSend = true;
                    }
                }

                if ($shouldSend) {
                    $recipient->notify(new \App\Notifications\AssetNotification($data));
                }
            }
        }
    }
}
