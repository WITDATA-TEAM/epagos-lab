> Copia para la demo de `repo/.specify/memory/constitution.md`.

# epagos-lab Constitution

> Servicio de pagos ficticio para capacitación en Claude Code y Spec-Driven Development.
> Esta constitución es la misma para todo el curso: no se modifica por repositorio o por persona.

## Core Principles

### I. La estructura de Spec Kit no se mueve

Las carpetas y subcarpetas que crea Spec Kit se respetan tal cual, en todas las ramas y para todas las personas del curso:

- `.specify/memory/`: la constitución (`constitution.md`).
- `.specify/templates/`, `.specify/scripts/`, `.specify/workflows/` e `.specify/integrations/`: las genera la CLI `specify`. No se editan a mano ni se renombran.
- `.claude/skills/speckit-*/`: los comandos `/speckit-*`. No se editan a mano ni se renombran.
- `specs/`: una carpeta por ticket (principio II) y la plantilla del curso `specs/_PLANTILLA_SPEC.md`.

Si hay que cambiar algo de esa estructura, se actualiza la CLI o se enmienda esta constitución. No se hacen retoques locales.

**Razón:** los scripts de Spec Kit buscan los archivos por ruta. Una carpeta fuera de lugar rompe `/speckit-clarify`, `/speckit-checklist`, `/speckit-tasks` e `/speckit-implement`, como ya pasó cuando una spec quedó suelta en `specs/`.

### II. Un ticket, una carpeta de feature

Cada ticket de `tickets/` (EPL-1 a EPL-5) tiene su carpeta `specs/EPL-<n>/`. Los nombres de archivo son los que esperan los scripts:

- `spec.md`: la spec, con las secciones de `specs/_PLANTILLA_SPEC.md`.
- `plan.md`, `tasks.md`.
- `research.md`, `data-model.md`, `quickstart.md` y `contracts/`, solo si el plan los necesita.
- `checklists/`: las checklists de calidad de requisitos (`requirements.md`, `reintentos.md`, etc.).

`.specify/feature.json` apunta a la carpeta del ticket en curso. Es estado local y no se commitea (ya lo ignora `.specify/.gitignore`).

**Razón:** con una carpeta por ticket, cualquier persona encuentra spec, plan y tareas sin preguntar, y los scripts funcionan sin parámetros.

### III. La spec va antes que el código

El orden es siempre: `/speckit-specify`, `/speckit-clarify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`. `/speckit-checklist` y `/speckit-analyze` se usan entre medio cuando hay dudas.

- No se escribe código de un ticket sin `spec.md` en `specs/EPL-<n>/`.
- Una spec con preguntas abiertas está en Borrador. Quien implementa sin cerrarlas lo declara y lo anota en la spec.
- El código implementa lo que dice la spec. Si el código y la spec difieren, se corrige la spec primero.

**Razón:** el curso enseña Spec-Driven Development. La spec es la fuente de verdad y el código es su consecuencia.

### IV. Tests primero, contra los criterios de aceptación (NON-NEGOTIABLE)

- Cada criterio de aceptación (CA-n) de la spec tiene al menos un test que lo nombra o lo cubre.
- Los tests nuevos se escriben antes del código y se ve que fallan antes de implementar.
- Se usan `armarServicio()` y `debito()` de `tests/ayudas.ts`. El reloj se inyecta, nunca se usa la hora real. Los cobros se cuentan con `procesador.debitos`.
- Antes de dar un ticket por terminado, `npm test` y `npm run typecheck` pasan completos.

**Razón:** un criterio sin test no se puede verificar, y los bugs de este repo (cobros duplicados, montos inválidos) son justamente los que solo un test detecta.

### V. Alcance acotado al ticket

El código tiene huecos a propósito: cada ticket describe uno. Se trabaja el hueco del ticket en curso y nada más:

- No se arreglan de paso los huecos de otros tickets.
- Se tocan solo los archivos que el plan nombra.
- La arquitectura en capas (`http.ts` → `servicio.ts` → `procesador.ts` / `repositorio.ts`, con `dominio.ts`) se mantiene. Las reglas de negocio viven en `servicio.ts` y solo `ErrorDePago` cruza hacia HTTP.
- Una rama por ticket, con el nombre `fix/EPL-<n>-<descripcion-corta>`.

**Razón:** los huecos se usan en las demos de las jornadas. Un arreglo fuera de turno rompe la práctica de quien viene después.

### VI. Español y datos ficticios

- Código, identificadores, mensajes de error, specs y tests están en español.
- Montos siempre en centavos enteros (`montoCentavos`), moneda fija `ARS`.
- Nunca se usan datos reales: tarjetas, CBU/CVU, clientes, credenciales ni claves. Todo es ficticio y vive en memoria.
- No se agregan conexiones a servicios reales ni secretos al repo.

**Razón:** es un entorno de capacitación y debe poder compartirse sin riesgo.

## Restricciones adicionales

- Node.js 20+, TypeScript, Jest con ts-jest. No se agrega un framework HTTP ni una base de datos sin un ticket que lo pida.
- Un cambio incompatible del contrato HTTP se declara en la spec, sección Contratos y API.

## Flujo de trabajo y publicación

- El trabajo de cada ticket se hace en su rama y entra a `main` por pull request.
- La constitución es la excepción: se publica directamente en `main` para que todo el curso tenga la misma versión.
- Los commits mencionan el ticket (`EPL-3: ...`).

## Governance

- Esta constitución prevalece sobre cualquier otra práctica del repo. `CLAUDE.md` describe cómo trabajar con el código y no la contradice.
- Se enmienda con un commit sobre `.specify/memory/constitution.md` en `main` que explique el cambio y suba la versión: MAJOR si quita o redefine un principio, MINOR si agrega uno o amplía una regla, PATCH si solo aclara.
- Quien revisa una spec, un plan o un PR verifica que cumpla los principios. Las desviaciones se anotan y se justifican en la spec.
- La constitución no se edita por rama de ticket: los cambios entran solo por `main`, para que todos tengan la misma.

**Version**: 1.0.0 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21
