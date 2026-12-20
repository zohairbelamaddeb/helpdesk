<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InviteUserRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isCompanyAdmin();
    }

    public function rules(): array
    {
        return [
            'email' => ['required', 'email'],
            // Each organization has its one Company Admin from signup or
            // Super Admin provisioning. Company Admins can invite support
            // agents only; this keeps the admin role unique per tenant.
            'role' => ['required', Rule::in(['support_agent'])],
            'department_id' => [
                'nullable', 'integer',
                Rule::exists('departments', 'id')->where('organization_id', $this->user()->organization_id),
            ],
        ];
    }
}
