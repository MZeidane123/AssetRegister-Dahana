<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateServerAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'parent_id'             => 'nullable|exists:physical_assets,id',
            'is_virtual'            => 'boolean',
            'asset_name'            => 'nullable|string|max:255',
            'operating_system'      => 'nullable|string|max:255',
            'os_version'            => 'nullable|string|max:255',
            'activation_key'        => 'nullable|string|max:255',
            'hostname'              => 'nullable|string|max:255',
            'management_ip'         => 'nullable|string|max:255',
            'ip_public'             => 'nullable|string|max:255',
            'port'                  => 'nullable|string|max:255',
            'ip_dist'               => 'nullable|string|max:255',
            'is_checklist'          => 'boolean',
            'serial_number'         => 'nullable|string|max:255',
            'sub_classification_id' => 'nullable|exists:sub_classifications,id',
            'brand_id'              => 'nullable|exists:brands,id',
            'model'                 => 'nullable|string|max:255',
            'location_id'           => 'nullable|exists:locations,id',
            'risk_level'            => 'nullable|string|in:Critical,Non-Critical',
            'status_backup_config'  => 'nullable|string|in:Done,N/A,Pending',
            'status_banner'         => 'nullable|string|in:Done,N/A,Pending',
            'status_ssh_telnet'     => 'nullable|string|in:Done,N/A,Pending',
            'datasheet_url'         => 'nullable|string',
            'status'                => 'nullable|string|in:Active,Inactive,Maintenance,Disposed',
        ];
    }
}
