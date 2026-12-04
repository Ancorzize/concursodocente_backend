<?php

namespace App\Modules\Reports\Requests;

use Illuminate\Foundation\Http\FormRequest;

class AdminActivityReportRequest extends FormRequest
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
            'attempt_type' => ['nullable', 'string', 'in:practice,simulation'],
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date', 'after_or_equal:from_date'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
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
            'attempt_type.in' => 'El tipo de intento debe ser practice o simulation.',
            'from_date.date' => 'La fecha inicial debe ser válida.',
            'to_date.date' => 'La fecha final debe ser válida.',
            'to_date.after_or_equal' => 'La fecha final debe ser posterior o igual a la fecha inicial.',
            'per_page.integer' => 'El número de elementos por página debe ser un entero.',
            'per_page.min' => 'El número de elementos por página debe ser al menos 1.',
            'per_page.max' => 'El número de elementos por página no puede superar 100.',
        ];
    }
}
