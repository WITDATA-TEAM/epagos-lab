# Spec: un reintento de débito no cobra dos veces

> Caso de práctica sobre `epagos-lab`. Todos los datos son ficticios.

| Campo | Valor |
|---|---|
| Ticket | EPL-3 |
| Estado | Borrador |
| Responsable | Equipo de Pagos (ficticio) |

## Clarifications

### Session 2026-12-21

- Q: ¿Quien llama a `POST /pagos/:id/reintentos` tiene que enviar una clave de idempotencia (`Idempotency-Key`)? → A: Sí, es obligatoria. Sin ella responde 400, y repetir la misma clave devuelve el mismo resultado.

## 1. Objetivo

Evitar que `POST /pagos/:id/reintentos` genere un segundo cobro de la misma cuota. Hoy pasa en dos situaciones: dos pedidos casi simultáneos sobre el mismo pago, y un reintento después de que el procesador cobró pero no respondió. Se considera resuelto cuando, en ambas, el procesador recibe un solo débito.

## 2. Alcance

- `POST /pagos/:id/reintentos` exige el encabezado `Idempotency-Key`. Repetir la misma clave sobre el mismo pago devuelve el mismo resultado sin otro débito.
- Un solo reintento en curso por pago: mientras uno espera al procesador, otro pedido sobre el mismo pago se rechaza sin llamar al procesador.
- Un timeout del procesador deja el resultado como desconocido: el pago no vuelve a ser reintentable.
- Aplica al reintento y al débito inicial que hace `POST /pagos` con `debito_automatico`.

## 3. Fuera de alcance

- Resolver los pagos que quedan en resultado desconocido (confirmar con el procesador si cobró). Es materia de conciliación (EPL-5).
- Límite de cantidad de reintentos.
- Reintentos automáticos programados.
- Idempotencia en `POST /pagos` (dos creaciones iguales siguen siendo dos pagos).
- Cualquier otro hueco de los tickets EPL-1, 2, 4 y 5.

## 4. Contratos y API

`POST /pagos/:id/reintentos`

| Encabezado | Obligatorio | Descripción |
|---|---|---|
| `Idempotency-Key` | Sí | Identifica el reintento. La genera quien llama y es única por pago |

**Cambio incompatible:** hoy la clave no se pide. Quienes consumen el endpoint tienen que empezar a enviarla.

| Situación | Respuesta |
|---|---|
| Falta la clave | 400 `CLAVE_IDEMPOTENCIA_REQUERIDA`, sin llamar al procesador |
| Clave ya usada en ese pago | La misma respuesta que la primera vez, sin otro débito |
| Débito reintentado y aprobado o rechazado | 200 con el pago actualizado (`intentos` + 1) |
| Pago en estado `PENDIENTE` (reintento en curso o resultado desconocido) | 409 `PAGO_NO_REINTENTABLE` |
| El pago no existe | 404 `PAGO_NO_ENCONTRADO` |
| Pago aprobado, o que no es débito automático | 409 `PAGO_NO_REINTENTABLE` (sin cambios) |
| Timeout del procesador | 504 `PROCESADOR_SIN_RESPUESTA` (sin cambios); el pago queda `PENDIENTE` |

Ejemplo, segundo pedido mientras el primero está en curso:

```json
{ "codigo": "PAGO_NO_REINTENTABLE", "mensaje": "Solo se reintentan débitos automáticos rechazados" }
```

## 5. Reglas de negocio

- **RN-1:** Un pago admite reintento solo si es débito automático y está `RECHAZADO` (sin cambios), salvo que la clave ya se haya usado en ese pago (RN-7).
- **RN-2:** Al aceptar un reintento, el pago pasa a `PENDIENTE` antes de llamar al procesador. Mientras esté `PENDIENTE` no admite otro reintento.
- **RN-3:** Si el procesador responde, el pago queda `APROBADO` o `RECHAZADO` según la respuesta.
- **RN-4:** Si el procesador no responde (timeout), el pago queda `PENDIENTE`, no se vuelve a `RECHAZADO` y no se puede reintentar. El comercio recibe 504.
- **RN-5:** Todo débito enviado al procesador cuenta en `intentos`, incluso el que termina en timeout.
- **RN-6:** Por cada pedido aceptado se envía como mucho un débito al procesador.
- **RN-7:** La misma clave sobre el mismo pago devuelve siempre la respuesta guardada y no genera otro débito, aunque el pago ya no esté `RECHAZADO`. Se revisa la clave antes que el estado.
- **RN-8:** La clave vale por pago: la misma clave en dos pagos distintos son dos reintentos distintos.
- **RN-9:** Sin clave se responde 400 antes de revisar el pago o llamar al procesador. Las claves se guardan en memoria, igual que los pagos.

