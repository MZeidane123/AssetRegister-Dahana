<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAssetHistoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'asset_type'       => ['required', 'string', 'in:notebook,physical,server'],
            'asset_id'         => ['required', 'integer'],
            'user_id'          => ['nullable', 'exists:users,id'],
            'action'           => ['required', 'string', 'max:50'],
            'date'             => ['required', 'date'],
            'condition_before' => ['nullable', 'string', 'max:255'],
            'condition_after'  => ['nullable', 'string', 'max:255'],
            'notes'            => ['nullable', 'string'],
        ];
    }
}
