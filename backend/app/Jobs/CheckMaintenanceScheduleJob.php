<?php

namespace App\Jobs;

use App\Models\MaintenanceSchedule;
use App\Models\NotificationConfig;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;

class CheckMaintenanceScheduleJob implements ShouldQueue
{
    use Dispatchable, Queueable;

    public function handle(): void
    {
        $thresholdDays = NotificationConfig::getValue('maintenance_reminder_days', 7);

        $upcomingSchedules = MaintenanceSchedule::where('status', 'Scheduled')
            ->where('scheduled_date', '<=', Carbon::today()->addDays($thresholdDays))
            ->get();

        $recipients = User::role(['Admin IT', 'Editor'])->get();

        foreach ($upcomingSchedules as $schedule) {
            $formattedDate = Carbon::parse($schedule->scheduled_date)->format('d/m/Y');
            $data = [
                'type' => 'maintenance_reminder',
                'title' => 'Jadwal Pemeliharaan Mendatang',
                'message' => "Pemeliharaan ({$schedule->maintenance_type}) dijadwalkan tanggal {$formattedDate}",
                'asset_id' => $schedule->asset_id,
            ];

            foreach ($recipients as $recipient) {
                $alreadyNotified = $recipient->unreadNotifications
                    ->contains(function ($n) use ($schedule) {
                        return ($n->data['asset_id'] ?? null) == $schedule->asset_id
                            && ($n->data['type'] ?? null) === 'maintenance_reminder';
                    });

                if (!$alreadyNotified) {
                    $recipient->notify(new \App\Notifications\AssetNotification($data));
                }
            }
        }
    }
}
