<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAssessmentComponentRequest extends FormRequest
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
            'code' => [
                'required',
                'string',
                'max:60',
                Rule::unique('assessment_components', 'code')
                    ->where('assessment_test_id', $this->input('assessment_test_id')),
            ],
            'name' => ['required', 'string', 'max:200'],
            'scope_type' => ['required', 'string', 'in:common,specific'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
