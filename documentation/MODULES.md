# Módulos del Sistema — CONCURSO DOCENTE

> **Alcance de este documento**: Describe los **12 módulos aprobados** de la plataforma, sus responsabilidades, dependencias y alcance funcional bajo el enfoque **multiperfil y multiconvocatoria CNSC**. Se conserva exactamente la estructura modular de 12 módulos sin crear módulos adicionales ni modificar carpetas.

---

## 1. Catálogo de módulos

### 1.1. `Authentication`

- **Descripción**: Gestiona el acceso seguro de los usuarios a la plataforma mediante Laravel Sanctum en modo SPA (cookies de sesión y protección CSRF).
- **Responsabilidades**:
  - *Backend*: Autenticación de credenciales sobre el guard `web`, validación de cuenta activa (`is_active` y middleware `EnsureUserIsActive`), entrega del perfil autenticado con roles y cierre/invalidación de sesión con regeneración de token CSRF.
  - *Frontend*: Servicio HTTP sobre `apiClient`, contexto de autenticación (`AuthProvider` / `useAuth`), pantalla de inicio de sesión, recuperación de sesión al recargar y manejo tipado de errores (`401`, `403`, `422`, red).
- **Dependencias**: `Users`, `Roles`.
- **Alcance funcional**: Inicio de sesión, consulta de sesión activa (`/api/auth/me`) y cierre de sesión (`/api/auth/logout`). *(Decisión pendiente para fases futuras: autorregistro de estudiantes y recuperación de contraseña)*.

---

### 1.2. `Users`

- **Descripción**: Administra las cuentas de usuario de la plataforma y su vínculo con el/los perfil(es) de preparación.
- **Responsabilidades**:
  - *Backend*: Creación, consulta, actualización y activación/desactivación (`is_active`) de usuarios; gestión del perfil propio; asignación de roles en coordinación con `Roles`.
  - *Frontend*: Vistas administrativas de gestión de usuarios y vista de perfil del usuario autenticado.
- **Dependencias**: `Roles`.
- **Alcance funcional**: Administración de usuarios por parte del `ADMIN` y consulta de cuenta por parte del usuario autenticado.

---

### 1.3. `Roles`

- **Descripción**: Define los roles del sistema y sustenta la autorización en backend y frontend.
- **Responsabilidades**:
  - *Backend*: Gestión de los roles iniciales (`ADMIN`, `STUDENT`) en relación `N:M` con `Users` vía `user_roles`, y soporte a reglas de autorización mediante mecanismos nativos de Laravel (`Policies`, `Gates` y middlewares).
  - *Frontend*: Exposición de los roles del usuario y prioridad efectiva de rol (`ADMIN` sobre `STUDENT`) para protección de rutas e interfaces.
- **Dependencias**: Ninguna (módulo base transversal).
- **Alcance funcional**: Autorización basada en roles (`ADMIN`, `STUDENT`) extensible a nuevos roles. **No incluye sistema dinámico de permisos individuales por acción.**

---

### 1.4. `Academic`

- **Descripción**: Modela el marco normativo, curricular y evaluativo configurable de los concursos CNSC en Colombia, habilitando la plataforma para múltiples convocatorias y empleos docentes.
- **Responsabilidades**:
  - *Backend*:
    - Gestión de **Convocatorias CNSC** (identificación, entidad territorial/convocante, acuerdos, anexos técnicos, reglas generales de evaluación, cronograma, guías de orientación y vigencia).
    - Gestión de **Empleos Docentes** (OPEC, denominación del cargo, nivel/ciclo educativo, área o especialidad, requisitos de formación, experiencia, funciones y convocatoria asociada).
    - Gestión de **Perfiles de Preparación** (articulación académica por empleo, vinculación de componentes comunes reutilizables y componentes disciplinares específicos, y asignación del perfil activo del estudiante).
    - Gestión de **Pruebas y Componentes Evaluados configurables por empleo docente** (`assessment_tests`, `assessment_components`, `teaching_position_tests`, `teaching_position_components`), permitiendo reglas, ponderaciones, puntajes mínimos y carácter eliminatorio/clasificatorio distintos para cada empleo OPEC dentro de una misma convocatoria (tomando la estructura 2026 únicamente como referencia y nunca como regla fija).
    - Registro y trazabilidad contextual de **Fuentes Oficiales** (`official_sources` y `official_source_scopes`), controlando vigencia y adendas por convocatoria y empleo sin indicadores globales ambiguos.
  - *Frontend*:
    - Administración de convocatorias, empleos, perfiles, reglas evaluativas y fuentes oficiales (`ADMIN`).
    - Selección y consulta del perfil de preparación, convocatoria, empleo y referentes oficiales (`STUDENT`).
- **Dependencias**: `Roles` (para control de acceso administrativo).
- **Alcance funcional**: Núcleo configurable multiperfil que soporta *Tecnología e Informática* (perfil piloto inicial), *Primaria*, *Matemáticas*, *Ciencias Sociales*, *Ciencias Naturales*, *Lengua Castellana* y futuros empleos docentes sin alterar el código base.

---

### 1.5. `Competencies`

