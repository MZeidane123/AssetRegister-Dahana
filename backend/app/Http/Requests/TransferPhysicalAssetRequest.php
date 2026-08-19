<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransferPhysicalAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'to_owner'      => ['required', 'string', 'max:255'],
            'transfer_date' => ['required', 'date'],
            'remarks'       => ['nullable', 'string'],
        ];
    }
}
