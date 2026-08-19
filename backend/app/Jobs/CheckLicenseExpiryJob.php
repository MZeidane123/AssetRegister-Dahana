<?php

namespace App\Jobs;

use App\Models\LicenseAsset;
use App\Models\NotificationConfig;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;

class CheckLicenseExpiryJob implements ShouldQueue
{
    use Dispatchable, Queueable;

    public function __construct(
        public bool $force = false
    ) {}

    public function handle(): void
    {
        $thresholdDays = NotificationConfig::getValue('license_expiry_days', 90);

        $expiringLicenses = LicenseAsset::whereIn('status', ['Aktif', 'Active'])
            ->whereNotNull('end_date')
            ->where('end_date', '<=', Carbon::today()->addDays($thresholdDays))
            ->get();

        $recipients = User::role(['Admin IT', 'Editor'])->get();

        foreach ($expiringLicenses as $license) {
            $endDate = Carbon::parse($license->end_date);
            $daysLeft = (int) Carbon::today()->diffInDays($endDate, false);
            $formattedDate = $endDate->format('d/m/Y');

            if ($daysLeft < 0) {
                $daysText = "telah kedaluwarsa pada {$formattedDate}";
                $title = 'ALERT: Lisensi Telah Kedaluwarsa';
            } elseif ($daysLeft <= 3) {
                $daysText = "berakhir dalam {$daysLeft} hari lagi ({$formattedDate})";
                $title = 'URGENT: Lisensi Hampir Habis (H-3)';
            } else {
                $daysText = "berakhir dalam {$daysLeft} hari ({$formattedDate})";
                $title = 'Lisensi Akan Kedaluwarsa';
            }

            $data = [
                'type' => 'license_expiry',
                'title' => $title,
                'message' => "Lisensi {$license->software_name} {$daysText}",
                'asset_id' => $license->id,
                'end_date' => $license->end_date,
            ];

            foreach ($recipients as $recipient) {
                if ($this->force) {
                    // Mode Testing: Kirim langsung untuk verifikasi instan
                    $recipient->notify(new \App\Notifications\AssetNotification($data));
                    continue;
                }
                $lastNotification = $recipient->notifications
                    ->filter(function ($n) use ($license) {
                        return ($n->data['asset_id'] ?? null) == $license->id
                            && ($n->data['type'] ?? null) === 'license_expiry';
                    })
                    ->sortByDesc('created_at')
                    ->first();

                $shouldSend = false;

                if (!$lastNotification) {
                    // 1. Belum pernah dikirim notifikasi
                    $shouldSend = true;
                } else {
                    $lastEndDate = $lastNotification->data['end_date'] ?? null;
                    $daysSinceLast = (int) Carbon::parse($lastNotification->created_at)->diffInDays(Carbon::now());

                    if ($lastEndDate !== $license->end_date) {
                        // 2. Tanggal lisensi baru saja diedit oleh admin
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
