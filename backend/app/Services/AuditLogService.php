<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Spatie\Activitylog\Models\Activity;

class AuditLogService
{
    /**
     * Build the query for activity logs based on provided filters.
     */
    public function buildQuery(array $filters = []): Builder
    {
        $query = Activity::with(['causer.roles', 'subject'])
            ->orderBy('created_at', 'desc');

        if (!empty($filters['log_name'])) {
            $logName = $filters['log_name'];
            $altName = str_contains($logName, '_') ? str_replace('_', '-', $logName) : str_replace('-', '_', $logName);
            $query->whereIn('log_name', [$logName, $altName]);
        }

        if (!empty($filters['subject_type'])) {
            $type = $filters['subject_type'];
            $class = class_basename($type);
            $query->where(function ($q) use ($type, $class) {
                $q->where('subject_type', $type)
                  ->orWhere('subject_type', 'App\\Models\\' . $class)
                  ->orWhere('subject_type', 'App/Models/' . $class)
                  ->orWhere('subject_type', $class);
            });
        }

        if (!empty($filters['subject_id'])) {
            $query->where('subject_id', $filters['subject_id']);

            // Scope logs to current asset lifecycle (since created_at) to avoid recycled ID logs from past test runs
            if (!empty($filters['subject_type'])) {
                $subjectClass = str_starts_with($filters['subject_type'], 'App\\Models\\')
                    ? $filters['subject_type']
                    : 'App\\Models\\' . class_basename($filters['subject_type']);

                if (class_exists($subjectClass)) {
                    $subject = $subjectClass::find($filters['subject_id']);
                    if ($subject && $subject->created_at) {
                        $query->where('created_at', '>=', $subject->created_at->subSeconds(5));
                    }
                }
            }
        }

        if (!empty($filters['event'])) {
            $query->where('event', $filters['event']);
        }

        if (!empty($filters['causer_id'])) {
            if ($filters['causer_id'] === 'system') {
                $query->whereNull('causer_id');
            } else {
                $query->where('causer_id', $filters['causer_id']);
            }
        }

        // Date, Month, Year, and Date Range filters
        if (!empty($filters['start_date'])) {
            $query->whereDate('created_at', '>=', $filters['start_date']);
        }

        if (!empty($filters['end_date'])) {
            $query->whereDate('created_at', '<=', $filters['end_date']);
        }

        if (!empty($filters['date'])) {
            $query->whereDate('created_at', $filters['date']);
        }

        if (!empty($filters['month'])) {
            $query->whereMonth('created_at', $filters['month']);
        }

        if (!empty($filters['year'])) {
            $query->whereYear('created_at', $filters['year']);
        }

        return $query;
    }

    /**
     * Get paginated activity logs with resolved causers.
     */
    public function getLogs(array $filters = [], int $perPage = 25): LengthAwarePaginator
    {
        $logs = $this->buildQuery($filters)->paginate($perPage);

        $userIds = $logs->pluck('causer_id')->filter()->unique();
        if ($userIds->isNotEmpty()) {
            $users = User::with('roles')->whereIn('id', $userIds)->get()->keyBy('id');
            $logs->getCollection()->transform(function ($log) use ($users) {
                if (!$log->causer && $log->causer_id && isset($users[$log->causer_id])) {
                    $log->setRelation('causer', $users[$log->causer_id]);
                }
                return $log;
            });
        }

        return $logs;
    }
}
