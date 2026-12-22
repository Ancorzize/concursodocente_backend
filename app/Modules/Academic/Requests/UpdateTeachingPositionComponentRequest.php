<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateTeachingPositionComponentRequest extends FormRequest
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
            'official_source_id' => ['sometimes', 'nullable', 'integer', 'exists:official_sources,id'],
            'weight_percentage' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:100'],
            'minimum_passing_score' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'display_order' => ['sometimes', 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