- **Descripción**: Gestiona las competencias evaluadas dentro de los componentes definidos en `Academic`.
- **Responsabilidades**:
  - *Backend*: CRUD administrativo de competencias, asociación a componentes evaluados, clasificación de alcance (común/reutilizable, pedagógica compartible o disciplinar específica de perfil/empleo) y trazabilidad a fuentes oficiales.
  - *Frontend*: Gestión administrativa de competencias y navegación por competencias dentro del perfil de preparación del estudiante.
- **Dependencias**: `Academic`.
- **Alcance funcional**: Clasificación reutilizable y especializada de competencias para estructurar temas, contenidos, preguntas, evaluaciones y métricas.

---

### 1.6. `Topics`

- **Descripción**: Gestiona la estructura jerárquica de temas y subtemas pertenecientes a cada competencia mediante autorreferencia (`parent_id` en `topics`), con profundidad máxima aprobada de **3 niveles**.
- **Responsabilidades**:
  - *Backend*: CRUD administrativo de temas y subtemas, ordenamiento (`display_order`), control de profundidad (`depth` entre 1 y 3), validación anti-ciclos y de pertenencia a la misma competencia, asociación a perfiles compatibles y trazabilidad a fuentes oficiales.
  - *Frontend*: Administración del árbol temático y exploración de temas y subtemas por el estudiante según su perfil activo.
- **Dependencias**: `Competencies`, `Academic` (fuentes oficiales y asociación a perfiles).
- **Alcance funcional**: Puente curricular entre competencias, contenidos de estudio y banco de preguntas, permitiendo compartir temas comunes y aislar temas disciplinares por área.

---

### 1.7. `Contents`

- **Descripción**: Administra el material académico de estudio compartido y reutilizable entre perfiles compatibles.
- **Responsabilidades**:
  - *Backend*: CRUD administrativo de contenidos en **Markdown estructurado** vinculados a temas/subtemas, gestión de archivos adjuntos privados (`content_attachments`: PDF e imágenes en `Storage` privado, límite configurable de **20 MB** por archivo y validación MIME), clasificación de tipo (`official_reference`, `study_guide`, `summary`, `example`), diferenciación común vs. específico y trazabilidad explícita a fuentes oficiales.
  - *Frontend*: Gestor de contenidos para `ADMIN` y visor seguro de Markdown y adjuntos contextualizado al perfil activo para `STUDENT`.
- **Dependencias**: `Topics`, `Academic` (fuentes oficiales y perfiles).
- **Alcance funcional**: Publicación y consulta de contenidos y adjuntos sin duplicación innecesaria de módulos comunes y sin almacenar binarios en PostgreSQL.

---

### 1.8. `Questions`

- **Descripción**: Administra el banco compartido de preguntas y opciones de respuesta con soporte multiperfil, versionado y trazabilidad documental.
- **Responsabilidades**:
  - *Backend*: CRUD administrativo de preguntas y opciones; clasificación curricular coherente (`competency_id`, `topic_id`); trazabilidad explícita mediante tablas pivote hacia perfiles (`question_preparation_profiles`), convocatorias/empleos (`question_contexts`) y fuentes oficiales con versión del referente (`question_sources`); control de `version` y borrado lógico (`is_active` / `deleted_at`) para preservar historial; provisión de preguntas para práctica libre y simulacros sin exponer claves antes de tiempo.
  - *Frontend*: Gestión administrativa del banco de preguntas e interfaz de práctica libre filtrada por el perfil de preparación del estudiante.
- **Dependencias**: `Academic`, `Competencies`, `Topics`.
- **Alcance funcional**: Banco de reactivos reutilizable y trazable que evita duplicar preguntas comunes mientras preserva la pertinencia disciplinar de cada área.

---

### 1.9. `Simulations`

- **Descripción**: Gestiona la configuración de simulacros formales y la ejecución de intentos diferenciados (`practice` vs. `simulation`) ajustados a cada convocatoria y empleo docente.
- **Responsabilidades**:
  - *Backend*: Definición de simulacros formales alineados a las pruebas y componentes de una convocatoria/perfil en `Academic`; creación y control de intentos individuales (`attempts`) diferenciando práctica libre (filtros libres, sin restricción formal de convocatoria, retroalimentación inmediata opcional) de simulacro formal (reglas configuradas de convocatoria, tiempo límite, sin retroalimentación hasta finalizar); registro de respuestas con `question_snapshot` inmutable y cierre de intentos.
  - *Frontend*: Selección e inicio de prácticas libres o simulacros formales según el perfil activo, navegación entre preguntas, registro de respuestas y finalización del intento.
- **Dependencias**: `Users`, `Academic`, `Competencies`, `Topics`, `Questions`.
- **Alcance funcional**: Ejecución independiente de prácticas y simulacros por usuario y perfil, respetando fielmente la estructura evaluativa configurada y conservando instantáneas históricas.

---

### 1.10. `Evaluations`

