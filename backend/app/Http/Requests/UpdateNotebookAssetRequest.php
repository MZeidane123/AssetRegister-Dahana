<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateNotebookAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('id') ?? $this->route('notebook_asset');

        return [
            'device_type'       => ['sometimes', 'required', 'string', 'max:255'],
            'brand'             => ['nullable', 'string', 'max:255'],
            'processor'         => ['nullable', 'string', 'max:255'],
            'ram'               => ['nullable', 'string', 'max:255'],
            'storage'           => ['nullable', 'string', 'max:255'],
            'ms_office_type'    => ['nullable', 'string', 'max:255'],
            'license_email'     => ['nullable', 'string', 'max:255'],
            'serial_number'     => ['nullable', 'string', 'max:255', 'unique:notebook_assets,serial_number,' . $id],
            'user_name'         => ['nullable', 'string', 'max:255'],
            'activation_date'   => ['nullable', 'date'],
            'mac_address'       => ['nullable', 'string', 'max:255'],
            'vendor_id'         => ['sometimes', 'required', 'exists:vendors,id'],
            'contract_end_date' => ['nullable', 'date'],
            'status'            => ['sometimes', 'string', 'in:Active,Inactive,In Stock'],
        ];
    }

    public function messages(): array
    {
        return [
            'serial_number.unique' => 'Serial Number tersebut sudah terdaftar pada aset notebook lain.',
            'vendor_id.required'   => 'Vendor wajib dipilih.',
            'vendor_id.exists'     => 'Vendor yang dipilih tidak valid.',
            'device_type.required' => 'Tipe perangkat wajib dipilih.',
        ];
    }
}
