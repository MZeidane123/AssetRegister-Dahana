<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMaintenanceLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'action'          => ['required', 'string', 'max:255'],
            'notes'           => ['nullable', 'string'],
            'cpu_usage'       => ['nullable', 'integer', 'min:0', 'max:100'],
            'ram_usage'       => ['nullable', 'integer', 'min:0', 'max:100'],
            'storage_usage'   => ['nullable', 'integer', 'min:0', 'max:100'],
            'patching_status' => ['nullable', 'string', 'in:Done,Pending,N/A'],
            'performed_date'  => ['required', 'date'],
            'performed_by'    => ['nullable', 'string', 'max:255'],
        ];
    }
}
