# Arquitectura Técnica — CONCURSO DOCENTE

## 1. Arquitectura general

El sistema adopta una arquitectura de **monolito modular con frontend y backend independientes**:

- **Backend (`backend/`)**: Aplicación monolítica en **Laravel 13 (PHP 8.3+)** organizada internamente por módulos de dominio. Expone una API **REST JSON** y centraliza la lógica de negocio, la autenticación, la autorización, las reglas configurables por convocatoria/empleo y el acceso a **PostgreSQL**.
- **Frontend (`frontend/`)**: Aplicación SPA en **React 19.3 + TypeScript** compilada con **Vite** y estilizada con **Tailwind CSS 4**, organizada por módulos funcionales. Consume exclusivamente la API REST del backend.
- **Base de datos**: Instancia única de **PostgreSQL** compartida por toda la plataforma multiusuario y multiperfil.

Quedan explícitamente descartadas las arquitecturas de microservicios y los esquemas de bases de datos independientes por usuario o por perfil docente.

---

## 2. Responsabilidades de Frontend y Backend

| Dimensión | Responsabilidad del Backend (Laravel 13) | Responsabilidad del Frontend (React 19.3 + TS) |
| :--- | :--- | :--- |
| **Lógica de negocio y reglas CNSC** | Única fuente de verdad para reglas de negocio, estructura configurable de convocatorias/empleos/perfiles, calificación de simulacros, cálculo de métricas y validaciones definitivas. | Orquestación de flujos de interfaz, selección del perfil de preparación activo y validaciones preventivas para mejorar la experiencia de usuario. |
| **Datos y persistencia** | Lectura, escritura, integridad referencial, trazabilidad documental, conservación histórica y aislamiento de registros por usuario en PostgreSQL. | Almacenamiento temporal de estado de interfaz y estado de sesión en memoria del cliente (sin credenciales ni tokens en `localStorage` o `sessionStorage`). |
| **Autenticación y autorización** | Emisión/verificación de sesiones SPA con Sanctum (cookies + CSRF), verificación de cuentas activas (`is_active`), roles (`ADMIN`, `STUDENT`), políticas y propiedad de recursos. | Gestión de estado de sesión mediante Context API, protección de rutas visuales por rol y ocultamiento de acciones no autorizadas (nunca como control de seguridad definitivo). |
| **Presentación** | Serialización consistente de respuestas JSON y códigos HTTP estándar. | Renderizado de vistas responsive, componentes accesibles, gráficas con **Recharts** e iconografía con **Lucide React**. |

---

## 3. Estructura de carpetas

La estructura física normalizada del repositorio separa tres directorios raíz:

```text
CONCURSO-DOCENTE/
├── backend/         # Aplicación Laravel 13 (API REST)
├── frontend/        # Aplicación React 19.3 + TypeScript + Vite
└── documentation/   # Documentación arquitectónica oficial
```

### Backend (`backend/app/Modules`)

Los 12 módulos de dominio residen dentro de `backend/app/Modules`:

```text
backend/app/
└── Modules/
    ├── Authentication/
    ├── Users/
    ├── Roles/
    ├── Academic/
    ├── Competencies/
    ├── Topics/
    ├── Contents/
    ├── Questions/
    ├── Simulations/
    ├── Evaluations/
    ├── Progress/
    └── Reports/
```

Cada módulo agrupa sus propios artefactos internos (controladores, peticiones de validación, middleware cuando aplica, servicios, modelos, políticas de autorización, recursos de respuesta y rutas de módulo), evitando mezclar lógica de distintos dominios en carpetas genéricas.

### Frontend (`frontend/src/modules`)

Las funcionalidades residen dentro de `frontend/src/modules`:

```text
frontend/src/
├── app/
├── assets/
├── components/
│   ├── ui/
│   ├── common/
│   └── charts/
├── layouts/
├── modules/
│   ├── authentication/
│   ├── users/
│   ├── roles/
│   ├── academic/
│   ├── competencies/
│   ├── topics/
│   ├── contents/
│   ├── questions/
│   ├── simulations/
│   ├── evaluations/
│   ├── progress/
│   └── reports/
├── routes/
├── services/
├── hooks/
├── stores/
├── types/
└── utils/
```

Cada módulo funcional encapsula sus páginas, componentes específicos, hooks, contextos, servicios de consumo API y tipos TypeScript, apoyándose en el cliente HTTP centralizado (`src/services/api.ts`) y componentes transversales compartidos.

---

## 4. Organización modular y soporte multiperfil

El sistema mantiene exactamente los **12 módulos principales aprobados**:

1. `Authentication`
2. `Users`
3. `Roles`
4. `Academic`
5. `Competencies`
6. `Topics`
7. `Contents`
8. `Questions`
9. `Simulations`
10. `Evaluations`
11. `Progress`
12. `Reports`

### Integración del enfoque multiperfil sin agregar nuevos módulos

Para soportar múltiples convocatorias CNSC y empleos docentes sin romper la estructura modular ni crear módulos adicionales:

