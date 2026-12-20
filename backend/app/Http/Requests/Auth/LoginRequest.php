<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'organization_slug' => ['nullable', 'string'], // omit for Super Admin login
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ];
    }
}
