<?php

namespace Database\Seeders;

use App\Models\User;
use App\Modules\Academic\Models\AssessmentComponent;
use App\Modules\Academic\Models\AssessmentTest;
use App\Modules\Academic\Models\OfficialSource;
use App\Modules\Academic\Models\PreparationProfile;
use App\Modules\Academic\Models\SelectionProcess;
use App\Modules\Competencies\Models\Competency;
use App\Modules\Questions\Models\Question;
use App\Modules\Questions\Models\QuestionContext;
use App\Modules\Questions\Models\QuestionOption;
use App\Modules\Questions\Models\QuestionPreparationProfile;
use App\Modules\Simulations\Models\Simulation;
use App\Modules\Topics\Models\Topic;
use App\Modules\Users\Models\UserPreparationProfile;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class Cnsc2026TechSimulationSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        DB::transaction(function (): void {
            $this->command?->info('Iniciando Seeder del Banco de Preguntas y Simulacro CNSC 2026...');

            // 1. Proceso de Selección (Convocatoria 2927 de 2026 - Cauca)
            $selectionProcess = SelectionProcess::query()->firstOrCreate(
                ['code' => '2927-2026'],
                [
                    'name' => 'Proceso de Selección No. 2927 de 2026 - Docentes y Directivos Docentes - Cauca',
                    'issuing_entity' => 'Secretaría de Educación Departamental del Cauca / CNSC',
                    'year' => 2026,
                    'description' => 'Concurso de méritos para proveer vacantes definitivas de docentes de aula y directivos docentes en establecimientos oficiales del Departamento del Cauca (Acuerdo No. 281 de 2026 de la CNSC).',
                    'schedule_summary' => 'Convocatoria y divulgación 2026. Pruebas de competencias funcionales y comportamentales.',
                    'status' => 'published',
                    'is_active' => true,
                ]
            );

            // 2. Fuentes Oficiales de Referencia
            $srcManualFunciones = OfficialSource::query()->firstOrCreate(
                ['title' => 'Resolución 003842 de 2022 - Manual de Funciones Docentes y Directivos Docentes'],
                [
                    'document_type' => 'agreement',
                    'issuing_entity' => 'Ministerio de Educación Nacional (MEN)',
                    'document_number' => '003842',
                    'document_year' => 2022,
                    'reference_url' => 'https://www.mineducacion.gov.co/1780/articles-410017_recurso_1.pdf',
                    'published_at' => '2022-03-18',
                    'version_label' => 'v1.0',
                ]
            );

            $srcOrientacionesTI = OfficialSource::query()->firstOrCreate(
                ['title' => 'Orientaciones Curriculares para el Área de Tecnología e Informática en Educación Básica y Media'],
                [
                    'document_type' => 'curricular_reference',
                    'issuing_entity' => 'Ministerio de Educación Nacional (MEN)',
                    'document_number' => 'MEN-TI-2022',
                    'document_year' => 2022,
                    'reference_url' => 'https://www.colombiaaprende.edu.co/recurso-coleccion/orientaciones-curriculares-tecnologia-e-informatica',
                    'published_at' => '2022-06-15',
                    'version_label' => 'v1.0',
                ]
            );

            $srcAcuerdo281 = OfficialSource::query()->firstOrCreate(
                ['title' => 'Acuerdo No. 281 de 2026 - Convocatoria Docente Departamento del Cauca'],
                [
                    'document_type' => 'agreement',
                    'issuing_entity' => 'Comisión Nacional del Servicio Civil (CNSC)',
                    'document_number' => '281',
                    'document_year' => 2026,
                    'reference_url' => 'https://www.cnsc.gov.co/convocatorias/docentes-y-directivos-docentes-2026',
                    'published_at' => '2026-01-20',
                    'version_label' => 'v1.0',
                ]
            );

            $srcLey115 = OfficialSource::query()->firstOrCreate(
                ['title' => 'Ley 115 de 1994 - Ley General de Educación'],
                [
                    'document_type' => 'agreement',
                    'issuing_entity' => 'Congreso de la República de Colombia',
                    'document_number' => '115',
                    'document_year' => 1994,
                    'reference_url' => 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=292',
                    'published_at' => '1994-02-08',
                    'version_label' => 'v1.0',
                ]
            );

            $srcDecreto1290 = OfficialSource::query()->firstOrCreate(
                ['title' => 'Decreto 1290 de 2009 - Evaluación del Aprendizaje y Promoción Escolar'],
                [
                    'document_type' => 'agreement',
                    'issuing_entity' => 'Ministerio de Educación Nacional (MEN)',
                    'document_number' => '1290',
                    'document_year' => 2009,
                    'reference_url' => 'https://www.mineducacion.gov.co/1621/articles-187765_archivo_pdf_decreto_1290.pdf',
                    'published_at' => '2009-04-16',
                    'version_label' => 'v1.0',
                ]
            );

            $srcLey1581 = OfficialSource::query()->firstOrCreate(
                ['title' => 'Ley Estatutaria 1581 de 2012 - Régimen General de Protección de Datos Personales'],
                [
                    'document_type' => 'agreement',
                    'issuing_entity' => 'Congreso de la República de Colombia',
                    'document_number' => '1581',
                    'document_year' => 2012,
                    'reference_url' => 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=49981',
                    'published_at' => '2012-10-17',
                    'version_label' => 'v1.0',
                ]
            );

            // 3. Empleo Docente (OPEC)
            // Mientras no exista un número OPEC oficial confirmado, se establece teaching_position_id como null.
            // Se elimina cualquier asociación automática por coincidencia parcial de texto para no asumir vacantes o empleos no confirmados.
            $teachingPositionId = null;

            // 4. Perfil de Preparación
            $preparationProfile = PreparationProfile::query()->firstOrCreate(
                ['code' => 'PROF-TEC-INF-2026'],
                [
                    'name' => 'Docente de Aula – Tecnología e Informática',
                    'knowledge_area' => 'Tecnología e Informática',
                    'education_level' => 'Licenciatura / Profesional Universitario (Ingeniería de Sistemas)',
                    'description' => 'Perfil de preparación integral para aspirantes al cargo de Docente de Aula en Tecnología e Informática del concurso docente CNSC. Comprende lectura crítica, razonamiento cuantitativo, competencias pedagógicas y disciplinares avanzadas.',
                    'is_active' => true,
                ]
            );

            // 5. Pruebas y Componentes Evaluativos
            $assessmentTest = AssessmentTest::query()->firstOrCreate(
                [
                    'selection_process_id' => $selectionProcess->id,
                    'code' => 'TEST-FUNC-COMP-2026',
                ],
                [
                    'name' => 'Prueba de Competencias Funcionales y Comportamentales',
                    'description' => 'Prueba escrita eliminatoria y clasificatoria conforme a la estructura de la convocatoria CNSC 2026.',
                    'display_order' => 1,
                    'is_active' => true,
                ]
            );

            // Componentes de Evaluación
            $componentLectura = AssessmentComponent::query()->firstOrCreate(
                [
                    'assessment_test_id' => $assessmentTest->id,
                    'code' => 'COMP-LEC-CRIT',
                ],
                [
                    'selection_process_id' => $selectionProcess->id,
                    'name' => 'Lectura Crítica',
                    'scope_type' => 'common',
                    'display_order' => 1,
                    'is_active' => true,
                ]
            );

            $componentRazonamiento = AssessmentComponent::query()->firstOrCreate(
                [
                    'assessment_test_id' => $assessmentTest->id,
                    'code' => 'COMP-RAZ-CUANT',
                ],
                [
                    'selection_process_id' => $selectionProcess->id,
                    'name' => 'Razonamiento Cuantitativo',
                    'scope_type' => 'common',
                    'display_order' => 2,
                    'is_active' => true,
                ]
            );

            $componentBlandas = AssessmentComponent::query()->firstOrCreate(
                [
                    'assessment_test_id' => $assessmentTest->id,
                    'code' => 'COMP-BLAND-SIT',
                ],
                [
                    'selection_process_id' => $selectionProcess->id,
                    'name' => 'Competencias Blandas y Situacionales',
                    'scope_type' => 'common',
                    'display_order' => 3,
                    'is_active' => true,
                ]
            );

            $componentDisciplinar = AssessmentComponent::query()->firstOrCreate(
                [
                    'assessment_test_id' => $assessmentTest->id,
                    'code' => 'COMP-DISC-PED',
                ],
                [
                    'selection_process_id' => $selectionProcess->id,
                    'name' => 'Conocimientos Disciplinares y Competencias Pedagógicas',
                    'scope_type' => 'specific',
                    'display_order' => 4,
                    'is_active' => true,
                ]
            );

            // Sincronizar componentes con el perfil de preparación
            $componentIds = [
                $componentLectura->id,
                $componentRazonamiento->id,
                $componentBlandas->id,
                $componentDisciplinar->id,
            ];

            foreach ($componentIds as $cId) {
                DB::table('profile_components')->updateOrInsert([
                    'preparation_profile_id' => $preparationProfile->id,
                    'assessment_component_id' => $cId,
                ]);
            }

            // 6. Competencias Específicas del Banco
            $competenciesConfig = [
                'COMP-LEC-CRIT' => [
                    'name' => 'Lectura Crítica en Contextos Educativos y Normativos',
                    'scope_type' => 'common',
                    'source_id' => $srcLey115->id,
                    'description' => 'Capacidad de interpretar, inferir, evaluar tesis y contrastar argumentos en textos normativos, filosóficos y educativos.',
                ],
                'COMP-RAZ-CUANT' => [
                    'name' => 'Razonamiento Cuantitativo y Modelado en Contextos Escolares',
                    'scope_type' => 'common',
                    'source_id' => $srcDecreto1290->id,
                    'description' => 'Habilidad para analizar estadísticas de rendimiento, tasas de evaluación, optimización de recursos y complejidad lógica.',
                ],
                'COMP-COMP-DOC' => [
                    'name' => 'Competencias Comportamentales y Situaciones Profesionales Docentes',
                    'scope_type' => 'common',
                    'source_id' => $srcManualFunciones->id,
                    'description' => 'Resolución de conflictos, liderazgo pedagógico, mediación, comunicación asertiva, compromiso social y orientación al logro.',
                ],
                'COMP-TEC-NAT' => [
                    'name' => 'Naturaleza y Evolución de la Tecnología y la Informática',
                    'scope_type' => 'disciplinary_specific',
                    'source_id' => $srcOrientacionesTI->id,
                    'description' => 'Fundamentos conceptuales, arquitectura de computadores, representación numérica y pensamiento computacional histórico.',
                ],
                'COMP-TEC-USO' => [
                    'name' => 'Uso y Apropiación Crítica de la Tecnología y la Informática',
                    'scope_type' => 'disciplinary_specific',
                    'source_id' => $srcOrientacionesTI->id,
                    'description' => 'Redes de datos, sistemas operativos, ciberseguridad, criptografía, memoria virtual y herramientas digitales formativas.',
                ],
                'COMP-TEC-SOL' => [
                    'name' => 'Solución de Problemas con Tecnología, Algoritmia y Computación',
                    'scope_type' => 'disciplinary_specific',
                    'source_id' => $srcOrientacionesTI->id,
                    'description' => 'Algoritmos, recursividad, complejidad computacional, modelado relacional de bases de datos y principios de diseño SOLID.',
                ],
                'COMP-TEC-SOC' => [
                    'name' => 'Tecnología, Informática y Sociedad: Ética y Ciudadanía Digital',
                    'scope_type' => 'disciplinary_specific',
                    'source_id' => $srcLey1581->id,
                    'description' => 'Protección de datos personales de menores, ética de la inteligencia artificial, sesgos algorítmicos y sostenibilidad RAEE.',
                ],
                'COMP-PED-DID' => [
                    'name' => 'Competencias Pedagógicas, Didáctica del Área y Evaluación Formativa',
                    'scope_type' => 'pedagogical_shared',
                    'source_id' => $srcManualFunciones->id,
                    'description' => 'Planeación curricular, SIEE formativo, Aprendizaje Basado en Proyectos (ABP), Diseño Universal para el Aprendizaje (DUA) y nivelación.',
                ],
            ];

            $competenciesMap = [];
            foreach ($competenciesConfig as $code => $data) {
                $comp = Competency::query()->firstOrCreate(
                    ['code' => $code],
                    [
                        'name' => $data['name'],
                        'description' => $data['description'],
                        'scope_type' => $data['scope_type'],
                        'official_source_id' => $data['source_id'],
                        'is_active' => true,
                    ]
                );
                $competenciesMap[$code] = $comp;

                DB::table('profile_competencies')->updateOrInsert([
                    'preparation_profile_id' => $preparationProfile->id,
                    'competency_id' => $comp->id,
                ]);
            }

            // 7. Temas Vinculados a cada Competencia
            $topicsConfig = [
                ['comp' => 'COMP-LEC-CRIT', 'code' => 'TOP-LC-01', 'name' => 'Interpretación y Evaluación de Textos Pedagógicos y Argumentativos'],
                ['comp' => 'COMP-LEC-CRIT', 'code' => 'TOP-LC-02', 'name' => 'Inferencia Pragmática y Crítica de Políticas Educativas'],
                ['comp' => 'COMP-RAZ-CUANT', 'code' => 'TOP-RC-01', 'name' => 'Análisis Estadístico e Indicadores de Evaluación Escolar'],
                ['comp' => 'COMP-RAZ-CUANT', 'code' => 'TOP-RC-02', 'name' => 'Modelado Matemático, Recursos y Complejidad Temporal'],
                ['comp' => 'COMP-COMP-DOC', 'code' => 'TOP-CC-01', 'name' => 'Liderazgo, Trabajo en Equipo y Comunicación Asertiva'],
                ['comp' => 'COMP-COMP-DOC', 'code' => 'TOP-CC-02', 'name' => 'Mediación de Conflictos, Ética y Compromiso Institucional'],
                ['comp' => 'COMP-TEC-NAT', 'code' => 'TOP-TN-01', 'name' => 'Arquitectura de Computadores y Representación de Datos'],
                ['comp' => 'COMP-TEC-NAT', 'code' => 'TOP-TN-02', 'name' => 'Sistemas Sociotécnicos y Evolución Conceptual de la Tecnología'],
                ['comp' => 'COMP-TEC-USO', 'code' => 'TOP-TU-01', 'name' => 'Redes de Datos, Subredes y Topologías Escolares'],
                ['comp' => 'COMP-TEC-USO', 'code' => 'TOP-TU-02', 'name' => 'Ciberseguridad, Criptografía y Gestión de Sistemas Operativos'],
                ['comp' => 'COMP-TEC-SOL', 'code' => 'TOP-TS-01', 'name' => 'Algoritmos, Estructuras de Datos y Complejidad Asintótica'],
                ['comp' => 'COMP-TEC-SOL', 'code' => 'TOP-TS-02', 'name' => 'Bases de Datos Relacionales y Principios de Diseño SOLID'],
                ['comp' => 'COMP-TEC-SOC', 'code' => 'TOP-TSOC-01', 'name' => 'Protección de Datos Personales y Habeas Data de Menores'],
                ['comp' => 'COMP-TEC-SOC', 'code' => 'TOP-TSOC-02', 'name' => 'Ética de la Inteligencia Artificial y Sostenibilidad Tecnológica'],
                ['comp' => 'COMP-PED-DID', 'code' => 'TOP-PD-01', 'name' => 'Evaluación Formativa, SIEE y Actividades de Nivelación'],
                ['comp' => 'COMP-PED-DID', 'code' => 'TOP-PD-02', 'name' => 'Didáctica Específica de la Tecnología, ABP e Inclusión (DUA/PIAR)'],
            ];

            $topicsMap = [];
            foreach ($topicsConfig as $tData) {
                $comp = $competenciesMap[$tData['comp']];
                $topic = Topic::query()->firstOrCreate(
                    [
                        'competency_id' => $comp->id,
                        'code' => $tData['code'],
                    ],
                    [
                        'parent_id' => null,
                        'depth' => 1,
                        'name' => $tData['name'],
                        'description' => "Tema curricular avanzado para la preparación docente en {$tData['name']}.",
                        'display_order' => 1,
                        'official_source_id' => $comp->official_source_id,
                        'is_active' => true,
                    ]
                );
                $topicsMap[$tData['code']] = $topic;

                DB::table('profile_topics')->updateOrInsert([
                    'preparation_profile_id' => $preparationProfile->id,
                    'topic_id' => $topic->id,
                ], [
                    'display_order' => 1,
                ]);
            }

            // 8. Construcción del Banco de 40 Preguntas de Alta Dificultad
            $questionsData = $this->getHighDifficultyQuestionsData();

            $createdCount = 0;
            $componentComponentMap = [
                'COMP-LEC-CRIT' => $componentLectura->id,
                'COMP-RAZ-CUANT' => $componentRazonamiento->id,
                'COMP-COMP-DOC' => $componentBlandas->id,
                'COMP-TEC-NAT' => $componentDisciplinar->id,
                'COMP-TEC-USO' => $componentDisciplinar->id,
                'COMP-TEC-SOL' => $componentDisciplinar->id,
                'COMP-TEC-SOC' => $componentDisciplinar->id,
                'COMP-PED-DID' => $componentDisciplinar->id,
            ];

            $sourceMap = [
                'manual' => $srcManualFunciones,
                'orientaciones' => $srcOrientacionesTI,
                'acuerdo' => $srcAcuerdo281,
                'ley115' => $srcLey115,
                'decreto1290' => $srcDecreto1290,
                'ley1581' => $srcLey1581,
            ];

            foreach ($questionsData as $index => $qItem) {
                $comp = $competenciesMap[$qItem['competency_code']];
                $topic = $topicsMap[$qItem['topic_code']];
                $assessmentComponentId = $componentComponentMap[$qItem['competency_code']];
                $officialSource = $sourceMap[$qItem['source_key']];

                // Identificador unívoco para idempotencia
                $codeRef = sprintf('CNSC-2026-TI-Q%02d', $index + 1);

                $question = Question::query()->updateOrCreate(
                    [
                        'competency_id' => $comp->id,
                        'topic_id' => $topic->id,
                        'statement' => $qItem['statement'],
                    ],
                    [
                        'scope_type' => $qItem['scope_type'],
                        'explanation' => $qItem['explanation'],
                        'difficulty' => 'high',
                        'version' => 1,
                        'is_active' => true,
                    ]
                );

                // Opciones de respuesta
                foreach ($qItem['options'] as $opt) {
                    QuestionOption::query()->updateOrCreate(
                        [
                            'question_id' => $question->id,
                            'label' => $opt['label'],
                        ],
                        [
                            'option_text' => $opt['text'],
                            'is_correct' => $opt['is_correct'],
                            'display_order' => $opt['order'],
                            'is_active' => true,
                        ]
                    );
                }

                // Relación con Perfil de Preparación
                QuestionPreparationProfile::query()->updateOrCreate(
                    [
                        'question_id' => $question->id,
                        'preparation_profile_id' => $preparationProfile->id,
                    ],
                    [
                        'assessment_component_id' => $assessmentComponentId,
                    ]
                );

                // Relación de Contexto Formal
                QuestionContext::query()->updateOrCreate(
                    [
                        'question_id' => $question->id,
                        'selection_process_id' => $selectionProcess->id,
                        'teaching_position_id' => null,
                        'assessment_component_id' => $assessmentComponentId,
                    ],
                    [
                        'is_active' => true,
                    ]
                );

                // Fuente de la pregunta (tabla asociativa con llave primaria compuesta, sin columna 'id')
                DB::table('question_sources')->updateOrInsert(
                    [
                        'question_id' => $question->id,
                        'official_source_id' => $officialSource->id,
                    ],
                    [
                        'source_version_snapshot' => $officialSource->version_label,
                        'reference_excerpt' => $qItem['source_reference'],
                        'updated_at' => now(),
                    ]
                );

                $createdCount++;
            }

            // 9. Creación del Simulacro Formal
            $simulation = Simulation::query()->updateOrCreate(
                [
                    'selection_process_id' => $selectionProcess->id,
                    'preparation_profile_id' => $preparationProfile->id,
                    'title' => 'Simulacro Diagnóstico CNSC 2026 – Tecnología e Informática – Cauca',
                ],
                [
                    'teaching_position_id' => null,
                    'assessment_test_id' => $assessmentTest->id,
                    'description' => 'Simulacro diagnóstico de alta exigencia académica diseñado para la preparación del Concurso Docente CNSC 2026 (Proceso de Selección 2927, Acuerdo No. 281 de la Secretaría de Educación Departamental del Cauca). Evalúa lectura crítica, razonamiento cuantitativo, competencias comportamentales y conocimientos específicos en Tecnología e Informática conforme al Manual de Funciones (Res. 003842/2022) y Orientaciones Curriculares MEN.',
                    'time_limit_minutes' => 140, // 3.5 minutos promedio por ítem para análisis de alta complejidad
                    'total_questions' => 40,
                    'rules_config' => [
                        'minimum_passing_score' => 60.0,
                        'passing_score' => 60.0,
                        'evaluation_mode' => 'simulation_full',
                        'randomize_questions' => true,
                        'randomize_options' => true,
                        'distribution' => [
                            'lectura_critica' => 8,
                            'razonamiento_cuantitativo' => 8,
                            'competencias_blandas' => 8,
                            'conocimientos_disciplinares_pedagogicos' => 16,
                        ],
                        'note' => 'Configuración diagnóstica de entrenamiento pedagógico interno, no atribuible oficialmente a la CNSC.',
                    ],
                    'is_active' => true,
                ]
            );

            // 10. Vincular estudiante de prueba si existe
            $studentUser = User::query()->where('email', 'estudiante@concurso-docente.test')->first();
            if ($studentUser !== null) {
                // Verificar si el estudiante ya cuenta con un perfil activo configurado
                $hasActiveContext = UserPreparationProfile::query()
                    ->where('user_id', $studentUser->id)
                    ->where('is_active_context', true)
                    ->exists();

                $existingEnrollment = UserPreparationProfile::query()
                    ->where('user_id', $studentUser->id)
                    ->where('preparation_profile_id', $preparationProfile->id)
                    ->first();

                if ($existingEnrollment === null) {
                    // Si no está vinculado a este perfil, se vincula como disponible
                    // Solo se activa como contexto principal si el usuario NO tiene ningún otro perfil activo previamente
                    UserPreparationProfile::query()->create([
                        'user_id' => $studentUser->id,
                        'preparation_profile_id' => $preparationProfile->id,
                        'is_active_context' => ! $hasActiveContext,
                        'status' => 'active',
                    ]);
                }
                // Si el estudiante ya tiene este perfil vinculado, no se modifican ni se sobrescriben sus estados existentes
            }

            $this->command?->info("Seeder completado con éxito: {$createdCount} preguntas creadas/actualizadas y simulacro id={$simulation->id} configurado.");
        });
    }

    /**
     * Retorna el conjunto exhaustivo de las 40 preguntas de alta dificultad.
     *
     * Distribución de claves correctas (exactamente 10 por posición):
     * A: 10 | B: 10 | C: 10 | D: 10 | Total: 40
     *
     * @return array<int, array<string, mixed>>
     */
    private function getHighDifficultyQuestionsData(): array
    {
        return [
            // =========================================================================
            // BLOQUE 1: LECTURA CRÍTICA (8 PREGUNTAS)
            // =========================================================================

            // Q01 - Correcta: B
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-01',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Marco Teórico: De la alfabetización instrumental a la crítica sociotécnica.',
                'statement' => "Considere el siguiente fragmento sobre las políticas de transformación digital escolar:\n\n«La recurrente insistencia en dotar a las instituciones educativas rurales con dispositivos digitales y conectividad satelital suele presentarse como el fin último de la equidad pedagógica. No obstante, cuando la mediación escolar se restringe al adiestramiento en interfaces cerradas y a la reproducción de tutoriales mecánicos, la escuela no emancipa: simplemente transfiere la brecha desde la infraestructura física hacia la asimetría cognoscitiva. El estudiante pasa de estar excluido de la red a convertirse en un usuario precarizado que alimenta modelos comerciales sin comprender la gramática que los gobierna. La verdadera inclusión radica en descifrar el artefacto, desnaturalizar su neutralidad y habilitar la creación de respuestas situadas a las urgencias de la comunidad.»\n\nA partir del texto, ¿cuál es la inferencia central sobre la relación entre dotación tecnológica y equidad educativa?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Postula que la dotación de conectividad rural carece de valor educativo si los estudiantes no aprenden primero lenguajes de bajo nivel.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Sostiene que el suministro tecnológico es insuficiente si no se transforma la pedagogía hacia la comprensión crítica de sus lógicas.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Concluye que las brechas digitales territoriales se superan priorizando el entrenamiento operativo sobre la deliberación conceptual.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Afirma que la resistencia docente a las plataformas digitales constituye la causa determinante de la exclusión social campesina.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: El autor argumenta explícitamente que dotar de infraestructura sin transformar las prácticas formativas no emancipa, sino que convierte al educando en un usuario pasivo. Por tanto, la equidad solo se concreta cuando la pedagogía transita de la simple operación técnica a la comprensión profunda y desnaturalización de los artefactos tecnológicos.\n\nAnálisis de Distractores:\n- A es incorrecta porque el texto no exige el aprendizaje de lenguajes de bajo nivel como prerrequisito de la conectividad, sino una comprensión crítica de la tecnología.\n- C es incorrecta porque afirma exactamente lo opuesto al texto: priorizar lo operativo sobre lo conceptual perpetúa la precarización cognoscitiva.\n- D es incorrecta porque el texto cuestiona el modelo tecnocrático de dotación comercial, no culpa a la resistencia docente de la exclusión rural.",
            ],

            // Q02 - Correcta: D
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-01',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Componente: Tecnología y Sociedad.',
                'statement' => "Lea con atención el siguiente análisis pedagógico:\n\n«Frente a la irrupción de modelos de lenguaje basados en inteligencia artificial capaces de redactar ensayos y resolver problemas algorítmicos en segundos, la evaluación tradicional basada en el producto final ha quedado obsoleta. Si el estudiante puede delegar la redacción a una máquina, el docente que insiste en calificar la prosa terminada está evaluando al algoritmo, no al sujeto. El desafío evaluativo se desplaza hacia el proceso: interrogar los sesgos de la máquina, verificar la consistencia lógica de las fuentes, justificar las decisiones de diseño y formular preguntas que la máquina no pueda anticipar sin contexto humano. El valor formativo ya no reside en retener respuestas, sino en la capacidad ética y epistemológica de cuestionar las respuestas ofrecidas.»\n\n¿Cuál de las siguientes premisas implícitas es indispensable para sostener la validez del argumento presentado?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Asume que el uso de herramientas inteligentes anula por completo la necesidad de evaluar conocimientos conceptuales de base.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Supone que los sistemas automatizados reproducen fielmente los sesgos cognitivos de los docentes en contextos desfavorables.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Considera que la originalidad textual ha dejado de ser un criterio válido para certificar competencias comunicativas escolares.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Presupone que la habilidad de interrogar críticamente un problema es superior a la retención de datos en la era algorítmica.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: El argumento del texto descansa sobre el supuesto no dicho de que las habilidades de orden superior (interrogar sesgos, verificar consistencia, problematizar críticamente) poseen un valor formativo cualitativamente más elevado que la acumulación y retención de información factual generada mecánicamente por los algoritmos.\n\nAnálisis de Distractores:\n- A es incorrecta porque el texto no plantea que los conceptos de base deban desaparecer, sino que su memorización descontextualizada ya no es suficiente como indicador de aprendizaje.\n- B es incorrecta porque los sesgos a los que alude el texto provienen del entrenamiento algorítmico, no de una réplica directa de los docentes.\n- C es incorrecta porque el texto cuestiona la evaluación exclusiva del texto final sin proceso, pero no descarta la necesidad de autenticidad en la expresión comunicativa.",
            ],

            // Q03 - Correcta: A
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-02',
                'scope_type' => 'common',
                'source_key' => 'ley115',
                'source_reference' => 'Ley 115 de 1994, Fines de la educación y acceso al conocimiento científico y técnico.',
                'statement' => "Considere el siguiente fragmento sobre neutralidad de la red y derecho a la educación:\n\n«En numerosos municipios periféricos colombianos, el único acceso a internet disponible para la comunidad escolar opera bajo esquemas de tasa cero (zero-rating), en los cuales los operadores móviles permiten la navegación gratuita en redes sociales comerciales, pero tarifican el tráfico hacia sitios web abiertos, repositorios universitarios y bibliotecas digitales públicas. Mientras los defensores del mercado celebran esta práctica como inclusión digital inmediata, desde la perspectiva de la justicia curricular asistimos a una paradoja perversa: se subsidia la exposición del estudiante a la economía de la atención y a los algoritmos de polarización comercial, al tiempo que se erige un peaje económico para acceder al patrimonio científico universal. La gratuidad selectiva termina privatizando el horizonte cognitivo de las poblaciones más vulnerables.»\n\n¿En cuál de los siguientes enunciados se sintetiza la contradicción ética y pedagógica denunciada por el autor?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'Canaliza el acceso gratuito a plataformas privadas que lucran con datos, restringiendo el libre flujo hacia repositorios de ciencia abierta.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Impide que las operadoras de telecomunicaciones ofrezcan planes de navegación diferenciados a los centros educativos departamentales.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Favorece exclusivamente a los colegios urbanos porque disponen de mejor infraestructura para procesar contenidos multimedia pesados.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Genera una sobrecarga innecesaria en los servidores institucionales al descentralizar el tráfico web hacia entornos pedagógicos externos.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: La contradicción central expuesta es que la supuesta «gratuidad» del zero-rating incentiva y confina a los estudiantes a redes sociales propietarias basadas en monetización de datos, mientras castiga económicamente el ingreso a fuentes legítimas de conocimiento científico y educativo abierto.\n\nAnálisis de Distractores:\n- B es incorrecta porque el texto critica justamente la diferenciación comercial arbitraria del tráfico, no lamenta la falta de planes corporativos.\n- C es incorrecta porque el eje del texto es el sesgo mercantil del acceso y no una comparación técnica sobre capacidades de procesamiento entre zonas urbanas y rurales.\n- D es incorrecta porque el problema planteado no es la carga técnica de los servidores, sino el cerco económico al derecho a la información.",
            ],

            // Q04 - Correcta: C
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-01',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Capítulo 1: Fundamentación Epistemológica del Área.',
                'statement' => "Considere el siguiente fragmento sobre el estatuto curricular del área de Tecnología e Informática:\n\n«[Párrafo 1] En muchas instituciones educativas aún pervive la noción decimonónica de que la informática escolar se limita al aprendizaje ofimático y a la mecanografía digital, relegando al docente del área a la función de operario técnico encargado del mantenimiento de equipos o del diligenciamiento de planillas de calificaciones.\n\n[Párrafo 2] Frente a esta visión reduccionista, las Orientaciones Curriculares del MEN consagran el área como un campo del saber interdisciplinar e integrador. La tecnología no es un mero instrumento utilitario, sino un sistema sociotécnico que abarca artefactos, procesos y sistemas mediante los cuales el ser humano transforma su realidad. Por ende, su enseñanza demanda el desarrollo conjunto de la naturaleza de la tecnología, la solución de problemas mediante algoritmos, la apropiación crítica de herramientas y la deliberación ética sobre su impacto en la comunidad.»\n\n¿Cuál es la relación retórica y conceptual que existe entre el Párrafo 1 y el Párrafo 2?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'El primer párrafo refuta una política ministerial y el segundo propone reemplazarla mediante decretos autónomos de la asamblea departamental.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'El primer párrafo expone una dificultad presupuestal y el segundo demuestra la inviabilidad financiera del plan curricular propuesto.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'El primer párrafo ilustra la reducción instrumental del área y el segundo fundamenta su sentido epistemológico en el marco del PEI.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'El primer párrafo describe el perfil del ingeniero docente y el segundo limita su campo laboral a la administración del centro de cómputo.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La estructura del texto es de contraste conceptual: el Párrafo 1 denuncia el reduccionismo instrumental (ofimática y soporte técnico), mientras que el Párrafo 2 contrapone el fundamento epistemológico contemporáneo del área como campo integral sociotécnico establecido por el MEN.\n\nAnálisis de Distractores:\n- A es incorrecta porque el Párrafo 1 describe una práctica escolar errónea, no una política ministerial, y el Párrafo 2 acude precisamente a las orientaciones del MEN.\n- B es incorrecta porque ninguno de los párrafos trata sobre restricciones presupuestales ni análisis de costos financieros.\n- D es incorrecta porque el Párrafo 2 refuta de plano la reducción del docente a administrador técnico de computadores.",
            ],

            // Q05 - Correcta: B
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-02',
                'scope_type' => 'common',
                'source_key' => 'ley1581',
                'source_reference' => 'Ley 1581 de 2012 y Ética de la Información en Entornos Escolares.',
                'statement' => "Lea el siguiente fragmento sobre la datificación en la gestión escolar contemporánea:\n\n«Bajo la promesa de una personalización del aprendizaje y de una eficiencia gerencial sin precedentes, los ecosistemas de software educativo han colonizado las aulas, registrando cada pulsación de tecla, tiempo de lectura, error y vacilación del estudiante. Sin embargo, este proceso de datificación masiva entraña un peligro silencioso: la deshumanización del acto pedagógico. Cuando el valor formativo de un educando se reduce a un perfil algorítmico predictivo, la escuela claudica en su función de espacio de contingencia, ensayo y transformación personal. El algoritmo fija destinos sobre la base de correlaciones estadísticas del pasado, obturando la posibilidad de que el sujeto se reinvente más allá de lo que su huella digital pronostica.»\n\n¿Cuál es la tesis principal defendida por el autor en este fragmento?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Las plataformas escolares son ineficientes porque carecen de algoritmos predictivos adaptados a las particularidades étnicas regionales.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'La recolección indiscriminada de datos en la escuela erosiona la autonomía formativa al supeditar las decisiones humanas al cálculo algorítmico.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'El almacenamiento de calificaciones en la nube vulnera la intimidad del hogar al exponer la situación socioeconómica ante terceros sin control.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Los directivos docentes deben abstenerse de usar tecnología administrativa hasta que el Estado financie servidores locales propios.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: La tesis del autor se centra en advertir cómo la reducción del estudiante a perfiles de datos y determinismos algorítmicos atenta contra la libertad formativa, la reinvención personal y la dimensión humana del aprendizaje escolar.\n\nAnálisis de Distractores:\n- A es incorrecta porque el autor no pide algoritmos más sofisticados o adaptados, sino que objeta la propia lógica de la datificación predictiva.\n- C es incorrecta porque restringe el problema a la fuga de notas socioeconómicas, cuando el texto aborda el impacto ontológico del perfilamiento sobre el crecimiento del sujeto.\n- D es incorrecta porque el texto formula una crítica epistemológica y ética profunda, no una recomendación técnica sobre servidores locales.",
            ],

            // Q06 - Correcta: A
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-01',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Pensamiento Computacional Desenchufado.',
                'statement' => "Considere el siguiente análisis didáctico:\n\n«Reducir el pensamiento computacional al acto físico de digitar código frente a un monitor constituye un error de categoría conceptual. El pensamiento computacional es un conjunto de habilidades cognitivas de abstracción, descomposición modular, reconocimiento de patrones, generalización y diseño de procedimientos sistemáticos para abordar problemas complejos. En contextos donde el suministro de fluido eléctrico es intermitente o la dotación tecnológica es inexistente, el enfoque de 'computación desenchufada' (unplugged) demuestra que la potencia mental del algoritmo no depende del silicio. Juegos de lógica espacial, secuencias corporales, origami estructural y telares tradicionales son escenarios fértiles donde se construyen esquemas formales de iteración y condicionalidad con igual o mayor profundidad que en un entorno integrado de desarrollo.»\n\nDe acuerdo con las premisas del texto, ¿cuál de las siguientes conclusiones sobre el enfoque unplugged es plenamente válida?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'Permite construir abstracciones algorítmicas robustas sin que la carencia de artefactos digitales limite el desarrollo del pensamiento lógico.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Constituye una etapa preliminar obligatoria que debe suspenderse inmediatamente una vez la institución reciba computadores portátiles.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Reemplaza de forma definitiva el aprendizaje de lenguajes de codificación en cualquier nivel educativo de básica y media técnica.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Demuestra que la programación formal de computadoras es contraproducente para el desarrollo del razonamiento espacial en la infancia.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: El texto demuestra que el pensamiento computacional es una competencia cognitiva de abstracción y lógica que no depende ontológicamente del hardware electrónico, por lo que las actividades desenchufadas desarrollan estructuras algorítmicas genuinas en cualquier contexto territorial.\n\nAnálisis de Distractores:\n- B es incorrecta porque el enfoque unplugged conserva su valor pedagógico conceptual incluso cuando existen computadores disponibles.\n- C es incorrecta porque el texto valida la computación desenchufada como alternativa conceptual fértil, no como reemplazo absoluto de la programación práctica en media técnica.\n- D es incorrecta porque el autor jamás califica la programación formal como perjudicial, sino que amplía el concepto de pensamiento computacional.",
            ],

            // Q07 - Correcta: D
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-01',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Enfoques pedagógicos: Construccionismo de Papert.',
                'statement' => "Considere el siguiente fragmento de un estudio sobre corrientes didácticas en la informática educativa:\n\n«En la década de 1970, el auge de la Instrucción Asistida por Computador (CAI) concebía al computador como una máquina de enseñar automatizada: el software presentaba una pregunta, el alumno seleccionaba una respuesta y el programa administraba un refuerzo positivo o negativo según correspondiera. En las antípodas de este modelo conductista, Seymour Papert propuso una revolución epistemológica con el construccionismo: en lugar de que el computador programe al niño mediante estímulos condicionados, el niño debe programar al computador. Al dominar el lenguaje Logo para mover la tortuga o construir artefactos robóticos, el aprendiz no memoriza conceptos acabados de matemáticas o física; construye activamente modelos mentales externos y tangibles para pensar sobre sus propios pensamientos.»\n\n¿Cuál es el criterio epistemológico fundamental que utiliza el autor para contraponer la Instrucción Asistida por Computador y el Construccionismo?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'La diferencia de costo de fabricación entre los circuitos integrados electromecánicos y los microcontroladores programables modernos.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'La cantidad de docentes requeridos para orientar una sesión de laboratorio según la edad cronológica de los grupos participantes.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'La velocidad con la que el aprendiz memoriza las reglas sintácticas del lenguaje en comparación con su destreza mecanográfica manual.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'El rol del sujeto: ser programado por la máquina para fijar respuestas versus programar la máquina para modelar sus propias ideas.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: El autor explicita con nitidez la inversión radical del rol del estudiante: en el conductismo el sujeto es pasivo y es programado por el software tutorial, mientras que en el construccionismo es un sujeto activo que programa la máquina para objetivar sus modelos mentales (metacognición).\n\nAnálisis de Distractores:\n- A es incorrecta porque el texto no analiza costos de fabricación ni especificaciones electrónicas de hardware.\n- B es incorrecta porque la relación de alumnos por docente no es el criterio epistemológico abordado.\n- C es incorrecta porque el construccionismo rechaza precisamente la memorización sintáctica mecánica.",
            ],

            // Q08 - Correcta: C
            [
                'competency_code' => 'COMP-LEC-CRIT',
                'topic_code' => 'TOP-LC-02',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Alfabetización Digital Crítica.',
                'statement' => "Lea el siguiente texto argumentativo:\n\n«El mito de los 'nativos digitales' ha causado un daño incalculable a la planificación curricular. Se asumió con ligereza que las nuevas generaciones, por haber nacido rodeadas de pantallas táctiles, poseían de forma connatural una comprensión intuitiva de la informática. Esta falacia confunde el consumo pasivo de interfaces amigables con el dominio epistemológico de la disciplina. Un joven puede pasar seis horas diarias deslizando videos en redes sociales sin tener la menor idea de qué es una base de datos relacional, cómo se propaga un paquete TCP/IP en la red o de qué manera un algoritmo de recomendación perfila sus elecciones políticas. Los jóvenes no son nativos digitales: son consumidores hiperestimulados en entornos diseñados comercialmente para ocultar la complejidad técnica bajo capas de ergonomía visual. Si la escuela no enseña la arquitectura interna de estos sistemas, consolida una masa de usuarios funcionalmente analfabetos en términos computacionales.»\n\n¿Cuál de las siguientes evidencias o argumentos empíricos, de ser cierto, debilitaría con mayor contundencia la tesis del autor?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'La mayoría de los estudiantes rurales de secundaria acceden a internet exclusivamente a través de teléfonos inteligentes compartidos en familia.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Las pruebas estandarizadas internacionales evidencian que los jóvenes obtienen puntajes deficientes en resolución de problemas con simuladores.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'Estudios demuestran que la familiaridad intuitiva con interfaces móviles acelera significativamente la asimilación de modelos abstractos de datos.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Los docentes mayores de 40 años manifiestan mayor desconfianza hacia las tecnologías emergentes que los egresados de licenciaturas recientes.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La tesis del autor afirma que el uso intuitivo de interfaces táctiles no guarda relación con la comprensión computacional y que es un mero consumo que oculta la complejidad. Si se probara que el uso habitual de dichas interfaces facilita y acelera de forma directa la comprensión de abstracciones complejas y estructuras de datos, el núcleo argumentativo del autor se vería severamente debilitado.\n\nAnálisis de Distractores:\n- A es incorrecta porque describe una condición de acceso rural que no refuta la crítica al mito del nativo digital.\n- B es incorrecta porque los bajos puntajes en pruebas refuerzan la tesis del autor de que los jóvenes carecen de competencias computacionales profundas.\n- D es incorrecta porque la percepción etaria de los docentes no afecta la afirmación sobre las habilidades reales de los estudiantes.",
            ],

            // =========================================================================
            // BLOQUE 2: RAZONAMIENTO CUANTITATIVO (8 PREGUNTAS)
            // =========================================================================

            // Q09 - Correcta: C
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-01',
                'scope_type' => 'common',
                'source_key' => 'decreto1290',
                'source_reference' => 'Decreto 1290 de 2009, Análisis institucional de resultados de evaluación externa.',
                'statement' => "En una Institución Educativa Técnica del departamento del Cauca con cuatro sedes rurales, el Consejo Académico analiza los resultados de la prueba Saber 11 en el componente de Razonamiento Cuantitativo para formular el plan de mejoramiento institucional. La secretaría de educación departamental estableció una meta de desempeño de 55.0 puntos promedio.\n\nLos datos consolidados por sede se registran en la siguiente tabla:\n• Sede Central: 120 estudiantes evaluados, puntaje promedio de 58.0 puntos.\n• Sede El Carmen: 40 estudiantes evaluados, puntaje promedio de 50.0 puntos.\n• Sede La Esperanza: 30 estudiantes evaluados, puntaje promedio de 46.0 puntos.\n• Sede El Mirador: 10 estudiantes evaluados, puntaje promedio de 42.0 puntos.\n\nAl calcular el promedio ponderado institucional real para verificar el cumplimiento de la meta, el Consejo Académico determina que el puntaje consolidado es:",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => '54.5 puntos, lo que indica que la institución superó la meta debido al peso determinante de las sedes rurales periféricas.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => '49.0 puntos, debido a que el promedio simple de las cuatro sedes refleja de forma más equitativa la realidad de cada territorio.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => '53.8 puntos, ubicándose a 1.2 puntos de la meta departamental, mostrando que la sede central concentra el 64.7% del puntaje total.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => '56.2 puntos, superando la meta puesto que más del 60% de los estudiantes matriculados obtuvieron notas superiores a 55 puntos.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica:\nTotal de estudiantes = 120 + 40 + 30 + 10 = 200 estudiantes.\nPuntos totales por sede:\n• Sede Central: 120 * 58.0 = 6.960 puntos.\n• Sede El Carmen: 40 * 50.0 = 2.000 puntos.\n• Sede La Esperanza: 30 * 46.0 = 1.380 puntos.\n• Sede El Mirador: 10 * 42.0 = 420 puntos.\nPuntaje global acumulado = 6.960 + 2.000 + 1.380 + 420 = 10.760 puntos.\nPromedio ponderado = 10.760 / 200 = 53.8 puntos.\nComparación con la meta: 55.0 - 53.8 = 1.2 puntos por debajo de la meta. La sede central aporta (6.960 / 10.760) * 100 = 64.68% (aprox. 64.7%) de los puntos totales.\n\nAnálisis de Distractores:\n- A es incorrecta porque 54.5 es un cálculo inexacto y afirma falsamente que se superó la meta.\n- B es incorrecta porque 49.0 es la media aritmética simple de los promedios (58+50+46+42)/4 = 49.0, la cual es estadísticamente inválida para poblaciones con diferente tamaño muestral.\n- D es incorrecta porque inventa un resultado superior a la meta sin fundamento aritmético.",
            ],

            // Q10 - Correcta: A
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-02',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Infraestructura y conectividad escolar.',
                'statement' => "Una institución educativa cuenta con un canal de conectividad satelital dedicado de 50 Mbps de velocidad de bajada en su sede principal. El docente de Tecnología e Informática debe organizar la presentación de una prueba diagnóstica en línea en la sala de computadores.\n\nLas especificaciones de la plataforma y de la red son las siguientes:\n1. Cada sesión activa de evaluación requiere un ancho de banda continuo y garantizado de 1.6 Mbps de bajada para procesar simulaciones interactivas sin latencia crítica.\n2. Por política de seguridad y gestión escolar, la rectoría tiene reservada de manera inmodificable y prioritaria una cuota fija del 20% del ancho de banda total del canal para la sincronización permanente de los servidores administrativos institucionales.\n\nConsiderando estas restricciones técnicas, ¿cuál es el número máximo de computadores que pueden presentar la prueba simultáneamente en la sala sin degradar el ancho de banda mínimo garantizado por estación?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => '25 equipos, puesto que la reserva administrativa libera 40 Mbps útiles para distribuir a razón de 1.6 Mbps por estación de trabajo.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => '31 equipos, asumiendo que el tráfico administrativo puede postergarse automáticamente durante las horas de aplicación de la prueba.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => '20 equipos, ya que se debe aplicar un factor de atenuación adicional del 20% sobre el total de puestos instalados en la institución.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => '28 equipos, dado que el ancho de banda requerido por terminal se calcula sobre el enlace bruto de 50 Mbps sin considerar reservas.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica:\n1. Ancho de banda total del canal: 50 Mbps.\n2. Reserva administrativa obligatoria (20%): 50 * 0.20 = 10 Mbps.\n3. Ancho de banda disponible para la sala de cómputo: 50 - 10 = 40 Mbps.\n4. Consumo por equipo en prueba: 1.6 Mbps.\n5. Capacidad máxima simultánea = 40 / 1.6 = 25 computadores exactos.\n\nAnálisis de Distractores:\n- B es incorrecta porque 31 equipos resulta de ignorar la reserva administrativa y dividir 50 / 1.6 = 31.25, violando la restricción obligatoria de rectoría.\n- C es incorrecta porque inventa un factor de atenuación doble sin sustento técnico.\n- D es incorrecta porque 28 equipos es un valor arbitrario que provocaría congestión y caída del servicio.",
            ],

            // Q11 - Correcta: D
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-01',
                'scope_type' => 'common',
                'source_key' => 'decreto1290',
                'source_reference' => 'Decreto 1290 de 2009, Seguimiento a tasas de aprobación y nivelación.',
                'statement' => "En el marco del Sistema Institucional de Evaluación de los Estudiantes (SIEE), el comité de evaluación hace seguimiento a una cohorte de 160 estudiantes matriculados en grado 9° durante los periodos 1 y 2 en el área de Tecnología e Informática.\n\nEl reporte arroja la siguiente dinámica académica:\n• En el Periodo 1, reprobó la asignatura exactamente el 25% de los 160 estudiantes.\n• En el Periodo 2, de aquellos estudiantes que habían aprobado el Periodo 1, el 10% reprobó debido a dificultades en algoritmos.\n• Simultáneamente, gracias a las actividades de apoyo pedagógico y nivelación del Periodo 2, el 40% de los estudiantes que habían reprobado el Periodo 1 logró superar sus desempeños pendientes y aprobó la asignatura en el Periodo 2.\n\nCon base estricta en estos datos, ¿cuántos estudiantes en total aprobaron el área de Tecnología e Informática en el Periodo 2?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => '116 estudiantes, resultante de restar los 40 reprobados iniciales y compensar con el 10% de deserción observado en el periodo.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => '132 estudiantes, al sumar la totalidad de quienes mantuvieron su rendimiento previo más la mitad de los que ingresaron a refuerzo.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => '108 estudiantes, considerando únicamente a los alumnos regulares que no perdieron ninguna asignatura durante ambos periodos.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => '124 estudiantes, producto de los 108 que conservaron su aprobación y los 16 que nivelaron satisfactoriamente sus indicadores.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica:\n1. Total de estudiantes cohorte: 160.\n2. Periodo 1:\n• Reprobados P1 = 25% de 160 = 40 estudiantes.\n• Aprobados P1 = 160 - 40 = 120 estudiantes.\n3. Periodo 2:\n• De los 120 aprobados de P1: reprueba el 10% (12 estudiantes); aprueban el 90% restante: 120 * 0.90 = 108 estudiantes.\n• De los 40 reprobados de P1: el 40% supera y aprueba en P2: 40 * 0.40 = 16 estudiantes.\n4. Total de aprobados en Periodo 2 = 108 + 16 = 124 estudiantes.\n\nAnálisis de Distractores:\n- A es incorrecta porque 116 proviene de restar erróneamente los reprobados sin calcular las transiciones de aprobación de cada subgrupo.\n- B es incorrecta porque sobrestima la recuperación académica sumando estudiantes inexistentes.\n- C es incorrecta porque 108 contempla solo a los que venían aprobados de P1, omitiendo a los 16 estudiantes que nivelaron legítimamente.",
            ],

            // Q12 - Correcta: B
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-02',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Gestión administrativa y uso de recursos pedagógicos.',
                'statement' => "Una institución educativa cuenta con una única sala de sistemas cuya disponibilidad efectiva es de 35 horas semanales. En el ciclo de secundaria y media básica hay matriculados 200 estudiantes distribuidos en 7 grupos curriculares:\n• Grado 6°A: 40 estudiantes.\n• Grado 6°B: 35 estudiantes.\n• Grado 7°: 30 estudiantes.\n• Grado 8°: 25 estudiantes.\n• Grado 9°: 30 estudiantes.\n• Grado 10°: 20 estudiantes.\n• Grado 11°: 20 estudiantes.\n\nEl consejo académico decide que el tiempo de uso del laboratorio de cómputo se distribuirá de forma estrictamente proporcional a la cantidad de estudiantes de cada grado escolar.\n\n¿Cuántas horas semanales de acceso a la sala de sistemas le corresponden a los grados 10° y 11° en conjunto?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => '10 horas semanales, distribuidas equitativamente entre ambos cursos avanzados para garantizar la profundización en programación.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => '7 horas semanales, correspondientes al 20% del tiempo total de laboratorio según su peso demográfico en la matrícula institucional.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => '5 horas semanales, debido a que en los cursos superiores se prioriza el trabajo de campo y los proyectos comunitarios desescolarizados.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => '9 horas semanales, calculadas mediante la media aritmética simple de la carga requerida para el ciclo de educación media técnica.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica:\n1. Total estudiantes = 200.\n2. Estudiantes de 10° y 11° en conjunto = 20 + 20 = 40 estudiantes.\n3. Proporción demográfica de 10° y 11° = 40 / 200 = 0.20 (es decir, el 20%).\n4. Horas totales de sala disponibles = 35 horas semanales.\n5. Horas asignadas a 10° y 11° = 35 * 0.20 = 7.0 horas semanales (3.5 horas para cada grado).\n\nAnálisis de Distractores:\n- A es incorrecta porque 10 horas representa casi el 29% del tiempo, violando el principio de proporcionalidad directa.\n- C es incorrecta porque 5 horas asigna un tiempo inferior al peso real de los grados 10° y 11°.\n- D es incorrecta porque aplica promedios arbitrarios sin respetar la regla de tres proporcional sobre los 200 alumnos.",
            ],

            // Q13 - Correcta: C
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-01',
                'scope_type' => 'common',
                'source_key' => 'decreto1290',
                'source_reference' => 'Decreto 1290 de 2009, Análisis estadístico de variabilidad y heterogeneidad del aprendizaje.',
                'statement' => "En una prueba práctica de diseño de circuitos lógicos y robótica escolar aplicada a dos cursos paralelos de grado 10° (Grupo A y Grupo B), se obtuvieron los siguientes estadísticos de resumen sobre una escala de 0 a 100 puntos:\n• Grupo A (35 estudiantes): Media aritmética $\\bar{x} = 70.0$ puntos; Desviación estándar $\\sigma = 5.0$ puntos.\n• Grupo B (35 estudiantes): Media aritmética $\\bar{x} = 70.0$ puntos; Desviación estándar $\\sigma = 18.0$ puntos.\n\nDesde la perspectiva de la evaluación pedagógica y el análisis de la dispersión de datos, ¿cuál es la interpretación técnica correcta sobre el comportamiento académico de ambos grupos?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'El Grupo B evidencia mejor calidad académica global porque su mayor variabilidad refleja la presencia de alumnos con talento excepcional.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'En el Grupo A se debe implementar un plan de nivelación urgente, pues una baja dispersión estadística indica estancamiento cognitivo general.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'El Grupo A presenta un dominio conceptual significativamente más homogéneo, mientras que el Grupo B demanda una mayor diversificación didáctica.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Ambos grupos responden de manera idéntica a la estrategia pedagógica docente, dado que comparten el mismo promedio aritmético central.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La desviación estándar cuantifica el grado de dispersión respecto a la media. Aunque ambos grupos comparten el mismo promedio (70.0), la reducida desviación del Grupo A (\$\\sigma = 5.0\$, coeficiente de variación \$CV = 7.14\\%\$) denota un grupo homogéneo con rendimiento concentrado. Por el contrario, el Grupo B (\$\\sigma = 18.0\$, \$CV = 25.71\\%\$) evidencia alta heterogeneidad (estudiantes muy rezagados y estudiantes muy avanzados), lo que exige al docente implementar estrategias diferenciadas y ajustes pedagógicos.\n\nAnálisis de Distractores:\n- A es incorrecta porque confunde dispersión con excelencia colectiva, ignorando que una alta desviación también implica notas sumamente bajas.\n- B es incorrecta porque una baja dispersión en torno a 70 puntos refleja consistencia grupal en un nivel aprobatorio, no estancamiento.\n- D es incorrecta porque comete el clásico error de guiarse solo por la media ignorando la varianza de la muestra.",
            ],

            // Q14 - Correcta: D
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-02',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Gestión eficiente de recursos pedagógicos institucionales.',
                'statement' => "El Fondo de Servicios Educativos de un colegio técnico asigna una partida presupuestal neta de $12.000.000 COP para adquirir insumos de electrónica y robótica para el laboratorio de tecnología. \n\nLas condiciones comerciales y técnicas del proveedor seleccionado son las siguientes:\n1. Cada tarjeta de microcontrolador cuesta $150.000 COP.\n2. Cada kit de sensores complementarios cuesta $80.000 COP.\n3. Para conformar una estación de trabajo pedagógica completa, es indispensable ensamblar 1 tarjeta de microcontrolador junto con 2 kits de sensores por cada puesto.\n4. La empresa transportadora cobra un flete fijo e indivisible de $400.000 COP por el despacho de los insumos hasta la sede rural.\n\n¿Cuál es la cantidad máxima de estaciones de trabajo completas que la institución puede adquirir sin exceder el presupuesto asignado?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => '40 estaciones completas, aprovechando descuentos institucionales por volumen sin contemplar el costo logístico de transporte.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => '34 estaciones completas, dejando un fondo de reserva del 10% para imprevistos mecánicos y reposición inmediata de componentes.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => '39 estaciones completas, si se destina el saldo residual a la compra de tarjetas de desarrollo sin sus respectivos módulos sensoriales.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => '37 estaciones completas, alcanzando un costo de $11.470.000 en insumos y cubriendo cabalmente el flete obligatorio de transporte rural.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica:\n1. Presupuesto disponible = $12.000.000 COP.\n2. Descuento del flete fijo de transporte rural = $12.000.000 - $400.000 = $11.600.000 COP netos para insumos.\n3. Costo unitario por estación completa (1 microcontrolador + 2 kits de sensores):\n$150.000 + 2 * ($80.000) = $150.000 + $160.000 = $310.000 COP por estación.\n4. Cantidad máxima = $11.600.000 / $310.000 = 37.419 estaciones.\n5. Dado que no se pueden comprar fracciones de estaciones, el número entero máximo es 37 estaciones.\n6. Comprobación financiera: 37 * $310.000 = $11.470.000 + $400.000 (flete) = $11.870.000 COP (con un remanente no ejecutable de $130.000 COP).\n\nAnálisis de Distractores:\n- A es incorrecta porque 40 estaciones costaría 40 * 310.000 = $12.400.000 + flete, excediendo ampliamente los fondos.\n- B es incorrecta porque 34 es un cálculo excesivamente pesimista que subutiliza el presupuesto disponible.\n- C es incorrecta porque plantea comprar tarjetas sin sensores, violando la condición pedagógica de estaciones completas.",
            ],

            // Q15 - Correcta: A
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-01',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Análisis de indicadores de cobertura y apropiación digital.',
                'statement' => "Para evaluar la apropiación de la nueva plataforma virtual de aprendizaje de la institución, la coordinación académica registra la evolución de usuarios activos mensuales entre los estudiantes de bachillerato:\n• En enero (mes base de lanzamiento) se matricularon 200 estudiantes activos.\n• En febrero, el número de estudiantes activos aumentó un 20% respecto al mes de enero.\n• En marzo, tras una campaña pedagógica de los docentes, el número de usuarios activos aumentó un 25% respecto a los registrados en el mes de febrero.\n\n¿Cuál fue el porcentaje de incremento total acumulado en el número de estudiantes activos en el mes de marzo respecto a la cifra inicial de enero?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => '50%, debido a que los aumentos multiplicativos sucesivos del 20% y 25% equivalen a un factor global de 1.50 sobre la base inicial.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => '45%, correspondiente a la adición aritmética directa de las dos tasas porcentuales de crecimiento registradas en el periodo escolar.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => '55%, como resultado del efecto compuesto generado al reevaluar la base de estudiantes inactivos sobre el promedio acumulado.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => '48%, al ponderar la aceleración intermensual con respecto a la matrícula total proyectada en el plan operativo institucional.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica:\n1. Usuarios en enero = 200.\n2. Crecimiento en febrero (20%): 200 * 1.20 = 240 estudiantes.\n3. Crecimiento en marzo (25% sobre febrero): 240 * 1.25 = 300 estudiantes.\n4. Incremento acumulado respecto a enero = (300 - 200) / 200 = 100 / 200 = 0.50 (es decir, el 50%).\nMétodo multiplicativo directo de variaciones porcentuales encadenadas: (1 + 0.20) * (1 + 0.25) = 1.20 * 1.25 = 1.50 -> 50% de incremento total.\n\nAnálisis de Distractores:\n- B es incorrecta porque comete el clásico error de sumar linealmente porcentajes sucesivos (20% + 25% = 45%), ignorando que la base de cálculo de marzo es superior a la de enero.\n- C es incorrecta porque 55% sobreestima el cálculo compuesto sin sustento aritmético.\n- D es incorrecta porque 48% es una cifra arbitraria sin base matemática.",
            ],

            // Q16 - Correcta: B
            [
                'competency_code' => 'COMP-RAZ-CUANT',
                'topic_code' => 'TOP-RC-02',
                'scope_type' => 'common',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Pensamiento Computacional y Complejidad Algorítmica.',
                'statement' => "En un proyecto de aula sobre análisis de datos escolares con Python, los estudiantes implementan un algoritmo para ordenar un conjunto de registros de calificaciones. Para estudiar la eficiencia temporal del algoritmo, miden el tiempo de ejecución en segundos para diferentes cantidades de registros (\$N\$):\n• Para \$N = 1.000\$ registros, el tiempo de procesamiento es de \$0.05\$ segundos.\n• Para \$N = 2.000\$ registros, el tiempo de procesamiento es de \$0.20\$ segundos.\n• Para \$N = 4.000\$ registros, el tiempo de procesamiento es de \$0.80\$ segundos.\n\nAl analizar la razón de crecimiento del tiempo cuando el tamaño de la entrada se duplica (\$N \\times 2\$), ¿cuál es el orden de complejidad computacional del algoritmo y qué tiempo aproximado tardará en procesar una lista de \$N = 8.000\$ registros?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Complejidad lineal $O(N)$ y un tiempo estimado de 1.60 segundos, dado que la tasa de procesamiento crece de manera proporcional.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Complejidad cuadrática $O(N^2)$ y un tiempo estimado de 3.20 segundos, pues al duplicarse la entrada el tiempo de ejecución se cuadruplica.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Complejidad logarítmica $O(\\log N)$ y un tiempo estimado de 1.00 segundos, puesto que las diferencias de procesamiento decrecen asintóticamente.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Complejidad cúbica $O(N^3)$ y un tiempo estimado de 6.40 segundos, al aplicar un factor de aceleración sobre el ciclo de reloj del procesador.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica:\n1. Análisis del factor de escala:\n• De \$N=1.000\$ a \$N=2.000\$ (\$2\\times\$): el tiempo pasa de 0.05 s a 0.20 s (\$0.20 / 0.05 = 4\\times = 2^2\$).\n• De \$N=2.000\$ a \$N=4.000\$ (\$2\\times\$): el tiempo pasa de 0.20 s a 0.80 s (\$0.80 / 0.20 = 4\\times = 2^2\$).\n2. Cuando la entrada se multiplica por un factor \$k\$, el tiempo se multiplica por \$k^2\$, lo cual define formalmente una complejidad asintótica cuadrática \$O(N^2)\$ (típica de algoritmos como BubbleSort o SelectionSort).\n3. Para \$N = 8.000\$ (duplicando \$4.000\$): el tiempo será \$0.80 \\times 4 = 3.20\$ segundos.\n\nAnálisis de Distractores:\n- A es incorrecta porque si fuera lineal \$O(N)\$, duplicar la entrada duplicaría el tiempo (tardaría 0.10 s para 2.000 y 1.60 s para 8.000).\n- C es incorrecta porque la complejidad logarítmica crece a un ritmo sumamente lento y amortiguado, no multiplicativo cuadrático.\n- D es incorrecta porque la complejidad cúbica multiplicaría el tiempo por \$2^3 = 8\$ en cada duplicación (\$0.05 \\times 8 = 0.40\$).",
            ],

            // =========================================================================
            // BLOQUE 3: COMPETENCIAS BLANDAS Y SITUACIONES PROFESIONALES (8 PREGUNTAS)
            // =========================================================================

            // Q17 - Liderazgo - Correcta: D
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-01',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Liderazgo e Iniciativa.',
                'statement' => "En una institución educativa del departamento del Cauca, la sala de cómputo permanece subutilizada durante la mayor parte de la semana. Los docentes de áreas fundamentales como Humanidades y Ciencias Sociales manifiestan desconfianza y resistencia a incorporar herramientas digitales en sus clases, argumentando que los computadores frecuentemente presentan fallas de sistema y que la falta de conectividad a internet torna inviable cualquier actividad pedagógica con TIC.\n\nFrente a esta situación, ¿cuál de las siguientes acciones refleja de forma idónea la competencia comportamental de liderazgo pedagógico por parte del docente de Tecnología e Informática?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Gestionar ante la rectoría la restricción del acceso a la sala de sistemas únicamente para el área técnica hasta que los demás docentes se capaciten.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Solicitar a la Secretaría de Educación Departamental una sanción disciplinaria para los docentes que se nieguen a usar los recursos tecnológicos.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Asumir la totalidad de las clases de las otras áreas en el aula informática para suplir personalmente las deficiencias de los compañeros de trabajo.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Conformar un comité colaborativo de innovación, desplegar servidores locales de contenido offline y modelar sesiones co-diseñadas con los pares.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: El liderazgo docente no es impositivo ni punitivo; consiste en inspirar, acompañar y transformar las condiciones del entorno. Desplegar soluciones offline viables (como servidores locales Raspberry Pi o Kiwix) y co-diseñar secuencias didácticas con los colegas desarma las barreras técnicas y genera confianza en la comunidad docente.\n\nAnálisis de Distractores:\n- A es incorrecta porque atrincherar la sala aísla el recurso y fomenta la división institucional.\n- B es incorrecta porque la vía punitiva destruye el clima laboral y desvirtúa la función pedagógica del liderazgo.\n- C es incorrecta porque crea una sobrecarga asistencialista insostenible en lugar de empoderar a los docentes de las otras áreas.",
            ],

            // Q18 - Comunicación y relaciones interpersonales - Correcta: A
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-01',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Comunicación Asertiva y Relaciones Interpersonales.',
                'statement' => "Durante el horario de descanso pedagógico, un padre de familia ingresa de manera intempestiva y visiblemente ofuscado a la sala de profesores. En voz alta y con tono despectivo, increpa a la docente de Tecnología e Informática acusándola de «incompetencia profesional» y de haber reprobado injustamente a su hijo en un proyecto de algoritmia, afirmando que el estudiante «maneja los computadores en la casa mucho mejor que la profesora» y exigiendo la modificación inmediata de la nota en el sistema.\n\nAnte esta situación crítica, ¿cuál debe ser la respuesta asertiva y profesional de la docente?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'Escuchar con serenidad el reclamo, validar su preocupación y concertar un espacio formal para revisar juntos la rúbrica de evaluación y el SIEE.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Responder de forma tajante que los padres de familia no tienen autoridad técnica para juzgar la rigurosidad de un código informático escolar.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Remitir de inmediato al padre con el coordinador disciplinario para que le imponga un llamado de atención por presentarse de manera intempestiva.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Modificar provisionalmente la calificación del estudiante para evitar confrontaciones que alteren el clima laboral del establecimiento educativo.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: La comunicación asertiva exige autorregulación emocional, escucha activa y encauzamiento del conflicto hacia los canales institucionales formales. Invitar al padre a un espacio reservado para dialogar con base en las evidencias pedagógicas (rúbricas y criterios del SIEE) neutraliza la agresividad y preserva la dignidad y rigor docente.\n\nAnálisis de Distractores:\n- B es incorrecta porque reacciona con soberbia y confrontación, escalando innecesariamente la hostilidad.\n- C es incorrecta porque evade la responsabilidad inmediata del diálogo pedagógico delegándolo burocráticamente.\n- D es incorrecta porque ceder a la presión y alterar calificaciones sin sustento vulnera el SIEE y destruye la ética profesional docente.",
            ],

            // Q19 - Trabajo en equipo - Correcta: B
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-01',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Trabajo en Equipo y Articulación Curricular.',
                'statement' => "En las jornadas de desarrollo institucional de inicio de año, el Consejo Académico acuerda la formulación de un proyecto pedagógico productivo transversal sobre monitoreo ambiental de fuentes hídricas en la cuenca municipal. El docente de Ciencias Naturales solicita la integración de Tecnología e Informática para automatizar la captura de datos con sensores, pero el docente de Matemáticas expresa su inconformidad manifestando que prefiere impartir sus clases tradicionales de álgebra en el aula sin distraerse en proyectos interdisciplinarios.\n\nComo docente de Tecnología e Informática, ¿cuál es la iniciativa más asertiva para promover el trabajo en equipo articulado?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Redactar una queja formal ante el Consejo Directivo evidenciando la falta de compromiso del área de Matemáticas con el proyecto transversal.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Proponer un diseño compartido donde Tecnología apoye la sensórica de variables y Matemáticas lidere el modelado estadístico de los datos obtenidos.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Elaborar el proyecto exclusivamente entre Ciencias Naturales y Tecnología, prescindiendo por completo de los conceptos matemáticos en el aula.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Asignar a los estudiantes la responsabilidad de integrar los contenidos de las tres asignaturas por su cuenta en el informe de fin de periodo.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: El trabajo en equipo se consolida demostrando el valor agregado de la integración sin invadir la autonomía del colega. Al proponer que Matemáticas lidere el análisis y modelado de las funciones generadas por los sensores, se dignifica el rol disciplinar del docente reticente y se visibiliza la utilidad práctica del álgebra en un contexto real de aprendizaje.\n\nAnálisis de Distractores:\n- A es incorrecta porque recurre a la denuncia punitiva, fracturando la cohesión del cuerpo docente.\n- C es incorrecta porque excluye a un área clave y renuncia a la construcción interdisciplinaria integral.\n- D es incorrecta porque traslada a los estudiantes la carga de articular saberes que los propios docentes no supieron coordinar.",
            ],

            // Q20 - Negociación y mediación - Correcta: C
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-02',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Negociación y Mediación de Conflictos.',
                'statement' => "En un grupo de media técnica de grado 11°, dos equipos de estudiantes entran en una disputa hostil sobre la autoría de un prototipo de estación agrometeorológica automatizada que representará al colegio en la feria departamental de ciencia. El 'Equipo Hardware' asegura que sin los circuitos electrónicos construidos por ellos el proyecto no existiría, mientras que el 'Equipo Software' alega que sin su código de procesamiento y visualización web el circuito es completamente inútil. La rivalidad ha escalado a agresiones verbales en redes sociales y amenaza la continuidad del proyecto.\n\nEn su rol de mediador formativo, ¿cuál debe ser la intervención orientadora del docente de Tecnología e Informática?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Descalificar a ambos grupos del encuentro de ciencia para sentar un precedente ético sobre las consecuencias de la discordia en la comunidad.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Someter a votación pública del salón cuál de los dos equipos merece llevarse el reconocimiento institucional y la representación oficial.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'Facilitar una sesión de concertación donde analicen la interdependencia del hardware y software, reconociendo la coautoría integral del proyecto.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Asignar la representación del proyecto al estudiante que tenga el mejor promedio académico acumulado en el área de Tecnología e Informática.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La mediación docente debe transformar el conflicto en una oportunidad de aprendizaje ético y epistemológico. Al reflexionar sobre la naturaleza sistémica de la tecnología (donde hardware y software son partes interdependientes de un todo indisociable), los estudiantes comprenden el valor de la coautoría y la complementariedad disciplinar.\n\nAnálisis de Distractores:\n- A es incorrecta porque castiga ciegamente y destruye el esfuerzo formativo en lugar de resolver la causa del conflicto.\n- B es incorrecta porque someterlo a votación popular convierte la mediación en un concurso de popularidad que ahonda la polarización.\n- D es incorrecta porque la meritocracia individualizada desconoce la dinámica de trabajo colaborativo que dio origen al prototipo.",
            ],

            // Q21 - Compromiso social e institucional - Correcta: A
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-02',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Compromiso Social e Institucional.',
                'statement' => "Un docente de Tecnología e Informática es asignado a una institución educativa ubicada en una zona rural dispersa del Cauca que ha sido históricamente golpeada por el conflicto armado y la ausencia de conectividad a internet. Muchos estudiantes deben caminar hasta dos horas para llegar al colegio y expresan desmotivación porque consideran que la asignatura no tiene aplicación práctica en su contexto campesino.\n\n¿Qué decisión pedagógica e institucional refleja en mayor grado el compromiso social del docente con esta comunidad?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'Implementar una red local inalámbrica comunitaria con contenidos educativos abiertos que rescaten saberes productivos locales y fortalezcan la paz.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Limitar las clases a dictar teoría en el tablero y fotocopiar guías impresas hasta que el gobierno nacional instale una antena satelital formal.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Informar a la rectoría que es imposible desarrollar las competencias del área mientras la región continúe en condiciones de aislamiento digital.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Concentrar la enseñanza en memorizar manuales de usuario de software propietario para cuando los alumnos eventualmente migren a una ciudad.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: El compromiso social e institucional del docente se evidencia en la capacidad de transformar las limitaciones del entorno en proyectos de alto impacto territorial. Desplegar una red comunitaria offline con recursos educativos abiertos e integrar la tecnología a las cadenas productivas campesinas resignifica el área como motor de equidad y desarrollo local.\n\nAnálisis de Distractores:\n- B es incorrecta porque adopta una postura pasiva y resignada que condena a los estudiantes a la exclusión.\n- C es incorrecta porque evade la misión transformadora del educador transfiriendo la culpa a factores estructurales externos.\n- D es incorrecta porque promueve el desarraigo cultural y el consumo acrítico de software en lugar del desarrollo endógeno.",
            ],

            // Q22 - Iniciativa - Correcta: D
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-01',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Iniciativa y Gestión de Recursos.',
                'statement' => "En el depósito de la institución educativa reposan 20 computadores de escritorio dados de baja hace varios años. Los equipos tienen procesadores de doble núcleo de baja potencia y 2 GB de memoria RAM, por lo cual la administración anterior consideraba que eran 'basura inservible' que no podía ejecutar los sistemas operativos comerciales contemporáneos. La sala de informática actual no cuenta con equipos suficientes para atender la demanda de los grupos grandes.\n\n¿Cuál de las siguientes acciones demuestra la competencia de iniciativa por parte del docente de Tecnología e Informática?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Gestionar la incineración o remate inmediato de las máquinas para desocupar espacio físico en el laboratorio de la institución.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Solicitar cuotas económicas extraordinarias a las familias para adquirir computadores de última generación mediante rifas estudiantiles.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Dejar los equipos almacenados en bodega a la espera de que la gobernación envíe recursos de reposición de activos institucionales.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Liderar un taller de reacondicionamiento con estudiantes instalando distribuciones ligeras de Linux y software educativo abierto y ligero.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: La iniciativa se manifiesta en la búsqueda proactiva de soluciones creativas y sostenibles. Reacondicionar equipos antiguos mediante sistemas operativos de software libre (como Debian, Lubuntu o Puppy Linux) no solo amplía la dotación de la sala a costo cero, sino que se convierte en un valioso taller práctico de mantenimiento, arquitectura y soberanía tecnológica para los estudiantes.\n\nAnálisis de Distractores:\n- A es incorrecta porque destruye activos susceptibles de uso y genera impacto ambiental negativo.\n- B es incorrecta porque viola el principio de gratuidad educativa oficial imponiendo cobros ilegales a las familias.\n- C es incorrecta porque perpetúa la inercia administrativa y desaprovecha recursos existentes.",
            ],

            // Q23 - Orientación al logro - Correcta: B
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-01',
                'scope_type' => 'common',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Competencia Comportamental: Orientación al Logro y Calidad Educativa.',
                'statement' => "Al aplicar la prueba diagnóstica al inicio del año lectivo, el docente de Tecnología e Informática constata que el 65% de los estudiantes de grado 8° no domina conceptos elementales de lógica condicional ni es capaz de interpretar diagramas de flujo básicos, contenidos que debieron consolidarse en grado 7°. El plan de área institucional exige abordar estructuras algorítmicas iterativas y programación visual durante el primer semestre.\n\nPara evidenciar un comportamiento orientado al logro y a la excelencia pedagógica, el docente debe:",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Reducir el nivel de exigencia de las evaluaciones de todo el año para asegurar que la mayoría de los estudiantes apruebe la asignatura sin dificultad.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Establecer metas progresivas de nivelación con actividades diagnósticas, guías escalonadas y monitoreo continuo de los indicadores de aprendizaje.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Impartir los temas avanzados del programa curricular según lo programado y delegar la nivelación conceptual a refuerzos extracurriculares en casa.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Solicitar a la comisión de evaluación y promoción que flexibilice el SIEE suprimiendo los desempeños algorítmicos en el ciclo de básica.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: La orientación al logro consiste en mantener altos estándares de aprendizaje diseñando las rutas y andamiajes necesarios para que todos los estudiantes alcancen los objetivos curriculares. Diseñar un plan de nivelación progresivo con metas intermedias e indicadores de monitoreo permite cerrar brechas sin sacrificar la rigurosidad del currículo.\n\nAnálisis de Distractores:\n- A es incorrecta porque bajar el nivel es facilismo pedagógico que perjudica la formación de los estudiantes.\n- C es incorrecta porque avanzar ignorando los vacíos previos garantiza el fracaso escolar masivo.\n- D es incorrecta porque mutilar el currículo priva a los jóvenes de competencias indispensables de pensamiento computacional.",
            ],

            // Q24 - Compromiso ético y protección de datos - Correcta: C
            [
                'competency_code' => 'COMP-COMP-DOC',
                'topic_code' => 'TOP-CC-02',
                'scope_type' => 'common',
                'source_key' => 'ley1581',
                'source_reference' => 'Ley 1620 de 2013 (Convivencia Escolar) y Ley 1581 de 2012 (Protección de Datos Personales).',
                'statement' => "El docente de Tecnología e Informática es alertado por un estudiante sobre la existencia de un canal no oficial en una aplicación de mensajería instantánea, administrado por alumnos de grado 10°, en el cual se están difundiendo imágenes manipuladas digitalmente con herramientas de inteligencia artificial que muestran los rostros de compañeras de clase y docentes montados sobre fotografías explícitas e íntimas sin su consentimiento.\n\nFrente a este grave hecho, ¿cuál debe ser el proceder profesional y legal inmediato del docente?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Borrar inmediatamente todo el material digital en los teléfonos de los estudiantes para proteger la reputación institucional y cerrar el caso.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Expulsar de facto a los administradores del grupo sin seguir el debido proceso contemplado en el manual de convivencia de la institución.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'Activar la ruta de atención integral para la convivencia escolar, preservar las evidencias digitales y brindar acompañamiento psicosocial a las víctimas.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Minimizar el hecho catalogándolo como una broma juvenil típica de la edad y solicitar a los involucrados una disculpa verbal en el patio central.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La creación y difusión no consentida de imágenes manipuladas (deepfakes) constituye una vulneración grave al derecho a la intimidad, integridad y protección de datos de menores (Ley 1581 y Ley 1620 - Situación Tipo III). El protocolo institucional y legal exige activar la Ruta de Atención Integral, preservar adecuadamente la evidencia digital (sin revictimizar ni difundir) y remitir el caso a las autoridades competentes y comité de convivencia.\n\nAnálisis de Distractores:\n- A es incorrecta porque destruir la evidencia digital entorpece las investigaciones legales y encubre una conducta punible.\n- B es incorrecta porque viola el debido proceso constitucional y genera demandas contra el establecimiento educativo.\n- D es incorrecta porque revictimiza a las afectadas y normaliza la violencia digital de género en la escuela.",
            ],

            // =========================================================================
            // BLOQUE 4: CONOCIMIENTOS DISCIPLINARES Y COMPETENCIAS PEDAGÓGICAS (16 PREGUNTAS)
            // =========================================================================

            // --- A. Naturaleza y evolución de la tecnología e informática (3 preguntas: Q25 a Q27) ---

            // Q25 - Correcta: B
            [
                'competency_code' => 'COMP-TEC-NAT',
                'topic_code' => 'TOP-TN-01',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Componente: Naturaleza y Evolución de la Tecnología - Arquitectura de Computadores.',
                'statement' => "En el marco de la unidad de arquitectura de sistemas computacionales para educación media, un docente explica las diferencias de rendimiento entre la arquitectura clásica de Von Neumann y la arquitectura Harvard. Para ejemplificar el concepto, analiza el fenómeno conocido como el 'cuello de botella de Von Neumann' (Von Neumann Bottleneck).\n\n¿Cuál es la causa técnica fundamental de esta limitación y cómo la supera estructuralmente la arquitectura Harvard?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'La arquitectura Von Neumann separa físicamente las memorias de datos y de programa, eliminando por completo la necesidad de memoria caché en la CPU.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'La limitación ocurre porque los datos y las instrucciones compiten por el mismo bus del sistema, a diferencia de Harvard que utiliza buses separados.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'En Von Neumann la velocidad de reloj se duplica automáticamente en cada ciclo debido a la ejecución paralela e ilimitada de instrucciones complejas.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'La arquitectura Harvard impide la ejecución de programas en tiempo real porque requiere almacenar las instrucciones en medios ópticos secundarios.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: En la arquitectura Von Neumann, tanto las instrucciones del programa como los datos comparten el mismo espacio de direccionamiento y el mismo bus físico de memoria, lo que impide que la CPU lea una instrucción y transfiera un dato de forma simultánea (cuello de botella). La arquitectura Harvard supera esto al implementar memorias físicas y buses separados e independientes para instrucciones y datos, permitiendo accesos concurrentes en el mismo ciclo de instrucción (común en microcontroladores y procesadores de señales DSP).\n\nAnálisis de Distractores:\n- A es incorrecta porque atribuye a Von Neumann la característica distintiva de Harvard.\n- C es incorrecta porque inventa un paralelismo mágico de reloj que contradice la física de semiconductores.\n- D es incorrecta porque Harvard es ampliamente utilizada en sistemas de tiempo real y microcontroladores por su predictibilidad y velocidad.",
            ],

            // Q26 - Correcta: C
            [
                'competency_code' => 'COMP-TEC-NAT',
                'topic_code' => 'TOP-TN-01',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Representación de la Información y Aritmética Binaria.',
                'statement' => "Durante una práctica de laboratorio de robótica escolar, los estudiantes programan un microcontrolador de 8 bits para registrar lecturas de temperatura en una caldera pedagógica. Las variables se definen como enteros con signo en formato estándar de complemento a dos (`signed char` de 8 bits). Durante la prueba de calentamiento, el monitor serial registra lecturas ascendentes normales: ... 125 °C, 126 °C, 127 °C; pero en la siguiente medición, el sistema registra bruscamente -128 °C.\n\n¿Cuál es la explicación técnica rigurosa de este comportamiento?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Ocurre una pérdida de calibración analógica del sensor que invierte la polaridad del voltaje entregado a las entradas del convertidor ADC.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Se genera un error de precisión en punto flotante por no redondear la mantisa de acuerdo con la norma internacional de codificación IEEE 754.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'Se produce un desbordamiento aritmético (overflow) donde el patrón de bits 01111111 (+127) pasa a 10000000, que representa -128 en complemento a dos.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'El microcontrolador entra en modo de bajo consumo al sobrepasar el umbral térmico máximo, configurando en cero los registros lógicos principales.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: Un entero con signo de 8 bits en complemento a dos almacena valores en el rango $[-2^7, 2^7 - 1]$, es decir, de -128 a +127. El valor +127 se codifica en binario como `01111111`. Al sumar 1, el resultado binario es `10000000`. En la convención de complemento a dos, el bit más significativo (MSB) es el bit de signo; al activarse en `1`, este patrón representa exactamente el valor -128. Este desbordamiento aritmético (arithmetic overflow) es fundamental para enseñar los límites físicos de los tipos de datos en la informática.\n\nAnálisis de Distractores:\n- A es incorrecta porque el sensor no invierte su polaridad analógica; el salto de +127 a -128 es el síntoma inequívoco del overflow binario.\n- B es incorrecta porque la variable es un entero con signo de 8 bits (`signed char`), no un número en punto flotante IEEE 754.\n- D es incorrecta porque el modo de bajo consumo no produce lecturas de -128 en variables activas.",
            ],

            // Q27 - Correcta: A
            [
                'competency_code' => 'COMP-TEC-NAT',
                'topic_code' => 'TOP-TN-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Naturaleza y evolución: De la técnica al sistema sociotécnico.',
                'statement' => "En el proceso de actualización del Proyecto Educativo Institucional (PEI), el equipo docente debate sobre cómo fundamentar la enseñanza del área de Tecnología e Informática para no degradarla a un simple taller artesanal o a un adiestramiento en software de oficina. \n\nConforme a los referentes epistemológicos de las Orientaciones Curriculares del MEN (2022), ¿cuál es la distinción conceptual precisa entre 'técnica' y 'tecnología'?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'La tecnología trasciende el saber hacer empírico de la técnica al articular conocimientos científicos, procesos de diseño y reflexiones sobre su impacto social.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'La técnica se refiere al uso de computadores y software digital, mientras que la tecnología alude exclusivamente a la maquinaria mecánica industrial.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'La tecnología es un conjunto de herramientas físicas manuales, mientras que la técnica representa las teorías abstractas formuladas por la matemática.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'La técnica y la tecnología son conceptos equivalentes que describen la aplicación pasiva de normas operativas en entornos fabriles y escolares.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: Las Orientaciones Curriculares del MEN establecen que la técnica responde al 'saber hacer' de carácter empírico y procedimental acumulado históricamente. La tecnología, en cambio, es un campo más amplio que integra la técnica con el saber científico, la metodología proyectual de diseño, la gestión de sistemas complejos y la valoración crítica de sus consecuencias culturales, éticas y ambientales.\n\nAnálisis de Distractores:\n- B es incorrecta porque invierte y reduce los conceptos a una clasificación superficial de artefactos modernos vs antiguos.\n- C es incorrecta porque intercambia erróneamente las definiciones y reduce la tecnología a herramientas manuales.\n- D es incorrecta porque niega la distinción epistemológica central consagrada por el MEN.",
            ],

            // --- B. Uso y apropiación de la tecnología e informática (3 preguntas: Q28 a Q30) ---

            // Q28 - Correcta: D
            [
                'competency_code' => 'COMP-TEC-USO',
                'topic_code' => 'TOP-TU-01',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Redes y Telemática Escolar.',
                'statement' => "Para independizar el tráfico de la sala de cómputo del resto de la institución y evitar tormentas de difusión (broadcast), el docente de Tecnología e Informática e Ingeniero de Sistemas diseña una subred IPv4 utilizando el bloque privado `192.168.10.0/26`. En este segmento se conectarán 25 computadores de estudiantes, 2 servidores locales de contenidos pedagógicos y la interfaz del router que actúa como puerta de enlace predeterminada.\n\n¿Cuál es la máscara de subred en notación decimal punteada y cuántas direcciones IP útiles totales para hosts permite asignar esta configuración?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Máscara 255.255.255.128 con un total de 126 direcciones IP útiles disponibles para asignar a terminales y servidores de la red escolar.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Máscara 255.255.255.240 con un total de 14 direcciones IP útiles disponibles para asignar a terminales y servidores de la red escolar.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Máscara 255.255.255.0 con un total de 254 direcciones IP útiles disponibles para asignar a terminales y servidores de la red escolar.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Máscara 255.255.255.192 con un total de 62 direcciones IP útiles disponibles para asignar a terminales y servidores de la red escolar.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica:\n1. Prefijo `/26`: 26 bits en 1 y 6 bits en 0 en la porción de host ($32 - 26 = 6$).\n2. En el cuarto octeto: $11000000_2 = 128 + 64 = 192$. Por tanto, la máscara decimal punteada es `255.255.255.192`.\n3. Cantidad total de direcciones en la subred = $2^6 = 64$.\n4. Direcciones útiles para hosts = $2^6 - 2 = 64 - 2 = 62$ direcciones (se descuentan la dirección de subred `.0` y la de difusión broadcast `.63`).\n5. Puesto que la sala requiere $25 + 2 + 1 = 28$ direcciones, la subred `/26` satisface la demanda con holgura para crecimiento futuro.\n\nAnálisis de Distractores:\n- A es incorrecta porque corresponde a un prefijo `/25` (`255.255.255.128`, 126 hosts).\n- B es incorrecta porque corresponde a un prefijo `/28` (`255.255.255.240`, 14 hosts), la cual resultaría insuficiente para 28 dispositivos.\n- C es incorrecta porque corresponde al prefijo estándar de clase C `/24` (`255.255.255.0`, 254 hosts).",
            ],

            // Q29 - Correcta: B
            [
                'competency_code' => 'COMP-TEC-USO',
                'topic_code' => 'TOP-TU-02',
                'scope_type' => 'specific',
                'source_key' => 'ley1581',
                'source_reference' => 'Ley 1581 de 2012 y Estándares de Seguridad de la Información (OWASP / Criptografía).',
                'statement' => "La institución educativa va a desplegar un sistema web de seguimiento académico y consulta de notas para estudiantes y familias. Como docente de Tecnología e Ingeniero de Sistemas, se le encomienda definir el estándar de almacenamiento de credenciales de acceso (contraseñas) en la base de datos institucional para prevenir filtraciones y ataques de fuerza bruta en caso de que el archivo de base de datos sea sustraído.\n\n¿Cuál es la arquitectura criptográfica recomendada según las mejores prácticas de la industria y la normativa de protección de la información?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Encriptar las contraseñas con el algoritmo simétrico AES-256 almacenando la clave maestra en el código JavaScript del cliente web.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Emplear HTTPS con certificados TLS válidos y almacenar las contraseñas procesadas mediante una función hash robusta y salada como bcrypt o Argon2.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Aplicar una codificación en Base64 en el formulario del navegador y guardar los registros en texto plano dentro de una base de datos local cifrada.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Utilizar el algoritmo MD5 sin sal para agilizar la verificación de inicio de sesión durante las horas de tráfico simultáneo en el servidor.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: Las contraseñas nunca deben almacenarse mediante cifrado reversible (simétrico o asimétrico) ni en algoritmos obsoletos. Se deben proteger en tránsito mediante TLS/HTTPS y en reposo mediante funciones de derivación de claves o hashing unidireccional lento y resistente a ataques por fuerza bruta y tablas de arcoíris (rainbow tables), tales como `bcrypt`, `Argon2` o `PBKDF2`, las cuales incorporan una sal criptográfica (salt) única por cada usuario.\n\nAnálisis de Distractores:\n- A es incorrecta porque el cifrado reversible deja la llave expuesta en el frontend web, permitiendo descifrar todas las contraseñas.\n- C es incorrecta porque Base64 es un esquema de codificación de representación, no un algoritmo de cifrado ni de seguridad; cualquiera puede decodificarlo al instante.\n- D es incorrecta porque MD5 está computacionalmente roto desde hace décadas y carece de sal, siendo vulnerable a ataques masivos inmediatos.",
            ],

            // Q30 - Correcta: C
            [
                'competency_code' => 'COMP-TEC-USO',
                'topic_code' => 'TOP-TU-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Gestión de Sistemas Operativos y Hardware.',
                'statement' => "En los computadores de la sala de informática (equipados con 2 GB de memoria RAM física y discos mecánicos HDD), los estudiantes reportan que al abrir simultáneamente un entorno de programación y un navegador web, el equipo se congela por completo. El indicador luminoso del disco duro permanece encendido al 100% de actividad continua y el puntero del ratón apenas responde, aunque el procesador reporta un uso de CPU inferior al 15%.\n\n¿Qué fenómeno interno de la gestión de memoria del sistema operativo describe con precisión este problema y cuál es su explicación técnica?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'El microprocesador pierde sincronismo con el bus PCI Express; se soluciona formateando el disco con un sistema de archivos FAT16.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'La memoria ROM se satura de instrucciones temporales; se soluciona deshabilitando las interrupciones por hardware en la placa base.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'El sistema operativo experimenta hiperpaginación (thrashing), consumiendo casi todo su tiempo en intercambiar páginas entre la RAM y el disco.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Se genera fragmentación interna en los registros de la ALU; se soluciona aumentando la resolución de pantalla del monitor institucional.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La hiperpaginación (thrashing) ocurre cuando el conjunto de trabajo activo (working set) de los procesos en ejecución excede la capacidad de la memoria RAM física disponible. El sistema operativo se ve obligado a desalojar páginas a la memoria virtual (swap/archivo de paginación en disco) e ingresarlas de nuevo constantemente. Al ser los discos mecánicos varios órdenes de magnitud más lentos que la RAM, la cola de I/O se satura al 100% y el sistema colapsa gastando más tiempo en paginación que en computación útil.\n\nAnálisis de Distractores:\n- A es incorrecta porque no existe pérdida de sincronismo en el bus PCI Express ni FAT16 resuelve la gestión de memoria.\n- B es incorrecta porque la memoria ROM es de solo lectura y no almacena variables de ejecución del sistema operativo.\n- D es incorrecta porque la ALU maneja registros de cómputo del procesador que no sufren fragmentación de páginas ni dependen del monitor.",
            ],

            // --- C. Solución de problemas con tecnología e informática (3 preguntas: Q31 a Q33) ---

            // Q31 - Correcta: A
            [
                'competency_code' => 'COMP-TEC-SOL',
                'topic_code' => 'TOP-TS-01',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Pensamiento Computacional y Estructuras de Datos.',
                'statement' => "En el curso de profundización en programación para grado 11°, un estudiante escribe la siguiente función recursiva para calcular el n-ésimo término de la sucesión de Fibonacci:\n\n```python\ndef fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n - 1) + fibonacci(n - 2)\n```\n\nAl probar el programa en la sala de cómputo, el cálculo para \$n = 10\$ es instantáneo, pero para \$n = 45\$ el computador tarda varios minutos y para \$n = 50\$ la aplicación se bloquea. \n\n¿Cuál es la complejidad temporal asintótica de este algoritmo y qué riesgo específico de gestión de memoria produce la recursión profunda en la arquitectura del sistema?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'Su complejidad temporal es exponencial $O(2^n)$ y existe un riesgo inminente de desbordamiento de la pila de llamadas (stack overflow).'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Su complejidad temporal es logarítmica $O(\\log n)$ y genera un uso constante de la memoria heap al almacenar las variables primitivas.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Su complejidad temporal es lineal $O(n)$ y provoca una fragmentación prematura en los sectores físicos de arranque del disco de almacenamiento.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Su complejidad temporal es polinomial $O(n^2)$ y bloquea de manera permanente los puertos de comunicación serial del microcontrolador.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: La versión recursiva sin memoización genera un árbol de llamadas binario donde cada nodo se ramifica en dos subllamadas redundantes, lo que produce una complejidad temporal exponencial de orden \$O(2^n)\$ (o más precisamente \$O(\\phi^n)\$ donde \$\\phi \\approx 1.618\$). Además, cada llamada recursiva apila un marco de activación (stack frame) en la memoria de pila (call stack); para valores profundos o no controlados, esto agota la memoria asignada a la pila provocando un error fatal de desbordamiento de pila (stack overflow).\n\nAnálisis de Distractores:\n- B es incorrecta porque la complejidad logarítmica es característica de algoritmos como la búsqueda binaria, no de la recursión ramificada sin optimizar.\n- C es incorrecta porque la complejidad lineal \$O(n)\$ se obtendría mediante un bucle iterativo o recursión con memoización (programación dinámica).\n- D es incorrecta porque \$O(n^2)\$ es cuadrática y las llamadas a funciones en memoria no bloquean puertos físicos seriales.",
            ],

            // Q32 - Correcta: D
            [
                'competency_code' => 'COMP-TEC-SOL',
                'topic_code' => 'TOP-TS-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Bases de Datos Relacionales y Normalización.',
                'statement' => "Un grupo de estudiantes de media técnica diseña una base de datos relacional para el sistema de biblioteca escolar. Proponen una única tabla denominada `Prestamos` estructurada de la siguiente manera:\n`Prestamos (id_prestamo, codigo_estudiante, nombre_estudiante, grado_estudiante, isbn_libro, titulo_libro, autor_libro, fecha_prestamo)`\n\nDonde `id_prestamo` es la clave primaria. El docente explica que este diseño ocasiona redundancia masiva de datos y graves anomalías de inserción, actualización y borrado (por ejemplo, si se borra el único préstamo de un libro, se pierde toda la información del libro en la biblioteca).\n\n¿Qué formas normales viola este esquema y cómo debe refactorizarse para alcanzar la Tercera Forma Normal (3FN)?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Viola la Primera Forma Normal (1FN); se normaliza agregando múltiples columnas para cada libro que un alumno pueda solicitar a futuro.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Cumple cabalmente con 3FN porque todas las columnas corresponden a texto informativo necesario para emitir el comprobante físico de salida.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Viola la Cuarta Forma Normal (4FN); se normaliza concatenando el código del estudiante y el ISBN en un único campo alfanumérico principal.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Viola la Segunda y Tercera Forma Normal; se normaliza separando las entidades Estudiante, Libro y relacionándolas mediante claves foráneas en Prestamos.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: La tabla presenta dependencias funcionales transitivas: los atributos `nombre_estudiante` y `grado_estudiante` dependen funcionalmente de `codigo_estudiante`, y `titulo_libro` y `autor_libro` dependen de `isbn_libro`, los cuales no son la clave primaria de `Prestamos`. Esto viola la 2FN y la 3FN (un atributo no clave no debe depender de otro atributo no clave). La solución correcta de normalización es desagregar en tres tablas independientes: `Estudiantes (codigo_estudiante [PK], nombre, grado)`, `Libros (isbn_libro [PK], titulo, autor)` y `Prestamos (id_prestamo [PK], codigo_estudiante [FK], isbn_libro [FK], fecha_prestamo)`.\n\nAnálisis de Distractores:\n- A es incorrecta porque agregar columnas repetitivas violaría groseramente la Primera Forma Normal (1FN).\n- B es incorrecta porque ignora las dependencias transitivas y la redundancia evidente del modelo.\n- C es incorrecta porque concatenar claves en un solo campo alfanumérico atenta contra la atomicidad de la 1FN.",
            ],

            // Q33 - Correcta: B
            [
                'competency_code' => 'COMP-TEC-SOL',
                'topic_code' => 'TOP-TS-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Ingeniería de Software y Paradigma Orientado a Objetos (SOLID).',
                'statement' => "En el marco del desarrollo de software escolar, los estudiantes presentan el diseño de una clase denominada `BoletinNotas` que contiene los siguientes métodos:\n• `calcularPromedioPeriodo()`\n• `determinarPuestoEstudiante()`\n• `generarFormatoPDF()`\n• `guardarBoletinEnBaseDatosSQL()`\n• `enviarBoletinPorCorreoElectronico()`\n\nEl docente orienta la revisión de código aplicando los principios fundamentales del diseño orientado a objetos (principios SOLID). \n\n¿Qué principio SOLID está siendo flagrantemente vulnerado por esta clase y cuál es la refactorización arquitectónica que procede?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Viola el principio de Inversión de Dependencias (DIP); se soluciona haciendo que la clase dependa de módulos de bajo nivel en lugar de abstracciones.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Viola el principio de Responsabilidad Única (SRP); se soluciona desagregando las tareas en clases independientes para cálculo, persistencia y notificación.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Viola el principio de Abierto/Cerrado (OCP); se soluciona convirtiendo todos los métodos en estáticos para impedir que sean heredados por otras clases.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Viola el principio de Segregación de Interfaces (ISP); se soluciona unificando todas las funciones en un único archivo ejecutable monolítico.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: El Principio de Responsabilidad Única (Single Responsibility Principle - SRP) postula que una clase debe tener una, y solo una, razón para cambiar. La clase `BoletinNotas` mezcla lógica de negocio (cálculo de notas), lógica de presentación (generación de PDF), persistencia (conexión SQL) y comunicación externa (envío de correos). Cambios en la base de datos, en el diseño visual o en el servidor de correo obligarían a modificar la misma clase. La solución es separar en clases con responsabilidades delimitadas: `CalculadorNotas`, `ExportadorBoletinPDF`, `RepositorioBoletin` y `ServicioNotificacionCorreo`.\n\nAnálisis de Distractores:\n- A es incorrecta porque el principio DIP indica que los módulos de alto nivel no deben depender de los de bajo nivel, sino ambos de abstracciones.\n- C es incorrecta porque hacer métodos estáticos no implementa el principio Open/Closed y empeora el acoplamiento.\n- D es incorrecta porque el ISP trata sobre interfaces reducidas y específicas, no sobre crear archivos monolíticos.",
            ],

            // --- D. Tecnología, informática y sociedad (3 preguntas: Q34 a Q36) ---

            // Q34 - Correcta: C
            [
                'competency_code' => 'COMP-TEC-SOC',
                'topic_code' => 'TOP-TSOC-01',
                'scope_type' => 'specific',
                'source_key' => 'ley1581',
                'source_reference' => 'Ley Estatutaria 1581 de 2012, Artículo 7: Tratamiento de datos de niños, niñas y adolescentes.',
                'statement' => "Para promocionar las actividades extracurriculares del colegio y rendir cuentas a la comunidad, la coordinación propone publicar en la página web institucional de acceso libre y en la página pública de Facebook una tabla con los nombres completos, número de documento de identidad, diagnóstico médico-pedagógico y fotografías de rostro en primer plano de todos los estudiantes beneficiarios del programa de inclusión y subsidio de transporte rural escolar.\n\nConforme al marco legal colombiano establecido en la Ley Estatutaria 1581 de 2012 (Protección de Datos Personales) y el Código de la Infancia y la Adolescencia (Ley 1098 de 2006), ¿cuál es el dictamen jurídico y pedagógico correcto sobre esta propuesta?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Es plenamente legítimo porque los colegios oficiales están exentos de la ley de protección de datos al administrar fondos públicos departamentales.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Es legítimo siempre y cuando la publicación cuente con la aprobación informal y verbal de los personeros estudiantiles en el consejo de grupo.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'Es ilegítimo, pues los datos de salud son sensibles y los datos de menores están proscritos salvo interés superior y autorización de tutores legales.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Es legítimo únicamente si las fotografías se publican en baja resolución para evitar que sean indexadas por motores de búsqueda comerciales.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: La Ley 1581 de 2012 prohíbe de manera perentoria el tratamiento de datos personales de niños, niñas y adolescentes, salvo que responda al interés superior de los mismos y se respeten sus derechos prevalentes. Además, los datos de salud (diagnósticos médicos) son clasificados como 'datos sensibles'. Publicar libremente listas públicas con nombres, cédulas, diagnósticos de discapacidad y fotografías vulnera la privacidad, intimidad y seguridad de los menores, exponiéndolos a discriminación y riesgos digitales graves.\n\nAnálisis de Distractores:\n- A es incorrecta porque las entidades públicas e instituciones educativas no están exentas del régimen de Habeas Data; son responsables de tratamiento.\n- B es incorrecta porque el personero estudiantil carece de personería jurídica para autorizar el tratamiento de datos sensibles de sus compañeros; se requiere consentimiento explícito e informado de los representantes legales.\n- D es incorrecta porque bajar la resolución visual no mitiga la ilegalidad de difundir identidades y diagnósticos sensibles.",
            ],

            // Q35 - Correcta: A
            [
                'competency_code' => 'COMP-TEC-SOC',
                'topic_code' => 'TOP-TSOC-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Ética de la Inteligencia Artificial y Sesgos Algorítmicos.',
                'statement' => "Una secretaría de educación departamental planea implementar un modelo de Inteligencia Artificial basado en aprendizaje automático supervisado (Machine Learning) para clasificar a los estudiantes de 9° y asignar automáticamente cupos prioritarios en programas de media técnica con mayor salida laboral. El algoritmo fue entrenado con bases de datos históricas de los últimos diez años, en las cuales las comunidades rurales e indígenas registraban altas tasas de inasistencia y bajo rendimiento formal debido a factores de pobreza multidimensional, desplazamiento forzado y carencia de conectividad.\n\nDesde el enfoque de la ética algorítmica y la justicia social en tecnología educativa, ¿cuál es el principal riesgo sistemático que presenta este modelo predictivo?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'El algoritmo perpetuará y amplificará los sesgos históricos de exclusión, penalizando injustamente a los grupos vulnerables mediante falsos positivos.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'El sistema demandará servidores con unidades GPU de última generación que consumirán excesiva energía eléctrica en la sede administrativa.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'El modelo se volverá completamente inoperante porque los algoritmos de clasificación estadística no admiten variables sociodemográficas ordinales.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Los estudiantes beneficiarios experimentarán un aumento desmedido en sus notas al recibir tutorías automatizadas sin supervisión presencial.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: Los modelos de machine learning entrenados con datos históricos no son neutros: aprenden y replican los patrones y asimetrías del pasado. Al alimentar el algoritmo con datos donde los grupos vulnerables (indígenas y campesinos) tuvieron menos oportunidades debido a la marginación histórica, el modelo catalogará erróneamente a estos estudiantes como perfiles de 'bajo potencial' o 'alto riesgo', reproduciendo y profundizando la exclusión social bajo un velo de pretendida objetividad matemática (sesgo de confirmación algorítmica).\n\nAnálisis de Distractores:\n- B es incorrecta porque el consumo de energía de los servidores es un aspecto técnico menor frente al riesgo ético de segregación humana.\n- C es incorrecta porque los algoritmos de machine learning procesan perfectamente variables sociodemográficas ordinales y categóricas.\n- D es incorrecta porque el sistema planteado es de clasificación y asignación de cupos, no de tutorías pedagógicas personalizadas.",
            ],

            // Q36 - Correcta: D
            [
                'competency_code' => 'COMP-TEC-SOC',
                'topic_code' => 'TOP-TSOC-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Sostenibilidad, RAEE y Economía Circular.',
                'statement' => "La institución educativa genera anualmente decenas de piezas electrónicas inservibles (baterías de ácido-plomo de UPS, tubos fluorescentes de monitores antiguos, placas de circuito impreso y cartuchos de tóner). El docente de Tecnología e Informática es invitado a articular las actividades del área con el Proyecto Ambiental Escolar (PRAE) para abordar la problemática de los Residuos de Aparatos Eléctricos y Electrónicos (RAEE).\n\n¿Cuál es la estrategia pedagógica más coherente con el componente 'Tecnología y Sociedad' para abordar esta problemática con los estudiantes?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Prohibir el uso de cualquier dispositivo a batería dentro de la institución para anular la generación de residuos tecnológicos en el año escolar.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Depositar las baterías y monitores en desuso en el relleno sanitario local junto con los residuos orgánicos de la cafetería escolar.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Ordenar a los estudiantes que compren únicamente equipos de marcas que no fabriquen sus piezas en países con baja regulación ambiental.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Diseñar una unidad sobre el ciclo de vida de los artefactos, evaluando el impacto de la obsolescencia y liderando campañas de economía circular.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: El componente curricular de 'Tecnología y Sociedad' busca que los estudiantes comprendan el ciclo de vida integral de los productos tecnológicos (extracción de materias primas, manufactura, uso y disposición final), reconozcan el impacto ecotoxicológico de metales pesados como plomo, mercurio y cadmio, y desarrollen competencias ciudadanas mediante iniciativas de economía circular, reducción, reacondicionamiento y canalización hacia gestores autorizados de RAEE.\n\nAnálisis de Distractores:\n- A es incorrecta porque prohibir dispositivos es una medida ilusa y retrógrada que no enseña gestión ambiental responsable.\n- B es incorrecta porque mezclar RAEE con basura común lixivia metales pesados en suelos y mantos freáticos, configurando una infracción ambiental grave.\n- C es incorrecta porque traslada la responsabilidad a exigencias comerciales individuales inviables para las familias.",
            ],

            // --- E. Competencias pedagógicas y didácticas (4 preguntas: Q37 a Q40) ---

            // Q37 - Correcta: A
            [
                'competency_code' => 'COMP-PED-DID',
                'topic_code' => 'TOP-PD-01',
                'scope_type' => 'specific',
                'source_key' => 'decreto1290',
                'source_reference' => 'Decreto 1290 de 2009, Artículos 3 y 4: Propósitos de la evaluación formativa y el SIEE.',
                'statement' => "En una reunión de área, un docente de Tecnología e Informática expone que para calificar a sus estudiantes de grado 9° aplica un único examen teórico escrito de 20 preguntas al final del periodo académico con un peso del 100% de la nota definitiva, argumentando que este método es el único 'objetivo, imparcial y eficiente' para atender a los 40 estudiantes por grupo y evitar reclamos sobre calificaciones subjetivas.\n\nDesde el marco normativo del Decreto 1290 de 2009 y los principios pedagógicos de la evaluación formativa, ¿cuál es el cuestionamiento fundamental que descalifica esta práctica docente?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => true, 'text' => 'Reduce la evaluación a una función sumativa y punitiva, desconociendo el carácter continuo, procesual y formativo que orienta el aprendizaje del área.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Viola el decreto porque en Colombia está estrictamente prohibido aplicar pruebas de selección múltiple en las instituciones del sector oficial.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Es inadecuada únicamente porque el número de preguntas de una prueba final no puede ser inferior a cien para considerarse estadísticamente válida.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Carece de validez porque el SIEE exige que el 80% de la calificación final corresponda a la autoevaluación actitudinal de los estudiantes.'],
                ],
                'explanation' => "Respuesta correcta: A.\n\nJustificación Técnica y Pedagógica: El Decreto 1290 de 2009 define la evaluación del aprendizaje de los estudiantes como un proceso continuo, formativo, integral y participativo orientado a identificar avances, dificultades y diseñar acompañamientos pedagógicos oportunos. Reducir la evaluación a un examen único sumativo del 100% desconoce el proceso de aprendizaje, anula la retroalimentación, ignora la naturaleza práctica del área y viola el mandato de brindar oportunidades de mejoramiento continuo durante el periodo escolar.\n\nAnálisis de Distractores:\n- B es incorrecta porque la ley no prohíbe las pruebas de opción múltiple; lo que cuestiona es su uso exclusivo y excluyente.\n- C es incorrecta porque el número de ítems no subsana la naturaleza sumativa y desarticulada del instrumento.\n- D es incorrecta porque la autoevaluación es un componente formativo complementario, pero no existe una exigencia normativa de que pese el 80%.",
            ],

            // Q38 - Correcta: C
            [
                'competency_code' => 'COMP-PED-DID',
                'topic_code' => 'TOP-PD-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Orientaciones Curriculares MEN 2022, Metodologías Activas: Aprendizaje Basado en Proyectos (ABP).',
                'statement' => "Un docente de Tecnología e Informática en un municipio cafetero del departamento del Cauca busca diseñar una unidad didáctica para grado 8° bajo la metodología de Aprendizaje Basado en Proyectos (ABP), orientada a desarrollar el componente curricular de 'Solución de problemas con tecnología'.\n\n¿Cuál de las siguientes secuencias didácticas implementa con mayor rigor y coherencia el enfoque de ABP en el contexto descrito?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Dictar 10 semanas de teoría sobre la historia de la agricultura, pedir un ensayo individual y realizar una prueba escrita de memorización de términos.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Comprar un kit comercial de robótica preensamblado, hacer que los estudiantes sigan el manual de instrucciones y exhibirlo en la semana cultural.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => true, 'text' => 'Identificar con la comunidad una necesidad en el beneficio del café, diseñar prototipos con recursos locales, probarlos y evaluar su impacto.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Descargar un software simulador de granjas virtuales en los computadores y calificar a los alumnos por la cantidad de puntos acumulados en el juego.'],
                ],
                'explanation' => "Respuesta correcta: C.\n\nJustificación Técnica y Pedagógica: El Aprendizaje Basado en Proyectos (ABP) en tecnología e informática se fundamenta en: 1) una pregunta o desafío desafiante del mundo real y contextualizado; 2) investigación activa y formulación de requisitos; 3) diseño iterativo y modelado de soluciones tecnológicas; 4) prototipado y experimentación con recursos accesibles; y 5) evaluación formativa del impacto social y funcional del artefacto o sistema. Resolver un problema real del secado o despulpe del café local materializa plenamente estos principios.\n\nAnálisis de Distractores:\n- A es incorrecta porque representa la enseñanza tradicional transmisiva pasiva.\n- B es incorrecta porque seguir un manual prediseñado es una actividad mecánica de ensamblaje que carece de resolución de problemas e indagación.\n- D es incorrecta porque la gamificación en un simulador descontextualizado no constituye un proyecto situado de ingeniería comunitaria.",
            ],

            // Q39 - Correcta: D
            [
                'competency_code' => 'COMP-PED-DID',
                'topic_code' => 'TOP-PD-02',
                'scope_type' => 'specific',
                'source_key' => 'orientaciones',
                'source_reference' => 'Decreto 1421 de 2017 (Inclusión Escolar) y Pautas DUA / PIAR.',
                'statement' => "En el grado 7° está matriculado un estudiante con baja visión severa (discapacidad visual moderada a grave). En el plan curricular del área se tiene programada la unidad de introducción a la algoritmia y pensamiento computacional mediante entornos visuales de programación por bloques. El docente debe realizar los ajustes necesarios conforme al Diseño Universal para el Aprendizaje (DUA) y el Plan Individual de Ajustes Razonables (PIAR - Decreto 1421 de 2017).\n\n¿Cuál es la estrategia pedagógica y tecnológica más inclusiva y pertinente para garantizar la participación efectiva de este estudiante?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Exonerar al estudiante del área de Tecnología e Informática y enviarlo a la biblioteca municipal mientras el resto del curso asiste al laboratorio.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => false, 'text' => 'Asignarle un compañero tutor para que realice la totalidad de los proyectos en la pantalla mientras el estudiante con baja visión solo escucha.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Exigirle que memorice la sintaxis del código leyendo un texto impreso convencional con ayuda de una lupa manual en horario extracurricular.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => true, 'text' => 'Emplear entornos accesibles con lectores de pantalla, síntesis de voz, kits táctiles de programación tangible y múltiples formas de representación.'],
                ],
                'explanation' => "Respuesta correcta: D.\n\nJustificación Técnica y Pedagógica: El Decreto 1421 de 2017 prohíbe la segregación o exclusión de estudiantes con discapacidad. El DUA propone múltiples formas de representación, acción y expresión. Dado que los entornos de bloques puramente gráficos suelen ser inaccesibles para lectores de pantalla estándar, la respuesta idónea articula: herramientas accesibles (software adaptado con alto contraste y síntesis de voz), lenguajes textuales compatibles con lectores de pantalla, o programación tangible manipulativa (bloques físicos táctiles con sensores/audio), permitiendo al educando construir pensamiento computacional en igualdad de condiciones.\n\nAnálisis de Distractores:\n- A es incorrecta porque la exoneración y expulsión del aula es un acto discriminatorio violatorio del derecho a la educación.\n- B es incorrecta porque condena al estudiante a un rol pasivo de espectador dependiente, anulando su agencia cognoscitiva.\n- C es incorrecta porque desconoce las ayudas tecnológicas accesibles e impone una carga memorística estéril.",
            ],

            // Q40 - Correcta: B
            [
                'competency_code' => 'COMP-PED-DID',
                'topic_code' => 'TOP-PD-01',
                'scope_type' => 'specific',
                'source_key' => 'manual',
                'source_reference' => 'Resolución 003842 de 2022, Funciones del Docente de Aula: Actividades de Apoyo y Nivelación Pedagógica.',
                'statement' => "Al cierre del segundo periodo académico, la Comisión de Evaluación y Promoción identifica que 15 estudiantes de grado 9° obtuvieron Desempeño Bajo en el área de Tecnología e Informática debido a dificultades persistentes en el modelado algorítmico y el diseño modular de soluciones. Conforme a las funciones específicas del docente de área establecidas en el Manual de Funciones (Resolución 003842 de 2022) y las directrices del SIEE institucional, el docente debe plantear e implementar actividades de apoyo y nivelación.\n\n¿Cuál de las siguientes acciones materializa con mayor fidelidad la función formativa de nivelación pedagógica?",
                'options' => [
                    ['label' => 'A', 'order' => 1, 'is_correct' => false, 'text' => 'Asignar una plana de 50 algoritmos copiados de un libro para entregar el primer día del siguiente periodo sin ninguna retroalimentación docente.'],
                    ['label' => 'B', 'order' => 2, 'is_correct' => true, 'text' => 'Diagnosticar las barreras conceptuales específicas, diseñar talleres contextualizados con andamiaje didáctico y revaluar formativamente los aprendizajes.'],
                    ['label' => 'C', 'order' => 3, 'is_correct' => false, 'text' => 'Repetir exactamente el mismo examen reprobado en una fecha extraordinaria sin ofrecer explicaciones adicionales ni espacios de tutoría guiada.'],
                    ['label' => 'D', 'order' => 4, 'is_correct' => false, 'text' => 'Promediar la nota deficiente con una tarea de aseo en la sala de sistemas para permitir que los estudiantes alcancen la calificación mínima aprobatoria.'],
                ],
                'explanation' => "Respuesta correcta: B.\n\nJustificación Técnica y Pedagógica: Las actividades de apoyo y nivelación pedagógica no son castigos mecánicos ni trámites administrativos. Su función es eminentemente didáctica: identificar con precisión qué obstáculos cognitivos impidieron el aprendizaje, brindar un nuevo andamiaje pedagógico (explicaciones alternativas, modelado guiado, actividades graduales de menor a mayor complejidad) y permitir que el estudiante demuestre el dominio de las competencias mediante una revaluación formativa.\n\nAnálisis de Distractores:\n- A es incorrecta porque copiar planas es una práctica punitiva y pedagógicamente inútil que no genera aprendizaje comprensivo.\n- C es incorrecta porque si no se modifican las estrategias de enseñanza, repetir la misma prueba reproducirá el mismo fracaso.\n- D es incorrecta porque distorsiona la evaluación académica mezclándola con tareas operativas no relacionadas con los desempeños curriculares.",
            ],
        ];
    }
}
