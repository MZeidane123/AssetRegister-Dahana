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
        $actionUrl = rtrim($frontendUrl, '/') . '/notebook-assets';

        return (new \Illuminate\Notifications\Messages\MailMessage)
            ->subject($this->data['title'])
            ->greeting('Halo ' . ($notifiable->name ?? 'Admin') . ',')
            ->line($this->data['message'])
            ->action('Lihat Detail Aset Notebook', $actionUrl)
            ->line('Mohon lakukan peninjauan atau tindakan lebih lanjut terkait status kontrak aset tersebut.')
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
