<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateLicenseAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('id') ?? $this->route('license_asset');

        return [
            'software_name'  => ['sometimes', 'required', 'string', 'max:255'],
            'license_type'   => ['nullable', 'string', 'max:255'],
            'vendor_id'      => ['sometimes', 'required', 'exists:vendors,id'],
            'license_number' => ['nullable', 'string', 'max:255', 'unique:license_assets,license_number,' . $id],
            'seat_count'     => ['sometimes', 'required', 'integer', 'min:1'],
            'location'       => ['nullable', 'string', 'max:255'],
            'status'         => ['sometimes', 'string'],
            'start_date'     => ['nullable', 'date'],
            'end_date'       => ['nullable', 'date'],
        ];
    }
}
