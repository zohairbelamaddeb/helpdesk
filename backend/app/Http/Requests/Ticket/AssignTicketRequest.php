<?php

namespace App\Http\Requests\Ticket;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AssignTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isCompanyAdmin();
    }

    public function rules(): array
    {
        return [
            'agent_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')
                    ->where('organization_id', $this->user()->organization_id)
                    ->where('role', 'support_agent'),
            ],
        ];
    }
}
