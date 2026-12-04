<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AssignOfficialSourceScopeRequest extends FormRequest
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
            'official_source_id' => ['required', 'integer', 'exists:official_sources,id'],
            'selection_process_id' => ['required', 'integer', 'exists:selection_processes,id'],
            'teaching_position_id' => ['nullable', 'integer', 'exists:teaching_positions,id'],
            'effective_from' => ['required', 'date'],
            'effective_until' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ];
    }
}
