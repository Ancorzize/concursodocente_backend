<?php

namespace App\Modules\Simulations\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StartSimulationRequest extends FormRequest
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
            'simulation_id' => ['required', 'integer', 'exists:simulations,id'],
        ];
    }
}
