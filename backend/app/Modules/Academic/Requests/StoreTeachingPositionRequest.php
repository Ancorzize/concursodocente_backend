<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTeachingPositionRequest extends FormRequest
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
            'selection_process_id' => ['required', 'integer', 'exists:selection_processes,id'],
            'opec_code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('teaching_positions', 'opec_code')
                    ->where('selection_process_id', $this->input('selection_process_id')),
            ],
            'title' => ['required', 'string', 'max:200'],
            'education_level' => ['required', 'string', 'max:100'],
            'knowledge_area' => ['required', 'string', 'max:150'],
            'education_requirements' => ['nullable', 'string'],
            'experience_requirements' => ['nullable', 'string'],
            'functions_summary' => ['nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
