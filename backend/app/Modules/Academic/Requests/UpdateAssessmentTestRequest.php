<?php

namespace App\Modules\Academic\Requests;

use App\Modules\Academic\Models\AssessmentTest;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAssessmentTestRequest extends FormRequest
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
        /** @var AssessmentTest|null $assessmentTest */
        $assessmentTest = $this->route('assessmentTest');
        $selectionProcessId = $this->input('selection_process_id', $assessmentTest?->selection_process_id);

        return [
            'selection_process_id' => ['sometimes', 'required', 'integer', 'exists:selection_processes,id'],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:60',
                Rule::unique('assessment_tests', 'code')
                    ->where('selection_process_id', $selectionProcessId)
                    ->ignore($assessmentTest?->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['sometimes', 'nullable', 'string'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
