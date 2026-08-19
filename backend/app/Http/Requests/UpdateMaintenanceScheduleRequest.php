<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMaintenanceScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'maintenance_type' => ['sometimes', 'string'],
            'description'      => ['nullable', 'string'],
            'scheduled_date'   => ['sometimes', 'date'],
            'completed_date'   => ['nullable', 'date'],
            'status'           => ['sometimes', 'string', 'in:Scheduled,Completed,Overdue'],
            'assigned_to'      => ['nullable', 'string', 'max:255'],
        ];
    }
}
