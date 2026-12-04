<?php

namespace App\Modules\Questions\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreQuestionRequest extends FormRequest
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
            'competency_id' => ['required', 'integer', 'exists:competencies,id'],
            'topic_id' => ['required', 'integer', 'exists:topics,id'],
            'scope_type' => ['required', 'string', 'in:common,specific'],
            'statement' => ['required', 'string'],
            'explanation' => ['nullable', 'string'],
            'difficulty' => ['nullable', 'string', 'max:30'],
            'is_active' => ['sometimes', 'boolean'],

            'options' => ['required', 'array', 'min:2'],
            'options.*.label' => ['required', 'string', 'max:10'],
            'options.*.option_text' => ['required', 'string'],
            'options.*.is_correct' => ['required', 'boolean'],
            'options.*.display_order' => ['sometimes', 'integer', 'min:0'],

            'preparation_profiles' => ['nullable', 'array'],
            'preparation_profiles.*.preparation_profile_id' => [
                'required',
                'integer',
                'exists:preparation_profiles,id',
            ],
            'preparation_profiles.*.assessment_component_id' => [
                'nullable',
                'integer',
                'exists:assessment_components,id',
            ],

            'contexts' => ['nullable', 'array'],
            'contexts.*.selection_process_id' => [
                'required',
                'integer',
                'exists:selection_processes,id',
            ],
            'contexts.*.teaching_position_id' => [
                'nullable',
                'integer',
                'exists:teaching_positions,id',
            ],
            'contexts.*.assessment_component_id' => [
                'nullable',
                'integer',
                'exists:assessment_components,id',
            ],
            'contexts.*.is_active' => ['sometimes', 'boolean'],

            'sources' => ['nullable', 'array'],
            'sources.*.official_source_id' => [
                'required',
                'integer',
                'exists:official_sources,id',
            ],
            'sources.*.source_version_snapshot' => ['required', 'string', 'max:100'],
            'sources.*.reference_excerpt' => ['nullable', 'string'],
        ];
    }
}
