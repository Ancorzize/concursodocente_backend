<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SyncProfileTopicsRequest extends FormRequest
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
            'topic_assignments' => ['present', 'array'],
            'topic_assignments.*.topic_id' => ['required', 'integer', 'distinct', 'exists:topics,id'],
            'topic_assignments.*.display_order' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ];
    }
}
