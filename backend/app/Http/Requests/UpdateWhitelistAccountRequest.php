<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateWhitelistAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'account_type' => 'required|string|max:255',
            'account_name' => 'required|string|max:255',
            'notes'        => 'nullable|string',
            'is_active'    => 'nullable|boolean',
        ];
    }
}
