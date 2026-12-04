<?php

namespace App\Modules\Competencies\Requests;

use App\Modules\Competencies\Models\Competency;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCompetencyRequest extends FormRequest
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
        /** @var Competency|null $competency */
        $competency = $this->route('competency');

        return [
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:60',
                Rule::unique('competencies', 'code')->ignore($competency?->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['sometimes', 'nullable', 'string'],
            'scope_type' => ['sometimes', 'required', 'string', 'in:common,pedagogical_shared,disciplinary_specific'],
            'official_source_id' => ['sometimes', 'nullable', 'integer', 'exists:official_sources,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
