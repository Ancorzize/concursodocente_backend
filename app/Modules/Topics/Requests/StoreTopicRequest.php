<?php

namespace App\Modules\Topics\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTopicRequest extends FormRequest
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
            'parent_id' => ['nullable', 'integer', 'exists:topics,id'],
            'code' => [
                'required',
                'string',
                'max:60',
                Rule::unique('topics', 'code')
                    ->where('competency_id', $this->input('competency_id')),
            ],
            'name' => ['required', 'string', 'max:200'],
            'description' => ['nullable', 'string'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'official_source_id' => ['nullable', 'integer', 'exists:official_sources,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
