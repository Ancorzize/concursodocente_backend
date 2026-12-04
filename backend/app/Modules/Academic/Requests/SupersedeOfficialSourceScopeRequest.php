<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SupersedeOfficialSourceScopeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'new_official_source_id' => ['required', 'integer', 'exists:official_sources,id'],
            'effective_from' => ['required', 'date'],
            'effective_until' => ['nullable', 'date'],
            'previous_effective_until' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
            'previous_notes' => ['nullable', 'string'],
        ];
    }
}
