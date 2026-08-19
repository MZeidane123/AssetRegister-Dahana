<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StorePhysicalAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'asset_name'            => ['required', 'string', 'max:255'],
            'sub_classification_id' => ['required', 'exists:sub_classifications,id'],
            'operating_system'      => ['nullable', 'string', 'max:255'],
            'os_version'            => ['nullable', 'string', 'max:255'],
            'activation_key'        => ['nullable', 'string', 'max:255'],
            'brand_id'              => ['required', 'exists:brands,id'],
            'model'                 => ['nullable', 'string', 'max:255'],
            'serial_number'         => ['nullable', 'string', 'max:255'],
            'owner'                 => ['nullable', 'string', 'max:255'],
            'location_id'           => ['required', 'exists:locations,id'],
            'confidentiality'       => ['required', 'integer', 'min:1', 'max:3'],
            'integrity'             => ['required', 'integer', 'min:1', 'max:3'],
            'availability'          => ['required', 'integer', 'min:1', 'max:3'],
            'po_number'             => ['nullable', 'string', 'max:255'],
            'management_ip'         => ['nullable', 'string', 'max:255'],
            'ip_public'             => ['nullable', 'string', 'max:255'],
            'app_web_type'          => ['nullable', 'string', 'max:255'],
            'app_db_type'           => ['nullable', 'string', 'max:255'],
            'admin_user'            => ['nullable', 'string', 'max:255'],
            'admin_password'        => ['nullable', 'string'],
            'is_virtual'            => ['nullable', 'boolean'],
            'is_checklist'          => ['nullable', 'boolean'],
            'status'                => ['sometimes', 'string', 'in:Active,Maintenance'],
        ];
    }
}
