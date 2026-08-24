<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

class NotificationService
{
    public function getUserNotifications(User $user, int $perPage = 20): LengthAwarePaginator
    {
        return $user->notifications()
            ->orderBy('created_at', 'desc')
            ->paginate($perPage);
    }

    public function markAsRead(User $user, string $notificationId): void
    {
        $notification = $user->notifications()->findOrFail($notificationId);
        $notification->markAsRead();
    }

    public function markAllAsRead(User $user): void
    {
        $user->unreadNotifications->markAsRead();
    }

    public function getUnreadCount(User $user): int
    {
        return $user->unreadNotifications()->count();
    }

    public function bulkDelete(User $user, array $ids): int
    {
        return $user->notifications()->whereIn('id', $ids)->delete();
    }

    public function deleteNotification(User $user, string $notificationId): bool
    {
        return (bool) $user->notifications()->where('id', $notificationId)->delete();
    }

    public function cleanupOldNotifications(User $user, int $days = 90, bool $onlyRead = true): int
    {
        $query = $user->notifications()->where('created_at', '<', now()->subDays($days));
        if ($onlyRead) {
            $query->whereNotNull('read_at');
        }
        return $query->delete();
    }
}
