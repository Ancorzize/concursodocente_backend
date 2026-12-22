<?php

namespace App\Modules\Topics\Requests;

use App\Modules\Topics\Models\Topic;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTopicRequest extends FormRequest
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
        /** @var Topic|null $topic */
        $topic = $this->route('topic');
        $competencyId = $this->input('competency_id', $topic?->competency_id);

        return [
            'competency_id' => ['sometimes', 'required', 'integer', 'exists:competencies,id'],
            'parent_id' => ['sometimes', 'nullable', 'integer', 'exists:topics,id'],
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:60',
                Rule::unique('topics', 'code')
                    ->where('competency_id', $competencyId)
                    ->ignore($topic?->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'description' => ['sometimes', 'nullable', 'string'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'official_source_id' => ['sometimes', 'nullable', 'integer', 'exists:official_sources,id'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
