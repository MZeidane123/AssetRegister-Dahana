<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLicenseAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'software_name'  => ['required', 'string', 'max:255'],
            'license_type'   => ['nullable', 'string', 'max:255'],
            'vendor_id'      => ['required', 'exists:vendors,id'],
            'license_number' => ['nullable', 'string', 'max:255', 'unique:license_assets,license_number'],
            'seat_count'     => ['required', 'integer', 'min:1'],
            'location'       => ['nullable', 'string', 'max:255'],
            'status'         => ['nullable', 'string'],
            'start_date'     => ['nullable', 'date'],
            'end_date'       => ['nullable', 'date', 'after_or_equal:start_date'],
        ];
    }
}
