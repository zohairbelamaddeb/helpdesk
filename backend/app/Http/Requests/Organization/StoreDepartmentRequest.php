<?php

namespace App\Http\Requests\Organization;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;

class StoreDepartmentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->isCompanyAdmin();
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'categories' => ['nullable', 'array'],
            'categories.*' => ['string', 'in:'.implode(',', config('ai.categories'))],
        ];
    }

    protected function prepareForValidation(): void
    {
        if ($this->name) {
            $this->merge(['slug' => Str::slug($this->name)]);
        }
    }
}
