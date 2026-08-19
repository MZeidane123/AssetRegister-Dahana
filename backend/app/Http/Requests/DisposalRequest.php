<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class DisposalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'backup_completed'       => ['required', 'boolean'],
            'secure_wipe_completed'  => ['required', 'boolean'],
            'ga_handover_completed'  => ['required', 'boolean'],
            'disposal_date'          => ['required', 'date'],
            'disposed_by'            => ['nullable', 'string', 'max:255'],
            'notes'                  => ['nullable', 'string'],
        ];
    }
}
