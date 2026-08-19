<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class GetAssetHistoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'asset_type' => 'required|string',
            'asset_id'   => 'required|integer',
        ];
    }
}
