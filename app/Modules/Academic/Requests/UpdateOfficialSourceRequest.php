<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateOfficialSourceRequest extends FormRequest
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
            'title' => ['sometimes', 'required', 'string', 'max:255'],
            'document_type' => [
                'sometimes',
                'required',
                'string',
                'in:agreement,technical_annex,addendum,amendment,orientation_guide,curricular_reference',
            ],
            'issuing_entity' => ['sometimes', 'required', 'string', 'max:200'],
            'document_number' => ['sometimes', 'nullable', 'string', 'max:100'],
            'document_year' => ['sometimes', 'nullable', 'integer', 'min:1900', 'max:2100'],
            'reference_url' => ['sometimes', 'nullable', 'url', 'max:500'],
            'published_at' => ['sometimes', 'nullable', 'date'],
            'version_label' => ['sometimes', 'required', 'string', 'max:60'],
        ];
    }
}
