<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAssetLicenseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'license_asset_id' => 'required|exists:license_assets,id',
            'notes'            => 'nullable|string',
        ];
    }
}
