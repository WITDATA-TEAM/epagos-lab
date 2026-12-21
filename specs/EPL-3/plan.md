# Plan EPL-3: reintento de débito sin doble cobro

Base: `specs/EPL-3_reintento-duplicado.md` (con la clave de idempotencia obligatoria, opción B ya decidida).

## Antes de empezar
- Falta cerrar la pregunta pendiente de `/speckit-clarify`: qué devuelve repetir la misma clave tras un timeout. Este plan asume la opción A (repite el 504).
- P-1 y P-3 siguen abiertas en la spec; no bloquean el código.
- La constitución de speckit sigue con placeholders, y `setup-plan.sh` espera `specs/spec.md`. Por eso este plan queda fuera de `specs/` y no genero `research.md` ni `data-model.md`.

## Cambios en el código
1. `src/http.ts`: leer el encabezado `idempotency-key` y pasarlo como segundo argumento a `servicio.reintentar`.
2. `src/servicio.ts`, `reintentar(id, clave)`: sin clave lanza 400 `CLAVE_IDEMPOTENCIA_REQUERIDA` antes de buscar el pago.
3. Mismo método: si la clave ya existe para ese pago, devuelve o lanza lo mismo que la primera vez, sin llamar al procesador. Se revisa antes que el estado.
4. Mismo método: si no existe, valida `RECHAZADO` y débito automático, guarda el pago en `PENDIENTE` y registra la clave, todo antes del primer `await`. Así dos pedidos simultáneos no se pisan.
5. Guardar por clave la promesa del resultado, no solo el valor. Así dos pedidos con la misma clave en vuelo reciben la misma respuesta.
6. `debitar`: ante `TimeoutDelProcesador`, guardar el pago `PENDIENTE` con `intentos` + 1 y recién después lanzar el 504. Hoy el pago vuelve a `RECHAZADO` y se puede cobrar otra vez.
7. Las claves van en un `Map` dentro del servicio, con clave compuesta `pagoId + clave`. No se toca `repositorio.ts`.

## Tests
8. `tests/reintento-duplicado.test.ts` con `armarServicio()` y `debito()`: un test por CA-1 a CA-9, contando débitos con `procesador.debitos`.
9. Timeout con monto terminado en 98; primer rechazo con 97 o 99.
10. Un test HTTP con dos `POST` en paralelo.
11. Ajustar `tests/servicio.test.ts`, donde las llamadas a `reintentar(id)` ahora necesitan clave. `tests/http.test.ts` ya manda el encabezado.

## Verificación
12. `npm test -- reintento-duplicado`, después `npm test` completo y `npm run typecheck`.
13. Primero los tests en rojo, después el código, siguiendo el flujo de las ramas `j2/*`.

## Riesgos
- El cambio es incompatible: avisar que `reintentos` ahora exige la clave.
- No resolver de paso otros huecos de EPL-1, 2, 4 y 5.
