<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Roles\Models\Role;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use RuntimeException;

class InitialUsersSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $adminPassword = config('initial-users.initial_admin_password');
        $studentPassword = config('initial-users.initial_student_password');

        $missingVariables = [];

        if (! is_string($adminPassword) || trim($adminPassword) === '') {
            $missingVariables[] = 'INITIAL_ADMIN_PASSWORD';
        }

        if (! is_string($studentPassword) || trim($studentPassword) === '') {
            $missingVariables[] = 'INITIAL_STUDENT_PASSWORD';
        }

        if ($missingVariables !== []) {
            throw new RuntimeException(
                'Faltan variables de entorno obligatorias para ejecutar InitialUsersSeeder: '
                .implode(', ', $missingVariables).'.'
            );
        }

        $adminRole = Role::query()->where('code', 'ADMIN')->first();
        $studentRole = Role::query()->where('code', 'STUDENT')->first();

        $missingRoles = [];

        if ($adminRole === null) {
            $missingRoles[] = 'ADMIN';
        }

        if ($studentRole === null) {
            $missingRoles[] = 'STUDENT';
        }

        if ($missingRoles !== []) {
            throw new RuntimeException(
                'No existen los roles requeridos en la tabla roles: '
                .implode(', ', $missingRoles)
                .'. Ejecute RoleSeeder antes de InitialUsersSeeder.'
            );
        }

        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@concurso-docente.test'],
            [
                'name' => 'Administrador',
                'password' => Hash::make($adminPassword),
                'is_active' => true,
            ],
        );

        $admin->roles()->syncWithoutDetaching([$adminRole->id]);

        $student = User::query()->updateOrCreate(
            ['email' => 'estudiante@concurso-docente.test'],
            [
                'name' => 'Estudiante de Prueba',
                'password' => Hash::make($studentPassword),
                'is_active' => true,
            ],
        );

        $student->roles()->syncWithoutDetaching([$studentRole->id]);
    }
}