- **Descripción**: Calcula, almacena y expone resultados objetivos e inmutables de prácticas libres (evaluación resumida) y simulacros formales (evaluación completa).
- **Responsabilidades**:
  - *Backend*: Calificación definitiva en el servidor generando evaluaciones resumidas (`practice_summary`) para prácticas libres y evaluaciones completas (`simulation_full`) para simulacros formales aplicando las reglas de la convocatoria/empleo vigentes al momento del intento (ponderaciones, puntajes mínimos o carácter eliminatorio/clasificatorio cuando corresponda), almacenando `rules_snapshot` y desgloses inmutables (`evaluation_breakdowns`); consulta segura solo para el usuario propietario.
  - *Frontend*: Visualización de resultados obtenidos, desglose por componente/competencia y revisión de respuestas tras finalizar.
- **Dependencias**: `Users`, `Academic`, `Simulations`, `Questions`, `Competencies`, `Topics`.
- **Alcance funcional**: Evaluación objetiva e histórica, aislada por usuario y perfil, e inmune a cambios posteriores en el banco de preguntas o en acuerdos/adendas de convocatorias.

---

### 1.11. `Progress`

- **Descripción**: Realiza el seguimiento individual del avance académico de cada estudiante segmentado por usuario y perfil de preparación (`user_preparation_profiles`).
- **Responsabilidades**:
  - *Backend*: Registro de avance en contenidos estudiados (`user_progress` por `(user_id, preparation_profile_id, content_id)`), consolidación de cobertura por tema/subtema, competencia y componente, y métricas de evolución separando práctica libre de simulacros formales.
  - *Frontend*: Panel de progreso individual con indicadores y gráficas (Recharts) contextualizados al perfil activo.
- **Dependencias**: `Users`, `Academic`, `Contents`, `Topics`, `Competencies`, `Evaluations`.
- **Alcance funcional**: Seguimiento personalizado del dominio y avance por perfil docente, permitiendo que un mismo estudiante gestione varios perfiles sin mezclar métricas entre áreas o convocatorias.

---

### 1.12. `Reports`

- **Descripción**: Genera consultas analíticas y reportes visuales con separación estricta entre reportes personales del estudiante y reportes agregados administrativos.
- **Responsabilidades**:
  - *Backend*:
    - *Reportes personales (`STUDENT`)*: agregación exclusiva de los datos del usuario autenticado segmentados por perfil de preparación, convocatoria, prueba, componente, competencia y tipo de intento (`practice` vs. `simulation`).
    - *Reportes administrativos globales (`ADMIN`)*: métricas agregadas y operativas (usuarios activos por convocatoria/perfil, cobertura del banco de preguntas, tasas promedio de acierto por competencia/pregunta y volumen de simulacros), sin exponer detalle individual de estudiantes salvo aprobación futura.
  - *Frontend*: Vistas de reportes y tableros con gráficas interactivas mediante **Recharts** e iconografía mediante **Lucide React**.
- **Dependencias**: `Users`, `Academic`, `Simulations`, `Evaluations`, `Progress`, `Competencies`, `Topics`.
- **Alcance funcional**: Analítica personal para `STUDENT` y analítica global agregada para `ADMIN`. Las exportaciones externas en CSV/PDF quedan diferidas para una fase posterior.

---

## 2. Mapa de dependencias entre módulos

La jerarquía unidireccional de 4 niveles se mantiene intacta, sin dependencias circulares y conservando exactamente los 12 módulos aprobados:

| Nivel | Módulos | Rol en la arquitectura |
| :--- | :--- | :--- |
| **1. Base e identidad** | `Roles` → `Users` → `Authentication` | Proveen identidad, sesión SPA y autorización basada en roles. |
| **2. Marco normativo y catálogo compartido** | `Academic` *(Convocatorias, Empleos, Perfiles, Pruebas/Componentes, Fuentes oficiales)* → `Competencies` → `Topics` *(Temas y Subtemas)* → `Contents`, `Questions` | Definen la estructura configurable por convocatoria/empleo, la trazabilidad oficial, el material reutilizable/específico y el banco de preguntas. |
| **3. Operación individual** | `Simulations` → `Evaluations` | Ejecutan intentos personales según las reglas del perfil/convocatoria y generan evaluaciones históricas inmutables. |
| **4. Seguimiento y analítica** | `Progress`, `Reports` | Consolidan el avance individual por perfil de preparación y exponen estadísticas y reportes visuales. |

### Regla de integración entre módulos

- Un módulo de nivel inferior **no debe depender** de un módulo de nivel superior (por ejemplo, `Academic` y `Questions` no dependen de `Simulations`, `Evaluations` ni `Reports`).
- Toda interacción entre módulos en el backend se realiza mediante contratos/servicios internos bien definidos.
- **Justificación de permanencia de 12 módulos**: Concentrar *Convocatorias*, *Empleos docentes*, *Perfiles de preparación*, *Estructura evaluativa configurable* y *Fuentes oficiales* dentro de `Academic` mantiene la cohesión del dominio normativo-curricular y respeta la estructura ya creada en `backend/app/Modules/` y `frontend/src/modules/`. Si en una fase posterior el volumen de `Academic` justificara dividirlo en módulos independientes, dicho cambio solo se realizará previa propuesta y autorización expresa del usuario.
