<?php

namespace App\Modules\Topics\Requests;

use Illuminate\Foundation\Http\FormRequest;

class MoveTopicRequest extends FormRequest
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
            'parent_id' => ['present', 'nullable', 'integer', 'exists:topics,id'],
            'display_order' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ];
    }
}
