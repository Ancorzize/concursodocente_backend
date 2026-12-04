# Modelo Conceptual y Relacional de Datos — CONCURSO DOCENTE

> **Alcance de este documento**: Define el modelo conceptual y relacional definitivo para **PostgreSQL 15+** con enfoque multiperfil y multiconvocatoria CNSC, incluyendo entidades, tablas pivote, relaciones, cardinalidades, nulabilidad explícita (`NOT NULL` / `nullable`), claves primarias/foráneas compuestas (con reglas para `MATCH SIMPLE`), restricciones `UNIQUE` y `CHECK`, índices de integridad y rendimiento, trazabilidad documental contextual, aislamiento multiusuario y conservación histórica autosuficiente. No incluye sentencias SQL ejecutables ni archivos de migración.

---

## 1. Visión general del modelo

La plataforma utiliza una **única base de datos relacional en PostgreSQL** compartida por todos los usuarios, convocatorias y perfiles docentes. El modelo se organiza en cuatro dominios:

1. **Identidad y acceso**: Usuarios, roles (`ADMIN`, `STUDENT`), asignación `user_roles` y sesiones SPA.
2. **Convocatorias CNSC, empleos docentes, estructura evaluativa por empleo, perfiles de preparación y vigencia normativa (compartido)**: Procesos de selección, empleos (OPEC), pruebas y componentes configurables por empleo, perfiles de preparación y fuentes oficiales con vigencia y sustitución contextual.
3. **Catálogo académico y banco de preguntas (compartido y reutilizable)**: Competencias, jerarquía de temas y subtemas (máximo 3 niveles), asignación explícita de temas y contenidos a perfiles (`profile_topics`, `content_preparation_profiles`), contenidos en Markdown con adjuntos privados (PDF e imágenes, límite configurable de 20 MB) y banco de preguntas de selección única con trazabilidad explícita y versionado.
4. **Actividad, evaluación y progreso (personal)**: Inscripción del estudiante a uno o varios perfiles de preparación, intentos diferenciados (práctica libre vs. simulacro formal), respuestas con *snapshot* autosuficiente, evaluaciones (resumidas para práctica libre y completas para simulacros formales) y progreso independiente por usuario y perfil.

---

## 2. Decisiones técnicas y funcionales consolidadas

| # | Decisión | Definición aprobada |
| :--- | :--- | :--- |
| 1 | **Pruebas y componentes por empleo docente** | `assessment_tests` y `assessment_components` definen el catálogo por convocatoria; **`teaching_position_tests`** y **`teaching_position_components`** definen las reglas efectivas por cada empleo OPEC, con FKs compuestas `NOT NULL` garantizando pertenencia a la misma convocatoria y prueba. |
| 2 | **Empleos (OPEC) ↔ Perfiles de preparación** | Relación **`N:M`** mediante `preparation_profile_positions`, permitiendo perfiles exclusivos (`1:1`) o compartidos cuando múltiples OPEC poseen referentes oficiales equivalentes. |
| 3 | **Temario explícito por perfil** | **`profile_topics`** (`preparation_profiles` ↔ `topics`) y **`content_preparation_profiles`** (`contents` ↔ `preparation_profiles`) determinan inequívocamente qué temas y contenidos integran cada perfil. `user_progress` valida pertenencia mediante FK compuesta hacia `content_preparation_profiles`. |
| 4 | **Trazabilidad de preguntas y múltiples componentes** | `questions` guarda su clasificación curricular intrínseca (`competency_id`, `topic_id` con FK compuesta). `question_preparation_profiles`, `question_contexts` y `question_sources` permiten asociar una pregunta a varios perfiles, componentes, convocatorias, empleos y fuentes oficiales sin duplicados exactos. |
| 5 | **Preguntas de selección única** | El banco inicial soporta únicamente preguntas de selección única con exactamente una opción correcta activa, protegida por índice único parcial en `question_options` + validación transaccional de existencia en Laravel. |
| 6 | **Integridad de simulacros, intentos y evaluaciones** | `simulations` valida pertenencia perfil–empleo (`preparation_profile_positions`) y empleo–prueba (`teaching_position_tests`) cuando se indiquen, permitiendo simulacros generales sin OPEC. `attempts` exige coincidencia de perfil con `simulations` y pertenencia a `user_preparation_profiles`; `attempt_answers` exige que `selected_option_id` pertenezca a `question_id`; `evaluations` exige coherencia `attempt_type` ↔ `evaluation_mode`. |
| 7 | **Temas y subtemas** | Jerarquía autorreferenciada en `topics` (`parent_id` nullable → `topics.id`), con **`depth` máximo de 3 niveles**, `display_order` y validación anti-ciclos y de misma competencia. |
| 8 | **Versionado y *snapshots* autosuficientes** | Borrado lógico (`is_active` / `deleted_at`) + `version` incremental en `questions` + **instantánea autosuficiente (`jsonb`)** en `attempt_answers` (`question_snapshot`, `selected_option_snapshot`) y en `evaluations` (`rules_snapshot` + `evaluation_breakdowns`). |
| 9 | **Fuentes oficiales y sustitución normativa unificada** | `official_sources` es un catálogo documental puro (sin `is_current` global ni `supersedes_source_id`). Toda vigencia y sustitución normativa se centraliza exclusivamente en **`official_source_scopes`** (`status`, `effective_from`, `effective_until`, `superseded_by_source_id`) sin extensión `btree_gist`. |
| 10 | **Unicidad con `deleted_at` y columnas `NULL`** | Códigos históricos (`selection_processes.code`, `opec_code`, `preparation_profiles.code`, `competencies.code`, `assessment_tests.code`, `assessment_components.code`, `topics.code`) conservan unicidad histórica permanente; `contents.slug` y `question_options.label` usan índices únicos parciales `WHERE deleted_at IS NULL`. Las claves únicas con columnas `NULL` se implementan mediante **pares/grupos de índices únicos parciales**. |

---

## 3. Entidades principales, nulabilidad, claves y restricciones

### 3.1. Identidad y acceso *(implementado en Fase 2)*