1. **Contexto normativo y académico en `Academic`**: El módulo `Academic` concentra el modelado y administración de **Convocatorias**, **Empleos docentes (OPEC)**, **Perfiles de preparación**, **Estructura configurable de pruebas y componentes evaluados** y **Fuentes oficiales de trazabilidad**.
2. **Desacoplamiento entre contenido común y específico**:
   - Los módulos `Competencies`, `Topics`, `Contents` y `Questions` distinguen entre elementos **comunes reutilizables** (por ejemplo, lectura crítica, razonamiento cuantitativo, competencias blandas o competencias pedagógicas transversales cuando los referentes oficiales lo permitan) y elementos **específicos de un empleo o perfil** (conocimientos disciplinares y pedagogía específica del área).
   - La reutilización se logra mediante asociaciones relacionales y contextualización por perfil, evitando duplicar innecesariamente contenidos o preguntas compatibles.
3. **Reglas de evaluación guiadas por datos, no por código fijo**:
   - La estructura documentada para el proceso docente 2026 (pruebas de *Aptitudes y competencias básicas* —con componentes como *Lectura crítica*, *Razonamiento cuantitativo*, *Competencias blandas*, *Conocimientos disciplinares y competencias pedagógicas*—, *Prueba psicotécnica*, *Valoración de antecedentes* y *Entrevista* cuando corresponda) se adopta únicamente como **referencia de diseño**.
   - `Simulations` y `Evaluations` leen en tiempo de ejecución las pruebas, componentes, ponderaciones, puntajes mínimos y carácter eliminatorio o clasificatorio configurados en `Academic` para la convocatoria y empleo seleccionados, en lugar de incorporar constantes rígidas en el código.
4. **Trazabilidad documental transversal**:
   - Las reglas de evaluación, competencias, temas, contenidos y preguntas pueden vincularse a sus **fuentes oficiales** (acuerdos, anexos técnicos, guías de orientación CNSC) diferenciando explícitamente entre requisitos oficiales y material de apoyo pedagógico.
5. **Aislamiento y segmentación por usuario y perfil**:
   - `Simulations`, `Evaluations`, `Progress` y `Reports` operan siempre contextualizados por **usuario propietario** y **perfil de preparación / convocatoria**, garantizando resultados históricos independientes y métricas fieles al empleo que prepara cada estudiante.

Principios de diseño modular que se conservan:
- **Alta cohesión**: Cada módulo es responsable de un dominio funcional claro y acotado.
- **Bajo acoplamiento**: La comunicación entre módulos del backend se realiza mediante contratos/servicios internos bien definidos, sin dependencias circulares.
- **Trazabilidad entre capas**: Correspondencia directa entre los 12 módulos del backend y los 12 módulos del frontend.

El detalle de responsabilidades, dependencias y alcance de cada módulo se documenta en [MODULES.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/MODULES.md).

---

## 5. Comunicación API REST

La interacción entre el frontend y el backend ocurre exclusivamente mediante **API REST sobre HTTP/HTTPS con intercambio de datos en JSON**:

- **Convenciones REST y versionado**:
  - Los nuevos módulos de dominio (académico, competencias, temas, contenidos, preguntas, simulacros, evaluaciones, progreso, reportes y administración) se expondrán bajo el prefijo versionado **`/api/v1/...`** (recursos en plural y verbos HTTP semánticos `GET`, `POST`, `PUT`/`PATCH`, `DELETE`).
  - Los endpoints base ya operativos (`/api/health` y `/api/auth/*`) se **mantienen sin migrar** a `/api/v1/auth/*` por decisión aprobada.
- **Códigos de estado estándar**: `200`, `201`, `204` para operaciones exitosas; `400`/`422` para errores de validación; `401` para no autenticado; `403` para cuenta inactiva o no autorizado; `404` para recurso inexistente; `500` para errores internos.
- **Contratos consistentes**: Respuestas JSON estructuradas (`status`, `message`, `data` cuando aplica), paginación en listados y errores de validación normalizados por Laravel.
- **Aislamiento de respuestas sensibles**: El backend nunca expone hashes de contraseña, `remember_token` ni claves de respuesta correcta durante un simulacro en curso.
- **Contenidos y adjuntos seguros**: Los contenidos académicos se intercambian en **Markdown estructurado** (renderizado de forma segura en React sin HTML crudo arbitrario para prevenir XSS); los archivos adjuntos admiten inicialmente **PDF e imágenes** (`PNG`, `JPG`, `WebP`), validados por MIME/extensión en backend, en **almacenamiento privado** mediante `Storage` con **límite configurable de 20 MB por archivo**.
- **Cliente centralizado**: El frontend consume la API únicamente a través de la instancia centralizada de Axios (`frontend/src/services/api.ts`), configurada con `VITE_API_URL`, `withCredentials: true` y `withXSRFToken: true`.

---

## 6. Autenticación

La autenticación está definida e implementada mediante **Laravel Sanctum en modo SPA stateful**:

