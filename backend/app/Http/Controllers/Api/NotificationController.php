<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function __construct(
        protected NotificationService $notificationService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $notifications = $this->notificationService->getUserNotifications(
            $request->user(),
            $request->integer('per_page', 20)
        );

        return response()->json($notifications);
    }

    public function markAsRead(Request $request, string $id): JsonResponse
    {
        $this->notificationService->markAsRead($request->user(), $id);
        return response()->json(['message' => 'Notification marked as read']);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $this->notificationService->markAllAsRead($request->user());
        return response()->json(['message' => 'All notifications marked as read']);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $count = $this->notificationService->getUnreadCount($request->user());
        return response()->json(['count' => $count]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole('Admin IT') && !$user->can('notification.delete')) {
            return response()->json(['message' => 'Hanya Super Admin / Admin IT yang diizinkan menghapus notifikasi.'], 403);
        }

        $this->notificationService->deleteNotification($user, $id);
        return response()->json(['message' => 'Notifikasi berhasil dihapus.']);
    }

    public function bulkDestroy(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole('Admin IT') && !$user->can('notification.delete')) {
            return response()->json(['message' => 'Hanya Super Admin / Admin IT yang diizinkan menghapus notifikasi.'], 403);
        }

        $request->validate([
            'ids' => 'required|array|min:1',
            'ids.*' => 'required|string',
        ]);

        $count = $this->notificationService->bulkDelete($user, $request->input('ids'));
        return response()->json([
            'message' => "{$count} notifikasi berhasil dihapus.",
            'deleted_count' => $count,
        ]);
    }

    public function cleanup(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user->hasRole('Admin IT') && !$user->can('notification.delete')) {
            return response()->json(['message' => 'Hanya Super Admin / Admin IT yang diizinkan membersihkan data notifikasi.'], 403);
        }

        $days = $request->integer('days', 90);
        $onlyRead = $request->boolean('only_read', true);

        $count = $this->notificationService->cleanupOldNotifications($user, $days, $onlyRead);
        return response()->json([
            'message' => "Pembersihan selesai. {$count} notifikasi lama berhasil dihapus.",
            'deleted_count' => $count,
        ]);
    }
}
