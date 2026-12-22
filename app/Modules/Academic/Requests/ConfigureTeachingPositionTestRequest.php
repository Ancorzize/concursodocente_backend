<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ConfigureTeachingPositionTestRequest extends FormRequest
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
            'assessment_test_id' => ['required', 'integer', 'exists:assessment_tests,id'],
            'official_source_id' => ['nullable', 'integer', 'exists:official_sources,id'],
            'nature' => ['required', 'string', 'in:eliminatory,classificatory'],
            'weight_percentage' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'minimum_passing_score' => ['nullable', 'numeric', 'min:0'],
            'is_required' => ['sometimes', 'boolean'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