- **Cookies de sesión seguras** gestionadas por el guard `web` (con almacenamiento de sesiones en PostgreSQL) y protección **CSRF** mediante `/sanctum/csrf-cookie` y middleware `$middleware->statefulApi()`.
- **Sin tokens personales (`Bearer`)** ni almacenamiento de credenciales/sesión en `localStorage` o `sessionStorage`.
- **CORS estricto**: orígenes explícitos (`CORS_ALLOWED_ORIGINS`), `supports_credentials => true`, sin comodines (`*`).
- **Ciclo de sesión**: `POST /api/auth/login` (regeneración de sesión), `GET /api/auth/me` (protegida por `auth:sanctum` y verificación de cuenta activa) y `POST /api/auth/logout` (invalidación de sesión y regeneración de token CSRF).

---

## 7. Seguridad

La seguridad se diseña bajo el principio de defensa en profundidad, con **Laravel como autoridad definitiva**:

1. **Autorización en backend (obligatoria)**:
   - Basada en roles (`ADMIN`, `STUDENT` en relación `N:M` vía `user_roles`) y mecanismos nativos de Laravel (`Policies`, `Gates` y middlewares), sin sistema dinámico de permisos.
   - Verificación obligatoria de cuenta activa (`EnsureUserIsActive`, `HTTP 403`) en rutas protegidas.
   - Validación estricta de propiedad del recurso (*ownership*) para impedir accesos horizontales (IDOR) a intentos, respuestas, evaluaciones, progreso o reportes de otros usuarios.
2. **Autorización en frontend (complementaria)**:
   - Rutas protegidas (`ProtectedRoute`) y prioridad de rol efectiva (`ADMIN` sobre `STUDENT`) para ofrecer una interfaz coherente. Nunca reemplaza la validación del servidor.
3. **Integridad en evaluaciones y simulacros**:
   - La selección de reactivos según las reglas de la convocatoria/perfil, el cálculo de puntajes, la verificación de respuestas correctas y el control de estado/tiempo se validan exclusivamente en el backend.
   - Las respuestas correctas y retroalimentaciones solo se entregan cuando las reglas del modo práctica o la finalización del simulacro lo permiten.
4. **Protección general**:
   - Prevención de enumeración de usuarios en login.
   - Validación y tipado estricto de todas las entradas HTTP en el backend.
   - Uso de Eloquent ORM y consultas parametrizadas para prevenir inyección SQL.
   - Contraseñas cifradas con hashing estándar de Laravel y secretos gestionados únicamente en `.env`.

---

## 8. Responsabilidades de cada capa

### Capas del Backend (`backend/app/Modules/<Modulo>`)

| Capa | Responsabilidad |
| :--- | :--- |
| **HTTP / Entrada** (Rutas, Controladores, Form Requests) | Recibir peticiones HTTP, validar estructura y formato de entrada, delegar la ejecución a la capa de aplicación y retornar respuestas JSON mediante Resources. |
| **Autorización** (Middlewares, Policies, Gates) | Verificar autenticación, cuenta activa, rol y propiedad sobre el recurso antes de ejecutar acciones de negocio. |
| **Aplicación / Servicios** | Orquestar casos de uso, reglas de negocio configurables por convocatoria/perfil, transacciones y coordinación entre módulos. |
| **Dominio / Persistencia** (Modelos Eloquent, Consultas) | Representar entidades de negocio, relaciones en PostgreSQL y encapsular consultas de datos. |
| **Presentación API** (API Resources) | Transformar modelos en contratos JSON estables y seguros. |

### Capas del Frontend (`frontend/src/modules/<modulo>`)

| Capa | Responsabilidad |
| :--- | :--- |
| **Páginas / Vistas** | Componer pantallas por funcionalidad, gestionar navegación y estados de carga/error. |
| **Componentes UI** | Renderizar elementos reutilizables de interfaz (formularios, tablas, tarjetas, gráficas con Recharts e iconos con Lucide React). |
| **Hooks / Contexto / Estado** | Encapsular lógica de interfaz, sincronización con la API y estado local o compartido del módulo. |
| **Servicios API** | Centralizar las llamadas HTTP hacia los endpoints REST del módulo usando `apiClient`. |
| **Tipos / Contratos** | Definir interfaces TypeScript estrictas alineadas con los contratos JSON del backend. |

---

## Decisiones arquitectónicas cerradas y pendientes

### Decisiones funcionales cerradas
- `/api/auth/*` se mantiene sin migrar a `/api/v1/auth/*` por ahora; los nuevos módulos usarán `/api/v1/...`.
- `ADMIN` se mantiene como rol efectivo prioritario cuando un usuario posea simultáneamente `ADMIN` y `STUDENT`.
- Adjuntos académicos: PDF e imágenes en almacenamiento privado con límite configurable de 20 MB por archivo.
- Exportaciones CSV/PDF: diferidas para una fase posterior (visualización inicial con Recharts).

### Pendiente menor de entorno
- Confirmar la versión exacta de PostgreSQL instalada (`>= 15` vs. `< 15`) y si se utilizarán índices únicos parciales estándar sin requerir la extensión `btree_gist` (ver [DATABASE.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/DATABASE.md)).
