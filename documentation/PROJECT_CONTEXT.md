# Contexto del Proyecto — CONCURSO DOCENTE

## 1. Descripción general

**CONCURSO DOCENTE** es una plataforma web multiusuario diseñada para la preparación de aspirantes a **diferentes empleos docentes de los concursos de méritos de la Comisión Nacional del Servicio Civil (CNSC) en Colombia**.

La plataforma está concebida desde su arquitectura con un **enfoque multiperfil y multiconvocatoria**, de modo que no quede limitada a un único cargo ni a una sola área del conocimiento. El **primer perfil de validación y desarrollo de contenidos** será **Docente de Aula — Tecnología e Informática**, sirviendo como referencia operativa para incorporar posteriormente otras áreas y empleos docentes.

El sistema centraliza convocatorias, empleos, perfiles de preparación, fuentes oficiales, contenidos de estudio y bancos de preguntas compartidos (reutilizando componentes comunes y diferenciando contenidos disciplinares específicos), mientras mantiene de forma estrictamente independiente la actividad, los intentos, las respuestas, las evaluaciones y el progreso individual de cada estudiante.

---

## 2. Objetivo del producto

Ofrecer una herramienta estructurada, configurable y trazable a referentes oficiales que permita a los aspirantes prepararse de manera autónoma y medible para el Concurso Docente correspondiente a su convocatoria y empleo mediante:

- Consulta contextualizada de la convocatoria CNSC, el empleo docente (OPEC, cargo, nivel, área, requisitos y funciones) y las reglas de evaluación configuradas para dicho proceso.
- Estudio organizado de contenidos académicos alineados a pruebas, componentes, competencias, temas y subtemas, con trazabilidad a fuentes documentales oficiales.
- Práctica continua con un banco de preguntas reutilizable y segmentado por perfil de preparación.
- Realización de simulacros ajustados a la configuración del proceso y empleo seleccionado.
- Evaluación objetiva y consulta detallada de resultados históricos.
- Visualización de estadísticas e indicadores individuales de progreso por perfil de preparación, componente y competencia.

---

## 3. Enfoque multiperfil y perfiles docentes contemplados

La plataforma separa claramente tres conceptos académicos y normativos:

1. **Convocatoria**: Proceso de selección de la CNSC con sus acuerdos, anexos técnicos, reglas de evaluación, tipos de pruebas, ponderaciones, puntajes mínimos, cronograma, guías de orientación y vigencia. Cada convocatoria puede tener reglas distintas.
2. **Empleo docente**: Cargo específico al que aspira el usuario (OPEC, denominación, nivel o ciclo educativo, área o especialidad, requisitos de formación y experiencia, funciones y convocatoria a la que pertenece).
3. **Perfil de preparación**: Configuración académica que articula los componentes evaluados, competencias, temas, subtemas, contenidos, fuentes oficiales, preguntas, simulacros y reglas de evaluación aplicables para preparar al aspirante.

### Perfiles docentes iniciales contemplados

La arquitectura soporta, entre otros, los siguientes empleos y perfiles:

- **Docente de Aula — Tecnología e Informática** *(perfil piloto inicial para validación y primera carga de contenidos)*.
- **Docente de Aula — Primaria**.
- **Docente de Aula — Matemáticas**.
- **Docente de Aula — Ciencias Sociales**.
- **Docente de Aula — Ciencias Naturales**.
- **Docente de Aula — Lengua Castellana**.
- Otros empleos docentes y áreas que se incorporen posteriormente según nuevas convocatorias CNSC.

> **Alcance documental**: Los temarios completos de las distintas especialidades no se diseñan ni cargan en esta fase documental. Su incorporación se realizará progresivamente a partir de fuentes oficiales verificadas, iniciando con Tecnología e Informática.

---

## 4. Público objetivo

La plataforma contempla dos perfiles iniciales:

| Rol inicial | Código | Descripción | Uso principal |
| :--- | :--- | :--- | :--- |
| **Estudiante** | `STUDENT` | Aspirantes a empleos docentes en los concursos CNSC de Colombia. | Seleccionar su perfil de preparación, estudiar contenidos, practicar preguntas, presentar simulacros, revisar evaluaciones y consultar su progreso y reportes individuales. |
| **Administrador** | `ADMIN` | Responsables de la gestión académica, normativa y operativa de la plataforma. | Gestionar usuarios y roles, registrar convocatorias, empleos docentes, perfiles de preparación, fuentes oficiales, estructura de pruebas/componentes, competencias, temas, contenidos, banco de preguntas y configuraciones de simulacros. |

---

