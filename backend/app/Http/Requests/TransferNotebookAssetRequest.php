<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TransferNotebookAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'to_user_name'  => ['required', 'string', 'max:255'],
            'transfer_date' => ['required', 'date'],
            'remarks'       => ['nullable', 'string'],
            'department'    => ['nullable', 'string'],
            'job_position'  => ['nullable', 'string'],
        ];
    }
}
