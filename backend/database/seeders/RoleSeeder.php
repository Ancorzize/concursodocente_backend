<?php

namespace Database\Seeders;

use App\Modules\Roles\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $roles = [
            [
                'code' => 'ADMIN',
                'name' => 'Administrador',
                'description' => 'Acceso a las funciones administrativas del sistema.',
            ],
            [
                'code' => 'STUDENT',
                'name' => 'Estudiante',
                'description' => 'Acceso a las funciones de preparación académica y simulacros.',
            ],
        ];

        foreach ($roles as $role) {
            Role::query()->updateOrCreate(
                ['code' => $role['code']],
                [
                    'name' => $role['name'],
                    'description' => $role['description'],
                ],
            );
        }
    }
}