## 5. Stack tecnológico aprobado

Todas las decisiones técnicas deben ajustarse estrictamente al siguiente stack:

| Capa / Componente | Tecnología aprobada |
| :--- | :--- |
| **Backend** | Laravel 13 |
| **Lenguaje Backend** | PHP 8.3 o superior |
| **Frontend** | React 19.3 + TypeScript |
| **Bundler Frontend** | Vite |
| **Estilos** | Tailwind CSS 4 |
| **Base de datos** | PostgreSQL |
| **Comunicación** | API REST JSON |
| **Autenticación** | Laravel Sanctum (SPA mediante cookies de sesión y protección CSRF) |
| **Gráficas** | Recharts |
| **Iconografía** | Lucide React |

---

## 6. Reglas permanentes del proyecto

1. **Arquitectura fija**: Monolito modular con frontend (`frontend/`) y backend (`backend/`) independientes. No se utilizarán microservicios ni bases de datos independientes por usuario.
2. **Organización modular obligatoria**:
   - Backend organizado por módulos de dominio en `backend/app/Modules`.
   - Frontend organizado por funcionalidades en `frontend/src/modules`.
   - Se conservan exactamente los 12 módulos principales aprobados.
3. **Multiusuario con aislamiento de datos personales**: Convocatorias, empleos, perfiles de preparación, fuentes oficiales, contenidos y bancos de preguntas son compartidos; los intentos, respuestas, resultados y progreso pertenecen exclusivamente a cada usuario.
4. **Configurabilidad por convocatoria y empleo**: Las reglas de evaluación (tipos de pruebas, componentes, ponderaciones, puntajes mínimos y carácter eliminatorio o clasificatorio) deben modelarse como datos configurables por convocatoria y empleo, nunca codificadas como reglas universales e inmodificables.
5. **Trazabilidad documental oficial**: Todo contenido evaluativo y regla normativa debe poder trazarse a su documento oficial (acuerdo, anexo técnico, guía de orientación o referente curricular). No se debe presentar una interpretación o propuesta de estudio como requisito oficial sin respaldo documental.
6. **Autorización en doble capa**: Implementada en backend y frontend basada en roles (`ADMIN`, `STUDENT`) y políticas nativas de Laravel (sin sistema dinámico de permisos), siendo **Laravel la autoridad definitiva** en control de acceso y reglas de negocio.
7. **Control estricto del alcance**: No se deben inventar funcionalidades, temarios ni ponderaciones fuera de lo aprobado ni modificar decisiones arquitectónicas sin autorización expresa del usuario.
8. **Ejecución manual de operaciones de entorno**: Todas las instalaciones, comandos de terminal, conexiones a base de datos, migraciones, seeders y pruebas son ejecutados manualmente por el usuario (ver [DEVELOPMENT_RULES.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/DEVELOPMENT_RULES.md)).

---

## 7. Metodología de trabajo con Antigravity

El desarrollo del proyecto se ejecuta de forma incremental, ordenada y supervisada mediante tareas acotadas:

1. **Definición por tarea**: El usuario asigna tareas numeradas (por ejemplo, `Tarea 0.1`, `Tarea 2.5`) con objetivo, alcance y restricciones explícitas.
2. **Alineación documental**: Antes de producir artefactos o código, Antigravity debe respetar lo establecido en los cinco documentos base dentro de `documentation/`.
3. **Respeto estricto al alcance**: Cada tarea se limita exactamente a los entregables solicitados, sin adelantar pasos ni modificar archivos fuera de su ámbito.
4. **Transparencia ante dudas o contradicciones**: Si surge una ambigüedad, decisión pendiente o conflicto entre instrucciones, se documenta explícitamente sin resolverlo de forma arbitraria.
5. **Puntos de control**: Al finalizar cada tarea, Antigravity entrega el resumen de resultados y se detiene hasta recibir autorización expresa del usuario para iniciar la siguiente fase.

---

## Documentos relacionados

- [ARCHITECTURE.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/ARCHITECTURE.md) — Arquitectura técnica, enfoque multiperfil, capas, API y seguridad.
- [DATABASE.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/DATABASE.md) — Modelo conceptual de datos multiperfil, reutilización, trazabilidad e integridad histórica.
- [MODULES.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/MODULES.md) — Catálogo, responsabilidades y dependencias de los 12 módulos.
- [DEVELOPMENT_RULES.md](file:///c:/xampp8_4/htdocs/CONCURSO-DOCENTE/documentation/DEVELOPMENT_RULES.md) — Reglas operativas, rigor documental y protocolo de trabajo.
