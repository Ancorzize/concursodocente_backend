<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SyncProfilePositionsRequest extends FormRequest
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
            'teaching_position_ids' => ['present', 'array'],
            'teaching_position_ids.*' => ['integer', 'distinct', 'exists:teaching_positions,id'],
        ];
    }
}
