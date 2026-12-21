---
description: "Tareas de EPL-3: reintento de débito sin doble cobro"
---

# Tasks: reintento de débito sin doble cobro (EPL-3)

**Input**: `specs/EPL-3/spec.md`, `specs/EPL-3/plan.md`
**Prerequisites**: plan.md y spec.md. No hay `research.md`, `data-model.md` ni `contracts/`.
**Tests**: incluidos. La spec los pide (sección 8) y el plan los escribe primero, en rojo.
**Supuesto pendiente**: repetir la misma clave tras un timeout repite el 504 (opción A de `/speckit-clarify`, todavía sin confirmar).

## Formato: `[ID] [P?] [Story] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin dependencias).
- Convención del repo: código, identificadores, mensajes y tests en español. Montos en `montoCentavos`. Usar `armarServicio()` y `debito()` de `tests/ayudas.ts`, y `procesador.debitos` para contar cobros.
- Solo se tocan `src/servicio.ts`, `src/http.ts` y los tests. No se arreglan otros huecos de EPL-1, 2, 4 y 5.

## Historias (de la spec)

- **US1 (P1)**: un solo reintento en curso por pago. Cubre CA-1 y CA-2.
- **US2 (P1)**: un timeout deja el resultado desconocido y no se puede reintentar. Cubre CA-3, CA-4, CA-5 y CA-6.
- **US3 (P2)**: clave de idempotencia obligatoria. Cubre CA-7, CA-8 y CA-9.

## Phase 1: Setup

- [X] T001 Confirmar la línea base: correr `npm test` y `npm run typecheck` y anotar que todo está en verde antes de tocar nada.
- [X] T002 Crear `tests/reintento-duplicado.test.ts` con los imports de `./ayudas` y un `describe` por historia (US1, US2, US3), sin tests todavía.

## Phase 2: Foundational

- [X] T003 En `src/servicio.ts`, extraer el guardado del pago en `PENDIENTE` y el chequeo de reintentable (débito automático y `RECHAZADO`) a un método privado, sin cambiar el comportamiento actual. Los tres US lo usan.

**Checkpoint**: `npm test` sigue en verde.

## Phase 3: US1 - Un solo reintento en curso por pago (P1) 🎯 MVP

**Objetivo**: dos reintentos simultáneos sobre el mismo pago envían un solo débito (RN-2, RN-6).
**Test independiente**: `npm test -- reintento-duplicado -t "en curso"`.

- [X] T004 [US1] En `tests/reintento-duplicado.test.ts`, test CA-1: pago con monto terminado en 97, dos `reintentar` en paralelo con `Promise.allSettled`; esperar un solo débito nuevo (`procesador.debitos`), uno cumplido y uno rechazado con 409 `PAGO_NO_REINTENTABLE`. Debe fallar (rojo).
- [X] T005 [US1] En el mismo archivo, test CA-2: con un reintento aún en vuelo, un segundo responde 409 y el procesador no recibe otro débito. Debe fallar (rojo).
- [X] T006 [US1] En `src/servicio.ts`, `reintentar`: guardar el pago en `PENDIENTE` antes del primer `await`, para que el segundo pedido lo vea no reintentable (RN-2).
- [X] T007 [US1] En `src/servicio.ts`, `debitar`: al responder el procesador, guardar `APROBADO` o `RECHAZADO` con `intentos` + 1 (RN-3). Correr T004 y T005 en verde.

**Checkpoint**: US1 se puede probar sola.

## Phase 4: US2 - Timeout deja el pago en resultado desconocido (P1)

**Objetivo**: tras un timeout el pago queda `PENDIENTE`, sin volver a `RECHAZADO`, y no se reintenta (RN-4, RN-5).
**Test independiente**: `npm test -- reintento-duplicado -t "timeout"`.

