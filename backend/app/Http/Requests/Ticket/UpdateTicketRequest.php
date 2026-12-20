<?php

namespace App\Http\Requests\Ticket;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('update', $this->route('ticket'));
    }

    public function rules(): array
    {
        return [
            'title' => ['sometimes', 'string', 'max:255'],
            'description' => ['sometimes', 'string', 'max:10000'],
            'category' => ['sometimes', 'nullable', 'string', Rule::in(config('ai.categories'))],
            'priority' => ['sometimes', 'string', Rule::in(config('ai.priorities'))],
            'status' => ['sometimes', 'string', Rule::in(['new', 'open', 'in_progress', 'waiting_for_customer', 'resolved', 'closed', 'escalated'])],
        ];
    }
}
