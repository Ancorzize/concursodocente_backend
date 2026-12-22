<?php

namespace App\Modules\Academic\Requests;

use App\Modules\Academic\Models\SelectionProcess;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateSelectionProcessRequest extends FormRequest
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
        /** @var SelectionProcess|null $selectionProcess */
        $selectionProcess = $this->route('selectionProcess');

        return [
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:60',
                Rule::unique('selection_processes', 'code')->ignore($selectionProcess?->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'issuing_entity' => ['sometimes', 'required', 'string', 'max:200'],
            'year' => ['sometimes', 'required', 'integer', 'min:2000', 'max:2100'],
            'description' => ['sometimes', 'nullable', 'string'],
            'schedule_summary' => ['sometimes', 'nullable', 'string'],
            'status' => ['sometimes', 'required', 'string', 'max:50'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