- [X] T008 [US2] En `tests/reintento-duplicado.test.ts`, test CA-3 y CA-4: monto terminado en 98, primer reintento da 504 `PROCESADOR_SIN_RESPUESTA`; el pago queda `PENDIENTE` con `intentos` + 1; un nuevo reintento da 409 y `procesador.debitos` no suma otro débito. Debe fallar (rojo).
- [X] T009 [US2] En el mismo archivo, test CA-6: pago que termina `RECHAZADO` en un reintento (monto terminado en 99) admite otro reintento. Test CA-5: aprobado en el segundo intento con `intentos` + 1 (regresión).
- [X] T010 [US2] En `src/servicio.ts`, `debitar`: ante `TimeoutDelProcesador`, guardar el pago `PENDIENTE` con `intentos` + 1 y recién después lanzar el 504 (RN-4, RN-5). Correr T008 y T009 en verde.

**Checkpoint**: US1 y US2 funcionan por separado.

## Phase 5: US3 - Clave de idempotencia obligatoria (P2)

**Objetivo**: `Idempotency-Key` obligatoria; la misma clave sobre el mismo pago devuelve la misma respuesta sin otro débito (RN-7, RN-8, RN-9).
**Test independiente**: `npm test -- reintento-duplicado -t "clave"`.

- [X] T011 [US3] En `tests/reintento-duplicado.test.ts`, tests CA-7, CA-8 y CA-9: misma clave simultánea (un solo débito y respuestas iguales), misma clave repetida después de terminar (mismo resultado, sin otro débito) y sin clave (400 `CLAVE_IDEMPOTENCIA_REQUERIDA` antes de revisar el pago). Incluir un caso con la misma clave en dos pagos distintos (RN-8) y la clave repetida tras timeout (supuesto pendiente). Deben fallar (rojo).
- [X] T012 [US3] En `src/servicio.ts`, `reintentar(id, clave)`: sin clave lanzar `ErrorDePago("CLAVE_IDEMPOTENCIA_REQUERIDA", 400, ...)` antes de buscar el pago.
- [X] T013 [US3] En `src/servicio.ts`: `Map` en memoria con clave `pagoId + clave` que guarda la promesa del resultado (valor o error). Consultarlo antes de validar el estado y devolver o lanzar lo mismo sin llamar al procesador.
- [X] T014 [US3] En `src/http.ts`, ruta de reintentos: leer el encabezado `idempotency-key` y pasarlo a `servicio.reintentar`.
- [X] T015 [P] [US3] En `tests/servicio.test.ts`, pasar una clave en las llamadas existentes a `reintentar` (dos tests en `describe("reintentar débito")`).
- [X] T016 [P] [US3] En `tests/http.test.ts`, agregar un test con dos `POST /pagos/:id/reintentos` en paralelo con la misma clave y otro sin encabezado (400). El test existente ya manda `idempotency-key`.

**Checkpoint**: las tres historias funcionan.

## Phase 6: Polish

- [X] T017 Correr `npm test` completo y `npm run typecheck`; todo en verde.
- [X] T018 Revisar a mano que `git diff` solo toque `src/servicio.ts`, `src/http.ts` y tests, y que `procesador.ts` y `repositorio.ts` queden sin cambios.
- [ ] T019 Actualizar el Estado de `specs/EPL-3/spec.md` a "Implementada" una vez cerradas las preguntas abiertas (P-1, P-3 y la de clave tras timeout).

## Dependencias y orden

- Setup, luego Foundational (T003), que bloquea las tres historias.
- US1 → US2 → US3: las tres tocan `src/servicio.ts`, así que van en orden. US3 cambia la firma de `reintentar`, y por eso T015 va después de T012.
- Dentro de cada historia: tests en rojo, luego código.
- Paralelo: solo T015 y T016, que usan archivos distintos y dependen de T012 y T014.

## Estrategia

- **MVP**: Phase 1 a 4 (US1 y US2) frenan los dos cobros dobles del ticket sin cambiar el contrato.
- **Incremental**: US3 agrega la clave obligatoria, que es un cambio incompatible; avisar a quienes consumen el endpoint antes de publicarlo.
