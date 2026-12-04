<?php

namespace App\Modules\Academic\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreOfficialSourceRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'document_type' => [
                'required',
                'string',
                'in:agreement,technical_annex,addendum,amendment,orientation_guide,curricular_reference',
            ],
            'issuing_entity' => ['required', 'string', 'max:200'],
            'document_number' => ['nullable', 'string', 'max:100'],
            'document_year' => ['nullable', 'integer', 'min:1900', 'max:2100'],
            'reference_url' => ['nullable', 'url', 'max:500'],
            'published_at' => ['nullable', 'date'],
            'version_label' => ['required', 'string', 'max:60'],
        ];
    }
}
