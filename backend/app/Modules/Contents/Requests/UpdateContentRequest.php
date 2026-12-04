<?php

namespace App\Modules\Contents\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateContentRequest extends FormRequest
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
            'topic_id' => ['sometimes', 'required', 'integer', 'exists:topics,id'],
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['sometimes', 'nullable', 'string', 'max:255'],
            'content_type' => [
                'sometimes',
                'required',
                'string',
                'in:official_reference,study_guide,summary,example',
            ],
            'scope_type' => ['sometimes', 'required', 'string', 'in:common,specific'],
            'body_markdown' => ['sometimes', 'required', 'string'],
            'official_source_id' => ['sometimes', 'nullable', 'integer', 'exists:official_sources,id'],
            'is_published' => ['sometimes', 'boolean'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'preparation_profile_ids' => ['sometimes', 'nullable', 'array'],
            'preparation_profile_ids.*' => ['integer', 'exists:preparation_profiles,id'],
        ];
    }
}
