<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class AssetNotification extends Notification
{
    use Queueable;

    public function __construct(
        public array $data
    ) {}

    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    public function toMail(object $notifiable): \Illuminate\Notifications\Messages\MailMessage
    {
        $frontendUrl = env('FRONTEND_URL', 'http://localhost:5173');
        $type = $this->data['type'] ?? 'notebook';
        $assetId = $this->data['asset_id'] ?? null;

        $actionUrl = rtrim($frontendUrl, '/');
        if ($type === 'license' || $type === 'license_expiry') {
            $actionUrl .= $assetId ? "/license-assets?id={$assetId}" : '/license-assets';
            $actionText = 'Lihat Detail Aset Lisensi';
        } elseif ($type === 'maintenance' || $type === 'maintenance_reminder' || $type === 'physical' || $type === 'physical_asset') {
            $actionUrl .= $assetId ? "/physical-assets?id={$assetId}" : '/physical-assets';
            $actionText = 'Lihat Detail Pemeliharaan Aset';
        } elseif ($type === 'software' || $type === 'software_asset' || $type === 'software_app') {
            $actionUrl .= $assetId ? "/software-assets?id={$assetId}" : '/software-assets';
            $actionText = 'Lihat Detail Aset Software';
        } elseif ($type === 'server' || $type === 'server_asset') {
            $actionUrl .= $assetId ? "/server-assets?id={$assetId}" : '/server-assets';
            $actionText = 'Lihat Detail Aset Server';
        } else {
            $actionUrl .= $assetId ? "/notebook-assets?id={$assetId}" : '/notebook-assets';
            $actionText = 'Lihat Detail Aset Notebook';
        }

        return (new \Illuminate\Notifications\Messages\MailMessage)
            ->subject($this->data['title'])
            ->greeting('Halo ' . ($notifiable->name ?? 'Admin') . ',')
            ->line($this->data['message'])
            ->action($actionText, $actionUrl)
            ->line('Mohon lakukan peninjauan atau tindakan lebih lanjut terkait status aset tersebut.')
            ->salutation('Terima kasih,' . "\n" . config('app.name'));
    }

    public function toDatabase(object $notifiable): array
    {
        return [
            'type' => $this->data['type'],
            'title' => $this->data['title'],
            'message' => $this->data['message'],
            'asset_id' => $this->data['asset_id'] ?? null,
        ];
    }

    public function toArray(object $notifiable): array
    {
        return $this->data;
    }
}
