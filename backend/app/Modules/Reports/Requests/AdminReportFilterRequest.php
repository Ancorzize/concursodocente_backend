<?php

namespace App\Modules\Reports\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AdminReportFilterRequest extends FormRequest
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
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'preparation_profile_id' => ['nullable', 'integer', 'exists:preparation_profiles,id'],
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date', 'after_or_equal:from_date'],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'preparation_profile_id.integer' => 'El identificador de perfil debe ser un número entero.',
            'preparation_profile_id.exists' => 'El perfil de preparación seleccionado no existe.',
            'from_date.date' => 'La fecha inicial debe ser válida.',
            'to_date.date' => 'La fecha final debe ser válida.',
            'to_date.after_or_equal' => 'La fecha final debe ser posterior o igual a la fecha inicial.',
        ];
    }
}
