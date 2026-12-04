<?php

namespace App\Modules\Simulations\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSimulationRequest extends FormRequest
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
            'preparation_profile_id' => ['required', 'integer', 'exists:preparation_profiles,id'],
            'teaching_position_id' => ['nullable', 'integer', 'exists:teaching_positions,id'],
            'assessment_test_id' => ['nullable', 'integer', 'exists:assessment_tests,id'],
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'time_limit_minutes' => ['nullable', 'integer', 'min:1'],
            'total_questions' => ['required', 'integer', 'min:1'],
            'rules_config' => ['required', 'array'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
