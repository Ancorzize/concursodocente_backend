<?php

namespace App\Modules\Academic\Requests;

use App\Modules\Academic\Models\PreparationProfile;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePreparationProfileRequest extends FormRequest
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
        /** @var PreparationProfile|null $profile */
        $profile = $this->route('preparationProfile');

        return [
            'code' => [
                'sometimes',
                'required',
                'string',
                'max:60',
                Rule::unique('preparation_profiles', 'code')->ignore($profile?->id),
            ],
            'name' => ['sometimes', 'required', 'string', 'max:200'],
            'knowledge_area' => ['sometimes', 'required', 'string', 'max:150'],
            'education_level' => ['sometimes', 'required', 'string', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
