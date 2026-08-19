<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('id') ?? $this->route('user');

        return [
            'name'       => ['sometimes', 'string', 'max:255'],
            'email'      => ['sometimes', 'email', 'unique:users,email,' . $id],
            'password'   => ['nullable', 'string', 'min:6'],
            'role'       => ['nullable', 'string', 'exists:roles,name'],
            'role_ids'   => ['nullable', 'array'],
            'role_ids.*' => ['exists:roles,id'],
        ];
    }
}
