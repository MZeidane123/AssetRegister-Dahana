<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UploadDeviceTypePhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'device_type' => 'required|string|max:255',
            'photo'       => 'required|file|mimes:jpg,jpeg,png,webp,xls,xlsx|max:5120',
        ];
    }
}
