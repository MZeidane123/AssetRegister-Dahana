<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePhysicalAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'asset_name'            => ['sometimes', 'required', 'string', 'max:255'],
            'sub_classification_id' => ['sometimes', 'required', 'exists:sub_classifications,id'],
            'operating_system'      => ['nullable', 'string', 'max:255'],
            'os_version'            => ['nullable', 'string', 'max:255'],
            'activation_key'        => ['nullable', 'string', 'max:255'],
            'brand_id'              => ['sometimes', 'required', 'exists:brands,id'],
            'model'                 => ['nullable', 'string', 'max:255'],
            'serial_number'         => ['nullable', 'string', 'max:255'],
            'owner'                 => ['nullable', 'string', 'max:255'],
            'location_id'           => ['sometimes', 'required', 'exists:locations,id'],
            'confidentiality'       => ['sometimes', 'required', 'integer', 'min:1', 'max:3'],
            'integrity'             => ['sometimes', 'required', 'integer', 'min:1', 'max:3'],
            'availability'          => ['sometimes', 'required', 'integer', 'min:1', 'max:3'],
            'status'                => ['sometimes', 'string', 'in:Active,Maintenance'],
            'po_number'             => ['nullable', 'string', 'max:255'],
            'management_ip'         => ['nullable', 'string', 'max:255'],
            'ip_public'             => ['nullable', 'string', 'max:255'],
            'app_web_type'          => ['nullable', 'string', 'max:255'],
            'app_db_type'           => ['nullable', 'string', 'max:255'],
            'admin_user'            => ['nullable', 'string', 'max:255'],
            'admin_password'        => ['nullable', 'string'],
            'is_virtual'            => ['nullable', 'boolean'],
            'is_checklist'          => ['nullable', 'boolean'],
        ];
    }
}
