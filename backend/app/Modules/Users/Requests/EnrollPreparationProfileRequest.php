<?php

namespace App\Modules\Users\Requests;

use Illuminate\Foundation\Http\FormRequest;

class EnrollPreparationProfileRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Prepare inputs before validation.
     */
    protected function prepareForValidation(): void
    {
        if (! $this->has('preparation_profile_id') && $this->has('profile_id')) {
            $this->merge([
                'preparation_profile_id' => $this->input('profile_id'),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'preparation_profile_id' => [
                'required',
                'integer',
                'exists:preparation_profiles,id',
            ],
            'set_as_active' => [
                'sometimes',
                'boolean',
            ],
        ];
    }
}