- **`users`**: `id` (PK, `NOT NULL`), `name` (`NOT NULL`), `email` (`NOT NULL`, `UNIQUE`), `password` (`NOT NULL`, hash), `email_verified_at` (`nullable`), `is_active` (`boolean`, `NOT NULL`, default `true`), `remember_token` (`nullable`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
- **`roles`**: `id` (PK, `NOT NULL`), `name` (`NOT NULL`), `code` (`NOT NULL`, `UNIQUE`: `ADMIN`, `STUDENT`), `description` (`nullable`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
- **`user_roles`** *(pivote `N:M`)*: `user_id` (`NOT NULL`, FK → `users.id`, `ON DELETE CASCADE`), `role_id` (`NOT NULL`, FK → `roles.id`, `ON DELETE CASCADE`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`). **PK compuesta**: `(user_id, role_id)`. *(Prioridad efectiva aprobada: `ADMIN` sobre `STUDENT` cuando un usuario posee ambos roles).*
- **`sessions`**: Sesiones SPA gestionadas por Laravel/Sanctum.

### 3.2. Convocatorias, empleos, estructura evaluativa por empleo y fuentes oficiales (compartido)

- **`selection_processes` (Convocatorias CNSC)**:
  - `id` (PK, `NOT NULL`), `code` (`NOT NULL`, `UNIQUE` histórico permanente), `name` (`NOT NULL`), `issuing_entity` (`NOT NULL`), `year` (`smallint`, `NOT NULL`), `description` (`nullable`), `schedule_summary` (`nullable`), `status` (`NOT NULL`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
- **`teaching_positions` (Empleos docentes / OPEC)**:
  - `id` (PK, `NOT NULL`), `selection_process_id` (`NOT NULL`, FK → `selection_processes.id`, `ON DELETE RESTRICT`), `opec_code` (`NOT NULL`), `title` (`NOT NULL`), `education_level` (`NOT NULL`), `knowledge_area` (`NOT NULL`), `education_requirements` (`nullable`), `experience_requirements` (`nullable`), `functions_summary` (`nullable`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**: `UNIQUE (selection_process_id, opec_code)` *(unicidad histórica permanente)*; clave candidata `UNIQUE (id, selection_process_id)`.
- **`assessment_tests` (Catálogo de pruebas de una convocatoria)**:
  - `id` (PK, `NOT NULL`), `selection_process_id` (`NOT NULL`, FK → `selection_processes.id`, `ON DELETE RESTRICT`), `code` (`NOT NULL`), `name` (`NOT NULL`), `description` (`nullable`), `display_order` (`integer`, `NOT NULL`, default `0`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**: `UNIQUE (selection_process_id, code)` *(unicidad histórica permanente)*; clave candidata `UNIQUE (id, selection_process_id)`.
  - *Referencia ilustrativa 2026 (no fija en código)*: Aptitudes y competencias básicas, Prueba psicotécnica, Valoración de antecedentes, Entrevista cuando corresponda.
- **`assessment_components` (Catálogo de componentes de una prueba)**:
  - `id` (PK, `NOT NULL`), `selection_process_id` (`NOT NULL`), `assessment_test_id` (`NOT NULL`), `code` (`NOT NULL`), `name` (`NOT NULL`), `scope_type` (`NOT NULL`: `common` \| `specific`), `display_order` (`integer`, `NOT NULL`, default `0`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**:
    - FK compuesta `NOT NULL`: `(assessment_test_id, selection_process_id)` → `assessment_tests(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - `UNIQUE (assessment_test_id, code)` *(unicidad histórica permanente)*; claves candidatas `UNIQUE (id, assessment_test_id)` y `UNIQUE (id, selection_process_id)`.
    - `CHECK (scope_type IN ('common', 'specific'))`.
  - *Referencia ilustrativa 2026 (no fija en código)*: Lectura crítica, Razonamiento cuantitativo, Competencias blandas, Conocimientos disciplinares y competencias pedagógicas.
- **`teaching_position_tests` (Reglas de pruebas configuradas por empleo docente)**:
  - `id` (PK, `NOT NULL`), `selection_process_id` (`NOT NULL`), `teaching_position_id` (`NOT NULL`), `assessment_test_id` (`NOT NULL`), `official_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `nature` (`NOT NULL`: `eliminatory` \| `classificatory`), `weight_percentage` (`nullable`, decimal), `minimum_passing_score` (`nullable`, decimal), `is_required` (`boolean`, `NOT NULL`, default `true`), `display_order` (`integer`, `NOT NULL`, default `0`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**:
    - FK compuesta `NOT NULL`: `(teaching_position_id, selection_process_id)` → `teaching_positions(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - FK compuesta `NOT NULL`: `(assessment_test_id, selection_process_id)` → `assessment_tests(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - `UNIQUE (teaching_position_id, assessment_test_id)` *(clave candidata referenciada por `simulations`)*; clave candidata `UNIQUE (id, assessment_test_id)`.
    - `CHECK (nature IN ('eliminatory', 'classificatory'))`, `CHECK (weight_percentage IS NULL OR (weight_percentage >= 0 AND weight_percentage <= 100))`, `CHECK (minimum_passing_score IS NULL OR minimum_passing_score >= 0)`.
    - **Trazabilidad normativa**: cuando `official_source_id IS NOT NULL`, el servicio transaccional en Laravel valida contra `official_source_scopes` que dicha fuente corresponda a la misma `selection_process_id` (con `teaching_position_id IS NULL` —alcance de convocatoria— o igual al `teaching_position_id` del registro).
- **`teaching_position_components` (Reglas de componentes configuradas por prueba y empleo docente)**:
  - `id` (PK, `NOT NULL`), `teaching_position_test_id` (`NOT NULL`), `assessment_test_id` (`NOT NULL`), `assessment_component_id` (`NOT NULL`), `official_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `weight_percentage` (`nullable`, decimal), `minimum_passing_score` (`nullable`, decimal), `display_order` (`integer`, `NOT NULL`, default `0`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**:
    - FK compuesta `NOT NULL`: `(teaching_position_test_id, assessment_test_id)` → `teaching_position_tests(id, assessment_test_id)` (`ON DELETE RESTRICT`).
    - FK compuesta `NOT NULL`: `(assessment_component_id, assessment_test_id)` → `assessment_components(id, assessment_test_id)` (`ON DELETE RESTRICT`).
    - `UNIQUE (teaching_position_test_id, assessment_component_id)`.
    - `CHECK (weight_percentage IS NULL OR (weight_percentage >= 0 AND weight_percentage <= 100))`, `CHECK (minimum_passing_score IS NULL OR minimum_passing_score >= 0)`.
    - **Trazabilidad normativa**: cuando `official_source_id IS NOT NULL`, validación transaccional en Laravel contra `official_source_scopes` para la convocatoria y empleo del `teaching_position_test` padre.
- **`preparation_profiles` (Perfiles de preparación)**:
  - `id` (PK, `NOT NULL`), `code` (`NOT NULL`, `UNIQUE` histórico permanente), `name` (`NOT NULL`), `knowledge_area` (`NOT NULL`), `education_level` (`NOT NULL`), `description` (`nullable`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
- **`preparation_profile_positions`** *(pivote `N:M`)*:
  - `preparation_profile_id` (`NOT NULL`, FK → `preparation_profiles.id`, `ON DELETE RESTRICT`), `teaching_position_id` (`NOT NULL`, FK → `teaching_positions.id`, `ON DELETE RESTRICT`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **PK compuesta**: `(preparation_profile_id, teaching_position_id)` *(referenciada por FK compuesta desde `simulations`)*.
- **`official_sources` (Catálogo documental oficial — identidad normativa inmutable)**:
  - `id` (PK, `NOT NULL`), `title` (`NOT NULL`), `document_type` (`NOT NULL`: `agreement` \| `technical_annex` \| `addendum` \| `amendment` \| `orientation_guide` \| `curricular_reference`), `issuing_entity` (`NOT NULL`), `document_number` (`nullable`), `document_year` (`nullable`, smallint), `reference_url` (`nullable`), `published_at` (`nullable`, date), `version_label` (`NOT NULL`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**: `CHECK (document_type IN ('agreement', 'technical_annex', 'addendum', 'amendment', 'orientation_guide', 'curricular_reference'))`. **No posee `is_current` global ni `supersedes_source_id`**; toda vigencia y sustitución normativa se gestiona exclusivamente en `official_source_scopes`.
- **`official_source_scopes` (Vigencia y sustitución normativa contextual por convocatoria y empleo)**:
  - `id` (PK, `NOT NULL`), `official_source_id` (`NOT NULL`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `selection_process_id` (`NOT NULL`, FK simple → `selection_processes.id`, `ON DELETE RESTRICT`), `teaching_position_id` (`nullable`: `NULL` = toda la convocatoria; con valor = OPEC específico), `status` (`NOT NULL`: `active` \| `superseded` \| `revoked`), `effective_from` (`date`, `NOT NULL`), `effective_until` (`nullable`, `date`), `superseded_by_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `notes` (`nullable`, text), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - FK simple obligatoria `selection_process_id` → `selection_processes.id` (`ON DELETE RESTRICT`).
    - FK compuesta (`MATCH SIMPLE`): `(teaching_position_id, selection_process_id)` → `teaching_positions(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - `CHECK (status IN ('active', 'superseded', 'revoked'))`.
    - `CHECK (effective_until IS NULL OR effective_until >= effective_from)`.
    - `CHECK (superseded_by_source_id IS NULL OR superseded_by_source_id <> official_source_id)`.
    - `CHECK ((status = 'superseded' AND superseded_by_source_id IS NOT NULL AND effective_until IS NOT NULL) OR (status = 'revoked' AND superseded_by_source_id IS NULL AND effective_until IS NOT NULL) OR (status = 'active' AND superseded_by_source_id IS NULL))`.
    - **Índices únicos parciales (sin `btree_gist`)**:
      - `UNIQUE (official_source_id, selection_process_id) WHERE status = 'active' AND teaching_position_id IS NULL`
      - `UNIQUE (official_source_id, selection_process_id, teaching_position_id) WHERE status = 'active' AND teaching_position_id IS NOT NULL`
    - **Concurrencia, solapamientos y ciclos**: toda alta, modificación de fechas o sustitución se ejecuta en transacción con bloqueo pesimista sobre el alcance (`SELECT ... FOR UPDATE` sobre `selection_processes`/`teaching_positions` o `pg_advisory_xact_lock` por alcance) para impedir condiciones de carrera, evitar solapamientos incompatibles por alcance y tipo documental, validar ausencia de ciclos indirectos (`WITH RECURSIVE` sobre `superseded_by_source_id`) y cerrar atómicamente el registro sustituido.

### 3.3. Catálogo académico y banco de preguntas (compartido y reutilizable)

- **`competencies`**:
  - `id` (PK, `NOT NULL`), `code` (`NOT NULL`, `UNIQUE` histórico permanente), `name` (`NOT NULL`), `description` (`nullable`), `scope_type` (`NOT NULL`: `common` \| `pedagogical_shared` \| `disciplinary_specific`), `official_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**: `CHECK (scope_type IN ('common', 'pedagogical_shared', 'disciplinary_specific'))`.
- **`profile_components`** *(pivote `N:M`)*:
  - `preparation_profile_id` (`NOT NULL`, FK → `preparation_profiles.id`, `ON DELETE RESTRICT`), `assessment_component_id` (`NOT NULL`, FK → `assessment_components.id`, `ON DELETE RESTRICT`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`). **PK compuesta**: `(preparation_profile_id, assessment_component_id)`.
- **`profile_competencies`** *(pivote `N:M`)*:
  - `preparation_profile_id` (`NOT NULL`, FK → `preparation_profiles.id`, `ON DELETE RESTRICT`), `competency_id` (`NOT NULL`, FK → `competencies.id`, `ON DELETE RESTRICT`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`). **PK compuesta**: `(preparation_profile_id, competency_id)`.
- **`topics` (Temas y subtemas jerárquicos — máximo 3 niveles)**:
  - `id` (PK, `NOT NULL`), `competency_id` (`NOT NULL`, FK simple → `competencies.id`, `ON DELETE RESTRICT`), `parent_id` (`nullable`), `depth` (`smallint`, `NOT NULL`, default `1`), `code` (`NOT NULL`), `name` (`NOT NULL`), `description` (`nullable`), `display_order` (`integer`, `NOT NULL`, default `0`), `official_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones en PostgreSQL**:
    - `UNIQUE (competency_id, code)` *(unicidad histórica permanente)*; clave candidata `UNIQUE (id, competency_id)`.
    - FK compuesta (`MATCH SIMPLE`): `(parent_id, competency_id)` → `topics(id, competency_id)` (`ON DELETE RESTRICT`, garantiza igual competencia entre padre e hijo).
    - `CHECK (depth BETWEEN 1 AND 3)`.
    - `CHECK ((parent_id IS NULL AND depth = 1) OR (parent_id IS NOT NULL AND depth > 1))`.
    - `CHECK (parent_id IS NULL OR parent_id <> id)`.
  - **Garantías complementarias en Laravel**: cálculo transaccional obligatorio de `depth = parent.depth + 1` bajo bloqueo (`SELECT ... FOR UPDATE`), validación `new_depth + altura_subárbol <= 3` en movimientos y detección de ciclos indirectos (`WITH RECURSIVE`).
- **`profile_topics`** *(pivote `N:M` — temario explícito por perfil)*:
  - `preparation_profile_id` (`NOT NULL`, FK → `preparation_profiles.id`, `ON DELETE RESTRICT`), `topic_id` (`NOT NULL`, FK → `topics.id`, `ON DELETE RESTRICT`), `display_order` (`integer`, `NOT NULL`, default `0`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **PK compuesta**: `(preparation_profile_id, topic_id)`.
  - Validación transaccional en Laravel: la competencia del tema (`topics.competency_id`) debe pertenecer a `profile_competencies` de ese perfil.
- **`contents` (Contenidos en Markdown)**:
  - `id` (PK, `NOT NULL`), `topic_id` (`NOT NULL`, FK → `topics.id`, `ON DELETE RESTRICT`), `title` (`NOT NULL`), `slug` (`NOT NULL`), `content_type` (`NOT NULL`: `official_reference` \| `study_guide` \| `summary` \| `example`), `scope_type` (`NOT NULL`: `common` \| `specific`), `body_markdown` (`text`, `NOT NULL`), `official_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `is_published` (`boolean`, `NOT NULL`, default `false`), `display_order` (`integer`, `NOT NULL`, default `0`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**:
    - Índice único parcial reutilizable tras borrado lógico: `UNIQUE (topic_id, slug) WHERE deleted_at IS NULL`.
    - `CHECK (content_type IN ('official_reference', 'study_guide', 'summary', 'example'))`; `CHECK (scope_type IN ('common', 'specific'))`.
- **`content_preparation_profiles`** *(pivote `N:M` — asignación explícita de contenidos a perfiles)*:
  - `content_id` (`NOT NULL`, FK → `contents.id`, `ON DELETE RESTRICT`), `preparation_profile_id` (`NOT NULL`, FK → `preparation_profiles.id`, `ON DELETE RESTRICT`), `display_order` (`integer`, `NOT NULL`, default `0`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **PK compuesta**: `(content_id, preparation_profile_id)` *(referenciada por FK compuesta desde `user_progress`)*.
  - **Reglas**: un contenido `common` puede asignarse a varios perfiles; un contenido `specific` debe asignarse explícitamente a su(s) perfil(es). Validación transaccional obligatoria en Laravel: `contents.topic_id` debe existir en `profile_topics` para ese `preparation_profile_id`.
- **`content_attachments` (Adjuntos privados vía `Storage`)**:
  - `id` (PK, `NOT NULL`), `content_id` (`NOT NULL`, FK → `contents.id`, `ON DELETE CASCADE`), `official_source_id` (`nullable`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `title` (`NOT NULL`), `file_name` (`NOT NULL`), `storage_disk` (`NOT NULL`, disco privado), `storage_path` (`NOT NULL`), `mime_type` (`NOT NULL`: `application/pdf`, `image/png`, `image/jpeg`, `image/webp`), `size_bytes` (`bigint`, `NOT NULL`, `CHECK (size_bytes > 0)` — límite configurable en aplicación de **20 MB**), `checksum` (`nullable`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
- **`questions` (Banco compartido de preguntas — selección única)**:
  - `id` (PK, `NOT NULL`), `competency_id` (`NOT NULL`), `topic_id` (`NOT NULL`), `scope_type` (`NOT NULL`: `common` \| `specific`), `statement` (`text`, `NOT NULL`), `explanation` (`nullable`, `text`), `difficulty` (`nullable`), `version` (`integer`, `NOT NULL`, default `1`, `CHECK (version >= 1)`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**: FK compuesta `NOT NULL` `(topic_id, competency_id)` → `topics(id, competency_id)` (`ON DELETE RESTRICT`); `CHECK (scope_type IN ('common', 'specific'))`.
- **`question_options`**:
  - `id` (PK, `NOT NULL`), `question_id` (`NOT NULL`, FK → `questions.id`, `ON DELETE RESTRICT`), `label` (`NOT NULL`), `option_text` (`text`, `NOT NULL`), `is_correct` (`boolean`, `NOT NULL`, default `false`), `display_order` (`integer`, `NOT NULL`, default `0`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**:
    - Clave candidata `UNIQUE (id, question_id)` *(referenciada por FK compuesta desde `attempt_answers`)*.
    - Índice único parcial reutilizable tras borrado lógico: `UNIQUE (question_id, label) WHERE deleted_at IS NULL`.
    - **Índice único parcial de selección única**: `UNIQUE (question_id) WHERE is_correct = true AND is_active = true AND deleted_at IS NULL` *(impide más de una opción correcta activa por pregunta)*.
    - **Validación transaccional en Laravel**: garantiza que toda pregunta habilitada (`is_active = true`, `deleted_at IS NULL`) para nuevos intentos tenga **exactamente una** opción correcta activa (ya que el índice único parcial impide duplicar opciones correctas, pero no impide que existan cero).
- **`question_preparation_profiles`** *(pivote `N:M` — soporta múltiples componentes por perfil)*:
  - `id` (PK, `NOT NULL`), `question_id` (`NOT NULL`, FK → `questions.id`, `ON DELETE RESTRICT`), `preparation_profile_id` (`NOT NULL`, FK simple → `preparation_profiles.id`, `ON DELETE RESTRICT`), `assessment_component_id` (`nullable`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - FK simple obligatoria `preparation_profile_id` → `preparation_profiles.id`.
    - FK compuesta (`MATCH SIMPLE`): `(preparation_profile_id, assessment_component_id)` → `profile_components(preparation_profile_id, assessment_component_id)` (`ON DELETE RESTRICT`).
    - **Par de índices únicos parciales**:
      - `UNIQUE (question_id, preparation_profile_id) WHERE assessment_component_id IS NULL`
      - `UNIQUE (question_id, preparation_profile_id, assessment_component_id) WHERE assessment_component_id IS NOT NULL`
    - Validación transaccional en Laravel: `questions.competency_id` debe existir en `profile_competencies` y `questions.topic_id` en `profile_topics` de ese perfil.
- **`question_contexts`** *(pivote — trazabilidad a convocatoria, empleo y múltiples componentes)*:
  - `id` (PK, `NOT NULL`), `question_id` (`NOT NULL`, FK → `questions.id`, `ON DELETE RESTRICT`), `selection_process_id` (`NOT NULL`, FK simple → `selection_processes.id`, `ON DELETE RESTRICT`), `teaching_position_id` (`nullable`), `assessment_component_id` (`nullable`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - FK simple obligatoria `selection_process_id` → `selection_processes.id`.
    - FK compuesta 1 (`MATCH SIMPLE`): `(teaching_position_id, selection_process_id)` → `teaching_positions(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - FK compuesta 2 (`MATCH SIMPLE`): `(assessment_component_id, selection_process_id)` → `assessment_components(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - **Cuatro índices únicos parciales** (sin duplicados exactos, permitiendo múltiples componentes y cubriendo combinaciones con `NULL`):
      1. `UNIQUE (question_id, selection_process_id) WHERE teaching_position_id IS NULL AND assessment_component_id IS NULL`
      2. `UNIQUE (question_id, selection_process_id, teaching_position_id) WHERE teaching_position_id IS NOT NULL AND assessment_component_id IS NULL`
      3. `UNIQUE (question_id, selection_process_id, assessment_component_id) WHERE teaching_position_id IS NULL AND assessment_component_id IS NOT NULL`
      4. `UNIQUE (question_id, selection_process_id, teaching_position_id, assessment_component_id) WHERE teaching_position_id IS NOT NULL AND assessment_component_id IS NOT NULL`
    - Validación transaccional en Laravel: cuando `teaching_position_id` y `assessment_component_id` están ambos presentes, confirmar que el componente esté activo en `teaching_position_components` de ese empleo.
- **`question_sources`** *(pivote `N:M` — trazabilidad a fuentes oficiales y versión del referente)*:
  - `question_id` (`NOT NULL`, FK → `questions.id`, `ON DELETE RESTRICT`), `official_source_id` (`NOT NULL`, FK → `official_sources.id`, `ON DELETE RESTRICT`), `source_version_snapshot` (`varchar`, `NOT NULL`), `reference_excerpt` (`nullable`, `text`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`). **PK compuesta**: `(question_id, official_source_id)`.

### 3.4. Actividad, evaluación y progreso (personal — integridad compuesta por usuario y perfil)

- **`user_preparation_profiles`**:
  - `id` (PK, `NOT NULL`), `user_id` (`NOT NULL`, FK → `users.id`, `ON DELETE RESTRICT`), `preparation_profile_id` (`NOT NULL`, FK → `preparation_profiles.id`, `ON DELETE RESTRICT`), `is_active_context` (`boolean`, `NOT NULL`, default `false`), `status` (`NOT NULL`: `active` \| `archived`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - `UNIQUE (user_id, preparation_profile_id)` *(clave candidata referenciada por `attempts` y `user_progress`)*.
    - Índice único parcial: `UNIQUE (user_id) WHERE is_active_context = true`.
    - `CHECK (status IN ('active', 'archived'))` y `CHECK (NOT is_active_context OR status = 'active')`.
- **`simulations` (Configuración de simulacros formales)**:
  - `id` (PK, `NOT NULL`), `selection_process_id` (`NOT NULL`, FK simple → `selection_processes.id`, `ON DELETE RESTRICT`), `teaching_position_id` (`nullable` — permite simulacros generales de perfil/convocatoria sin OPEC específico), `preparation_profile_id` (`NOT NULL`, FK simple → `preparation_profiles.id`, `ON DELETE RESTRICT`), `assessment_test_id` (`nullable` — permite prueba general de convocatoria sin OPEC específico), `title` (`NOT NULL`), `description` (`nullable`), `time_limit_minutes` (`nullable`, integer, `CHECK (time_limit_minutes IS NULL OR time_limit_minutes > 0)`), `total_questions` (`integer`, `NOT NULL`, `CHECK (total_questions > 0)`), `rules_config` (`jsonb`, `NOT NULL`), `is_active` (`boolean`, `NOT NULL`, default `true`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`), `deleted_at` (`nullable`).
  - **Restricciones**:
    - Clave candidata `UNIQUE (id, preparation_profile_id)` *(referenciada por FK compuesta desde `attempts`)*.
    - FKs simples obligatorias `selection_process_id` → `selection_processes.id` y `preparation_profile_id` → `preparation_profiles.id`.
    - FK compuesta 1 (`MATCH SIMPLE`): `(teaching_position_id, selection_process_id)` → `teaching_positions(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - FK compuesta 2 (`MATCH SIMPLE`): `(assessment_test_id, selection_process_id)` → `assessment_tests(id, selection_process_id)` (`ON DELETE RESTRICT`).
    - FK compuesta 3 (`MATCH SIMPLE`): `(preparation_profile_id, teaching_position_id)` → `preparation_profile_positions(preparation_profile_id, teaching_position_id)` (`ON DELETE RESTRICT`, garantiza pertenencia perfil–empleo cuando `teaching_position_id IS NOT NULL`).
    - FK compuesta 4 (`MATCH SIMPLE`): `(teaching_position_id, assessment_test_id)` → `teaching_position_tests(teaching_position_id, assessment_test_id)` (`ON DELETE RESTRICT`, garantiza que cuando se especifiquen empleo y prueba simultáneamente, la prueba esté configurada para ese empleo).
    - Validación transaccional en Laravel: confirmar que los registros referenciados en `teaching_position_tests` / `assessment_tests` estén activos (`is_active = true`, `deleted_at IS NULL`) y que `rules_config` coincida con componentes válidos del perfil/empleo.
- **`attempts` (Intentos de práctica libre y simulacros formales)**:
  - `id` (PK, `NOT NULL`), `user_id` (`NOT NULL`), `preparation_profile_id` (`NOT NULL`), `attempt_type` (`NOT NULL`: `practice` \| `simulation`), `simulation_id` (`nullable`), `status` (`NOT NULL`: `in_progress` \| `completed` \| `abandoned`), `started_at` (`timestamp`, `NOT NULL`), `finished_at` (`nullable`, `timestamp`), `time_limit_seconds` (`nullable`, integer), `practice_filters` (`nullable`, `jsonb`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - FK compuesta `NOT NULL`: `(user_id, preparation_profile_id)` → `user_preparation_profiles(user_id, preparation_profile_id)` (`ON DELETE RESTRICT`).
    - FK compuesta (`MATCH SIMPLE`): `(simulation_id, preparation_profile_id)` → `simulations(id, preparation_profile_id)` (`ON DELETE RESTRICT`, garantiza que todo intento de simulacro use exactamente el perfil configurado en su simulación; se omite en `practice` donde `simulation_id IS NULL`).
    - Clave candidata `UNIQUE (id, user_id, preparation_profile_id, attempt_type)` *(referenciada por `evaluations`)*.
    - `CHECK (attempt_type IN ('practice', 'simulation'))`.
    - `CHECK ((attempt_type = 'simulation' AND simulation_id IS NOT NULL) OR (attempt_type = 'practice' AND simulation_id IS NULL))`.
    - `CHECK (status IN ('in_progress', 'completed', 'abandoned'))`.
    - `CHECK ((status = 'in_progress' AND finished_at IS NULL) OR (status IN ('completed', 'abandoned') AND finished_at IS NOT NULL))`.
    - `CHECK (finished_at IS NULL OR finished_at >= started_at)`.
    - `CHECK (time_limit_seconds IS NULL OR time_limit_seconds > 0)`.
- **`attempt_answers` (Respuestas con instantánea autosuficiente)**:
  - `id` (PK, `NOT NULL`), `attempt_id` (`NOT NULL`, FK → `attempts.id`, `ON DELETE RESTRICT`), `question_id` (`NOT NULL`, FK simple → `questions.id`, `ON DELETE RESTRICT`), `selected_option_id` (`nullable`), `question_version` (`integer`, `NOT NULL`, `CHECK (question_version >= 1)`), `is_correct` (`nullable`, `boolean`), `answered_at` (`nullable`, `timestamp`), `question_snapshot` (`jsonb`, `NOT NULL`), `selected_option_snapshot` (`nullable`, `jsonb`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - `UNIQUE (attempt_id, question_id)`.
    - FK simple obligatoria `question_id` → `questions.id` (`ON DELETE RESTRICT`).
    - FK compuesta (`MATCH SIMPLE`): `(selected_option_id, question_id)` → `question_options(id, question_id)` (`ON DELETE RESTRICT`, garantiza que cuando `selected_option_id IS NOT NULL` la opción pertenezca exactamente a esa pregunta; cuando `selected_option_id IS NULL` —pregunta sin responder— se omite limpiamente mientras la FK simple `question_id` sigue validando la pregunta).
    - `CHECK ((selected_option_id IS NULL AND selected_option_snapshot IS NULL AND answered_at IS NULL) OR (selected_option_id IS NOT NULL AND selected_option_snapshot IS NOT NULL AND answered_at IS NOT NULL))`.
- **`evaluations` (Resultados históricos — resumidos para práctica libre y completos para simulacros)**:
  - `id` (PK, `NOT NULL`), `attempt_id` (`NOT NULL`, `UNIQUE`), `user_id` (`NOT NULL`), `preparation_profile_id` (`NOT NULL`), `attempt_type` (`NOT NULL`: `practice` \| `simulation`), `evaluation_mode` (`NOT NULL`: `practice_summary` \| `simulation_full`), `total_questions` (`integer`, `NOT NULL`), `correct_answers` (`integer`, `NOT NULL`), `incorrect_answers` (`integer`, `NOT NULL`), `unanswered_count` (`integer`, `NOT NULL`), `score` (`decimal`, `NOT NULL`), `percentage` (`decimal`, `NOT NULL`), `passed` (`nullable`, `boolean`), `rules_snapshot` (`jsonb`, `NOT NULL`), `evaluated_at` (`timestamp`, `NOT NULL`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - FK compuesta `NOT NULL`: `(attempt_id, user_id, preparation_profile_id, attempt_type)` → `attempts(id, user_id, preparation_profile_id, attempt_type)` (`ON DELETE RESTRICT`).
    - `CHECK ((attempt_type = 'practice' AND evaluation_mode = 'practice_summary') OR (attempt_type = 'simulation' AND evaluation_mode = 'simulation_full'))`.
    - `CHECK (evaluation_mode <> 'practice_summary' OR passed IS NULL)`.
    - `CHECK (total_questions >= 0 AND correct_answers >= 0 AND incorrect_answers >= 0 AND unanswered_count >= 0)`.
    - `CHECK (correct_answers <= total_questions AND correct_answers + incorrect_answers + unanswered_count = total_questions)`.
    - `CHECK (score >= 0 AND percentage >= 0 AND percentage <= 100)`.
    - **Regla transaccional obligatoria en Laravel**: solo los intentos con `status = 'completed'` generan evaluación; los intentos `abandoned` no generan registro en `evaluations`. La verificación de `attempts.status = 'completed'` (mediante `SELECT ... FOR UPDATE`) y la inserción en `evaluations` se ejecutan en la misma transacción, sin asumir que una FK convencional proteja el estado mutable del intento.
- **`evaluation_breakdowns` (Desglose histórico por componente/competencia/tema)**:
  - `id` (PK, `NOT NULL`), `evaluation_id` (`NOT NULL`, FK → `evaluations.id`, `ON DELETE RESTRICT`), `dimension_type` (`NOT NULL`: `component` \| `competency` \| `topic`), `dimension_id` (`bigint`, `NOT NULL`), `dimension_name_snapshot` (`varchar`, `NOT NULL`), `total_questions` (`integer`, `NOT NULL`), `correct_answers` (`integer`, `NOT NULL`), `percentage` (`decimal`, `NOT NULL`), `weight_snapshot` (`nullable`, `decimal`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - `UNIQUE (evaluation_id, dimension_type, dimension_id)`.
    - `CHECK (dimension_type IN ('component', 'competency', 'topic'))`.
    - `CHECK (total_questions >= 0 AND correct_answers >= 0 AND correct_answers <= total_questions)`.
    - `CHECK (percentage >= 0 AND percentage <= 100)`.
    - `CHECK (weight_snapshot IS NULL OR (weight_snapshot >= 0 AND weight_snapshot <= 100))`.
- **`user_progress` (Avance académico independiente por usuario y perfil)**:
  - `id` (PK, `NOT NULL`), `user_id` (`NOT NULL`), `preparation_profile_id` (`NOT NULL`), `content_id` (`NOT NULL`), `status` (`NOT NULL`: `not_started` \| `in_progress` \| `completed`), `completed_at` (`nullable`, `timestamp`), `last_accessed_at` (`nullable`, `timestamp`), `created_at` (`NOT NULL`), `updated_at` (`NOT NULL`).
  - **Restricciones**:
    - FK compuesta `NOT NULL` 1: `(user_id, preparation_profile_id)` → `user_preparation_profiles(user_id, preparation_profile_id)` (`ON DELETE RESTRICT`).
    - FK compuesta `NOT NULL` 2: `(content_id, preparation_profile_id)` → `content_preparation_profiles(content_id, preparation_profile_id)` (`ON DELETE RESTRICT`, garantiza en PostgreSQL que el contenido realmente forme parte del temario del perfil del estudiante).
    - `UNIQUE (user_id, preparation_profile_id, content_id)`.
    - `CHECK (status IN ('not_started', 'in_progress', 'completed'))`.
    - `CHECK ((status = 'completed' AND completed_at IS NOT NULL) OR (status <> 'completed' AND completed_at IS NULL))`.

---

## 4. Contrato de *snapshots* históricos autosuficientes

Los resultados históricos **nunca dependen de registros mutables del banco actual**:

1. **`attempt_answers.question_snapshot` (`jsonb`, `NOT NULL`, congelado al presentar la pregunta)**:
   - Identidad: `question_id`, `question_version`.
   - Contenido: `statement` (enunciado exacto), `explanation` (retroalimentación exacta).
   - Opciones presentadas: arreglo ordenado de `{ option_id, label, option_text, is_correct }`.
   - Clave vigente: `correct_option_id`, `correct_option_label`.
   - Contexto académico congelado: `selection_process` (`id`, `code`, `name`), `teaching_position` (si aplica: `id`, `opec_code`, `title`), `preparation_profile` (`id`, `code`, `name`), `assessment_component` (`id`, `code`, `name`), `competency` (`id`, `code`, `name`), `topic` (`id`, `code`, `name`, ruta jerárquica) y `sources` (lista de fuentes oficiales y `source_version_snapshot`).
2. **`attempt_answers.selected_option_snapshot` (`jsonb`, congelado al responder)**:
   - `{ option_id, label, option_text }` exacto seleccionado por el estudiante.
3. **`evaluations.rules_snapshot` (`jsonb`, `NOT NULL`, congelado al evaluar)**:
   - En `simulation_full`: reglas de `teaching_position_tests`, `teaching_position_components`, ponderaciones, puntaje mínimo, carácter eliminatorio/clasificatorio, duración y `simulations.rules_config`.
   - En `practice_summary`: `evaluation_mode: 'practice_summary'` y `practice_filters` del intento.

### Protección de respuestas correctas durante la ejecución

- Aunque `attempt_answers.question_snapshot` almacena internamente `is_correct`, `correct_option_id`, `correct_option_label` y `explanation` para garantizar inmutabilidad histórica, **dichos campos son de uso exclusivo del servidor mientras el intento está activo**.
- **Durante un simulacro formal en ejecución (`attempt_type = 'simulation'` y `status = 'in_progress'`)**, el backend tiene estrictamente prohibido serializar o enviar al frontend la respuesta correcta, `is_correct`, `explanation` o cualquier dato que permita deducirla.
- La retroalimentación y la respuesta correcta se habilitan únicamente cuando las reglas del intento lo permiten: al finalizar el simulacro (`status = 'completed'`) o, en práctica libre (`attempt_type = 'practice'`), tras persistir la respuesta del estudiante si el modo de retroalimentación inmediata está habilitado.
- Los registros históricos (`question_snapshot`, `selected_option_snapshot`, `rules_snapshot` y `evaluation_breakdowns`) permanecen intactos e inmutables en todo momento.

---

## 5. Reglas de claves foráneas compuestas con columnas `NULL` y unicidad en PostgreSQL

1. **FKs compuestas con todas las columnas `NOT NULL`** (`assessment_components`, `teaching_position_tests`, `teaching_position_components`, `questions`, `attempts → user_preparation_profiles`, `evaluations → attempts`, `user_progress → user_preparation_profiles` y `user_progress → content_preparation_profiles`): no admiten `NULL`, por lo que `MATCH SIMPLE` y `MATCH FULL` son equivalentes y 100% estrictos.
2. **FKs compuestas con una columna obligatoria (`NOT NULL`) y una opcional (`NULL`)** (`official_source_scopes`, `topics` self-FK, `question_preparation_profiles`, `question_contexts`, `simulations`, `attempts → simulations`, `attempt_answers → question_options`):
   - Utilizan `MATCH SIMPLE` **acompañado obligatoriamente de una FK simple adicional sobre la columna `NOT NULL`** (o una FK compuesta `NOT NULL` equivalente, como `attempts(user_id, preparation_profile_id)`), garantizando que la columna obligatoria **siempre se valide** incluso cuando la columna opcional es `NULL`, y que cuando la columna opcional es `NOT NULL` la FK compuesta valide la pertenencia cruzada.
   - En el caso particular de `simulations (teaching_position_id, assessment_test_id) → teaching_position_tests`, ambas columnas son opcionales para permitir simulacros generales sin OPEC o sin prueba específica: cuando ambas son `NOT NULL`, `MATCH SIMPLE` valida la pareja contra `teaching_position_tests`; cuando solo una tiene valor, las FKs compuestas con `selection_process_id` y `preparation_profile_positions` validan la columna informada.
3. **Unicidad con columnas `NULL` (criterio unificado)**: se utilizan exclusivamente **pares o grupos de índices únicos parciales** (`WHERE col IS NULL` / `WHERE col IS NOT NULL`) en `official_source_scopes`, `question_preparation_profiles` y `question_contexts`, evitando introducir `UNIQUE NULLS NOT DISTINCT` y manteniendo portabilidad total en PostgreSQL 15+ y anteriores.

---

## 6. Ciclo de vida y versionado de preguntas y opciones

| Evento sobre el banco de preguntas | Comportamiento en tablas activas | Efecto sobre intentos y evaluaciones anteriores |
| :--- | :--- | :--- |
| **Se modifica el enunciado** | Actualiza `questions.statement` e incrementa `questions.version` (`+1`). | **Ninguno.** Se reconstruye desde `question_snapshot`. |
| **Se modifica una opción** | Actualiza `question_options.option_text` e incrementa `questions.version`. | **Ninguno.** Conservado en `question_snapshot` y `selected_option_snapshot`. |
| **Se agrega una opción** | Inserta en `question_options` e incrementa `questions.version`. | **Ninguno.** Aplica solo a intentos nuevos. |
| **Se elimina una opción** | Prohibido `DELETE` físico si tiene historial (`ON DELETE RESTRICT`); borrado lógico (`is_active = false`, `deleted_at`) e incrementa `version`. | **Ninguno.** Opciones originales congeladas en `question_snapshot`. |
| **Cambia la respuesta correcta** | Actualiza `question_options.is_correct` en transacción (manteniendo exactamente 1 opción correcta activa) e incrementa `questions.version`. | **Ninguno.** `is_correct` y `evaluations` nunca se recalculan retroactivamente. |
| **Se desactiva una pregunta** | `questions.is_active = false` (o `deleted_at`). Excluida de nuevos intentos. | **Ninguno.** Historial íntegro para revisión y auditoría. |

---

## 7. Plan de índices en PostgreSQL

### 7.1. Índices obligatorios de integridad
Creados automáticamente o requeridos por PKs, restricciones `UNIQUE`, claves candidatas de FKs compuestas e índices únicos parciales documentados en la Sección 3:
- Claves candidatas: `teaching_positions(id, selection_process_id)`, `assessment_tests(id, selection_process_id)`, `assessment_components(id, assessment_test_id)` y `(id, selection_process_id)`, `teaching_position_tests(id, assessment_test_id)` y `(teaching_position_id, assessment_test_id)`, `topics(id, competency_id)`, `question_options(id, question_id)`, `simulations(id, preparation_profile_id)`, `attempts(id, user_id, preparation_profile_id, attempt_type)`.
- Índices únicos parciales: `user_preparation_profiles(user_id) WHERE is_active_context = true`, `official_source_scopes` (2 índices por alcance activo), `contents(topic_id, slug) WHERE deleted_at IS NULL`, `question_options(question_id, label) WHERE deleted_at IS NULL`, `question_options(question_id) WHERE is_correct = true AND is_active = true AND deleted_at IS NULL`, `question_preparation_profiles` (2 índices), `question_contexts` (4 índices).

### 7.2. Índices recomendados de rendimiento *(no redundantes con PK/UNIQUE)*

| Tabla | Índice recomendado | Justificación de consulta |
| :--- | :--- | :--- |
| `attempts` | `(user_id, preparation_profile_id, attempt_type, created_at DESC)` | Listado paginado de historial de prácticas y simulacros por estudiante y perfil. |
| `evaluations` | `(user_id, preparation_profile_id, evaluation_mode, evaluated_at DESC)` | Evolución temporal de resultados en paneles de `Progress` y `Reports`. |
| `attempt_answers` | `(question_id, is_correct)` | Reportes agregados `ADMIN` de tasa de acierto por pregunta y validación rápida de `ON DELETE RESTRICT`. |
| `user_progress` | `(user_id, preparation_profile_id, status)` | Cálculo de porcentajes de contenidos completados por estudiante y perfil. |
| `topics` | `(competency_id, parent_id, display_order)` | Carga ordenada del árbol de temas y subtemas por competencia. |
| `official_source_scopes` | `(selection_process_id, teaching_position_id, status, effective_from)` | Consulta de normativa vigente por convocatoria y empleo. |
| `question_preparation_profiles` | `(preparation_profile_id, assessment_component_id)` | Selección de preguntas por perfil y componente al armar prácticas o simulacros. |
| `question_contexts` | `(selection_process_id, teaching_position_id, assessment_component_id)` | Filtrado de banco de preguntas por convocatoria, OPEC y componente. |
| `teaching_positions` | `(selection_process_id, knowledge_area)` | Búsqueda de empleos docentes por convocatoria y área de conocimiento. |
| `content_preparation_profiles` | `(preparation_profile_id, display_order)` | Carga ordenada del temario de contenidos de un perfil (inverso a la PK `(content_id, preparation_profile_id)`). |

---

## 8. Matriz de garantías: PostgreSQL vs. lógica transaccional en Laravel

| Dominio / Regla | Garantizado directamente en PostgreSQL | Validado transaccionalmente en Laravel |
| :--- | :--- | :--- |
| **Pruebas y componentes por empleo** | FKs compuestas `NOT NULL` en `assessment_components`, `teaching_position_tests` y `teaching_position_components`; `UNIQUE` y `CHECK` de rangos (`0..100`, `>= 0`). | Coherencia de suma de ponderaciones cuando una convocatoria exija 100%; validación de `official_source_id` contra `official_source_scopes` de esa convocatoria/empleo. |
| **Jerarquía de `topics` (máx. 3 niveles)** | `CHECK (depth BETWEEN 1 AND 3)`, `CHECK` raíz (`parent_id IS NULL ↔ depth = 1`), `CHECK (parent_id <> id)` y FK compuesta `(parent_id, competency_id) → topics(id, competency_id)`. | Cálculo obligatorio de `depth = parent.depth + 1` bajo bloqueo, control de altura de subárbol (`<= 3`) en movimientos y detección de ciclos indirectos (`WITH RECURSIVE`). |
| **Temario explícito por perfil** | PKs compuestas en `profile_topics` y `content_preparation_profiles`; FK compuesta `user_progress (content_id, preparation_profile_id) → content_preparation_profiles`. | Pertenencia de `topics.competency_id` a `profile_competencies` al registrar `profile_topics`, y pertenencia de `contents.topic_id` a `profile_topics` al registrar `content_preparation_profiles`. |
| **Vigencia y sustitución normativa (`official_source_scopes`)** | FKs simple + compuesta, `CHECK` de fechas y estado/sustitución, `CHECK` anti auto-ciclo, índices únicos parciales por alcance activo (sin `btree_gist`). | Bloqueo pesimista por alcance ante concurrencia, prevención de solapamientos incompatibles por alcance/tipo documental, prevención de ciclos indirectos (`WITH RECURSIVE`) y cierre atómico de versiones sustituidas. |
| **Preguntas, opciones y contextos** | FK compuesta `questions (topic_id, competency_id) → topics`; índice único parcial de única opción correcta activa en `question_options`; FKs compuestas en `question_preparation_profiles` y `question_contexts`; índices únicos parciales permitiendo múltiples componentes. | Existencia de **exactamente una** opción correcta activa al habilitar una pregunta; pertenencia de `questions.competency_id`/`topic_id` al perfil; pertenencia de `(teaching_position_id, assessment_component_id)` a `teaching_position_components`; vigencia compatible en `question_sources`. |
| **Simulacros, intentos, respuestas y evaluaciones** | FKs compuestas en `simulations` (perfil–empleo y empleo–prueba), `attempts` (usuario–perfil y simulación–perfil), `attempt_answers` (opción–pregunta) y `evaluations` (intento–usuario–perfil–tipo); `CHECK` de estados, fechas, `attempt_type ↔ evaluation_mode`, `passed IS NULL` en práctica y consistencia numérica en `evaluations`/`evaluation_breakdowns`. | Bloqueo de `attempts` (`SELECT ... FOR UPDATE`) para verificar `status = 'completed'` antes de crear `evaluations` (impidiendo evaluaciones en `in_progress` o `abandoned`); ocultamiento de claves/explicaciones durante simulacros `in_progress`; congelamiento de snapshots sin recálculos retroactivos. |
| **Aislamiento por estudiante y perfil** | FKs compuestas `NOT NULL` hacia `user_preparation_profiles` en `attempts`, `evaluations` y `user_progress`; índice único parcial `is_active_context = true`; `UNIQUE` y `CHECK` en `user_progress`. | Autorización definitiva sobre `$request->user()->id` y verificación de cuenta activa (`is_active`). |

---

## 9. Estado de cierre documental

Tras incorporar todas las correcciones de la auditoría técnica (C1–C6, I1, I3–I6 y R1–R4), el modelo relacional documentado en `documentation/DATABASE.md` queda **verificado, coherente y listo para aprobación definitiva** previa al diseño de migraciones en PostgreSQL 15+.
