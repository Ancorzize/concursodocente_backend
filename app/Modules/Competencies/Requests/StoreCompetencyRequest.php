<?php

namespace App\Modules\Competencies\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreCompetencyRequest extends FormRequest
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
            'code' => ['required', 'string', 'max:60', 'unique:competencies,code'],
            'name' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'scope_type' => ['required', 'string', 'in:common,pedagogical_shared,disciplinary_specific'],
            'official_source_id' => ['nullable', 'integer', 'exists:official_sources,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
