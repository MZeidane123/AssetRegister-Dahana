<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateVirtualMachineRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'vm_name'              => 'sometimes|string|max:255',
            'cpu_cores'            => 'nullable|integer|min:1',
            'ram_gb'               => 'nullable|numeric|min:0',
            'storage_gb'           => 'nullable|numeric|min:0',
            'function_description' => 'nullable|string',
            'operating_system'     => 'nullable|string|max:255',
            'os_version'           => 'nullable|string|max:255',
            'status'               => 'nullable|string|in:Running,Stopped,Suspended',
            'notes'                => 'nullable|string',
            'app_web_type'         => 'nullable|string|max:255',
            'app_db_type'          => 'nullable|string|max:255',
            'admin_user'           => 'nullable|string|max:255',
            'admin_password'       => 'nullable|string',
        ];
    }
}
