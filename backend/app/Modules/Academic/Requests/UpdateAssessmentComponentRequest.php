<?php

namespace App\Modules\Academic\Requests;

use App\Modules\Academic\Models\AssessmentComponent;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAssessmentComponentRequest extends FormRequest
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
        /** @var AssessmentComponent|null $assessmentComponent */
        $assessmentComponent = $this->route('assessmentComponent');
        $assessmentTestId = $this->input('assessment_test_id', $assessmentComponent?->assessment_test_id);

        return [
            'assessment_test_id' => ['sometimes', 'required', 'integer', 'exists:assessment_tests,id'],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:60',
                Rule::unique('assessment_components', 'code')
                    ->where('assessment_test_id', $assessmentTestId)
                    ->ignore($assessmentComponent?->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'scope_type' => ['sometimes', 'required', 'string', 'in:common,specific'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