## 6. Casos borde

| Caso | Comportamiento esperado |
|---|---|
| Misma clave repetida después de terminado el reintento | Devuelve el resultado guardado, sin otro débito |
| Clave distinta después de un reintento rechazado | Es un reintento nuevo y válido. Si quedó `APROBADO`, 409 |
| Dos pedidos simultáneos con la misma clave | Un solo débito. Los dos reciben la misma respuesta |
| Dos pedidos simultáneos con claves distintas sobre el mismo pago rechazado | Un solo débito. Uno responde 200 y el otro 409 |
| Dos pedidos simultáneos sobre pagos distintos | Ambos se procesan, sin interferirse |
| Timeout en el reintento (monto terminado en 98) | 504, pago `PENDIENTE`, un solo débito nuevo. Otro reintento da 409 |
| Timeout en el débito inicial de `POST /pagos` | Ya queda `PENDIENTE` y no reintentable, sin cambios |
| Monto inválido | No aplica: se rechaza al crear (EPL-1) |
| Estado incorrecto (`APROBADO`) | 409 `PAGO_NO_REINTENTABLE`, sin llamar al procesador |
| Pago inexistente | 404 `PAGO_NO_ENCONTRADO` (con clave presente) |
| Falta la clave | 400 `CLAVE_IDEMPOTENCIA_REQUERIDA`, aunque el pago no exista |
| Fallo inesperado del procesador (error distinto de timeout) | Fuera de esta spec: se mantiene el comportamiento actual (500) |

## 7. Criterios de aceptación

- **CA-1:** Dado un débito rechazado, cuando llegan dos reintentos simultáneos con claves distintas, entonces el procesador recibe un solo débito nuevo, uno responde 200 y el otro 409 `PAGO_NO_REINTENTABLE`.
- **CA-2:** Dado un reintento en curso, cuando llega otro, entonces responde 409 y el procesador no recibe otro débito.
- **CA-3:** Dado un reintento que terminó en timeout, cuando el comercio reintenta de nuevo, entonces responde 409, el pago sigue `PENDIENTE` y el procesador no recibe otro débito.
- **CA-4:** Dado un reintento que terminó en timeout, cuando se consulta el pago, entonces está `PENDIENTE` con `intentos` incrementado en 1.
- **CA-5:** Dado un débito rechazado, cuando se reintenta una vez y el procesador responde, entonces el pago pasa a `APROBADO` o `RECHAZADO` y `intentos` aumenta en 1 (sin regresión).
- **CA-6:** Dado un reintento que terminó `RECHAZADO`, cuando se reintenta otra vez con una clave nueva, entonces se acepta como un reintento nuevo.
- **CA-7:** Dado un débito rechazado, cuando llegan dos reintentos simultáneos con la misma clave, entonces el procesador recibe un solo débito nuevo y las dos respuestas son iguales.
- **CA-8:** Dado un reintento terminado, cuando se repite la misma clave, entonces se devuelve la misma respuesta y el procesador no recibe otro débito.
- **CA-9:** Dado un débito rechazado, cuando llega un reintento sin clave, entonces responde 400 `CLAVE_IDEMPOTENCIA_REQUERIDA` y el procesador no recibe otro débito.

## 8. Plan de tests

Se corren con `npm test -- reintento-duplicado`. La cantidad de débitos se verifica con `ProcesadorSimulado.debitos`.

| Criterio | Test | Nivel |
|---|---|---|
| CA-1 a CA-4, CA-6 a CA-9 | `tests/reintento-duplicado.test.ts`, un test por criterio, con `armarServicio()` y `debito()` | Unitario |
| CA-1 | Dos `POST /pagos/:id/reintentos` en paralelo contra el servidor | Integración |
| CA-5 | `tests/servicio.test.ts` y `tests/http.test.ts` siguen en verde | Unitario e integración |

## 9. Preguntas abiertas

- **P-1:** ¿Un pago en resultado desconocido debe poder resolverse a mano o solo por conciliación (EPL-5)? Responsable: Equipo de Pagos (ficticio).
- **P-3:** ¿Debe responder 409 distinto (por ejemplo `REINTENTO_EN_CURSO`) cuando hay otro en curso, en vez de `PAGO_NO_REINTENTABLE`? Esta spec reutiliza el código actual. Responsable: Equipo de Pagos (ficticio).
