<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSubClassificationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'category'    => 'sometimes|string',
            'name'        => 'sometimes|string|max:255',
            'description' => 'nullable|string',
        ];
    }
}
