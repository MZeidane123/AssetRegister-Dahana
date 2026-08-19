<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSoftwareAppAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'asset_name'            => ['required', 'string', 'max:255'],
            'ip_address'            => ['nullable', 'string', 'max:255'],
            'sub_classification_id' => ['required', 'exists:sub_classifications,id'],
            'owner'                 => ['nullable', 'string', 'max:255'],
            'location_id'           => ['required', 'exists:locations,id'],
            'confidentiality'       => ['required', 'integer', 'min:1', 'max:3'],
            'integrity'             => ['required', 'integer', 'min:1', 'max:3'],
            'availability'          => ['required', 'integer', 'min:1', 'max:3'],
            'value'                 => ['nullable', 'numeric', 'min:0'],
            'asset_status'          => ['nullable', 'string'],
            'last_update'           => ['nullable', 'date'],
            'bpo'                   => ['nullable', 'string', 'max:255'],
            'tech_stack'            => ['nullable', 'string', 'max:255'],
        ];
    }
}
