<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMaintenanceScheduleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'maintenance_type' => ['required', 'string'],
            'description'      => ['nullable', 'string'],
            'scheduled_date'   => ['required', 'date'],
            'assigned_to'      => ['nullable', 'string', 'max:255'],
        ];
    }
}
