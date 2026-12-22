<?php

namespace App\Modules\Contents\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreContentRequest extends FormRequest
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
            'topic_id' => ['required', 'integer', 'exists:topics,id'],
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255'],
            'content_type' => [
                'required',
                'string',
                'in:official_reference,study_guide,summary,example',
            ],
            'scope_type' => ['required', 'string', 'in:common,specific'],
            'body_markdown' => ['required', 'string'],
            'official_source_id' => ['nullable', 'integer', 'exists:official_sources,id'],
            'is_published' => ['sometimes', 'boolean'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'preparation_profile_ids' => ['nullable', 'array'],
            'preparation_profile_ids.*' => ['integer', 'exists:preparation_profiles,id'],
        ];
    }
}
