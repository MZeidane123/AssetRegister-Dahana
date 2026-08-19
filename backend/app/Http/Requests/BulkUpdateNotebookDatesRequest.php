<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BulkUpdateNotebookDatesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'device_type'       => ['required', 'string'],
            'activation_date'   => ['nullable', 'date'],
            'contract_end_date' => ['nullable', 'date'],
        ];
    }
}
