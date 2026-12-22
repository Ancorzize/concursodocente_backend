<?php

namespace App\Modules\Academic\Requests;

use App\Modules\Academic\Models\TeachingPosition;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTeachingPositionRequest extends FormRequest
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
        /** @var TeachingPosition|null $teachingPosition */
        $teachingPosition = $this->route('teachingPosition');
        $selectionProcessId = $this->input('selection_process_id', $teachingPosition?->selection_process_id);

        return [
            'selection_process_id' => ['sometimes', 'required', 'integer', 'exists:selection_processes,id'],
            'opec_code' => [
                'sometimes',
                'required',
                'string',
                'max:50',
                Rule::unique('teaching_positions', 'opec_code')
                    ->where('selection_process_id', $selectionProcessId)
                    ->ignore($teachingPosition?->id),
            ],
            'title' => ['sometimes', 'required', 'string', 'max:200'],
            'education_level' => ['sometimes', 'required', 'string', 'max:100'],
            'knowledge_area' => ['sometimes', 'required', 'string', 'max:150'],
            'education_requirements' => ['sometimes', 'nullable', 'string'],
            'experience_requirements' => ['sometimes', 'nullable', 'string'],
            'functions_summary' => ['sometimes', 'nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
