<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConfigureTeachingPositionComponentRequest extends FormRequest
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
            'assessment_component_id' => ['required', 'integer', 'exists:assessment_components,id'],
            'official_source_id' => ['nullable', 'integer', 'exists:official_sources,id'],
            'weight_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'minimum_passing_score' => ['nullable', 'numeric', 'min:0'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
