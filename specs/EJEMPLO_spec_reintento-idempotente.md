# Spec: reintento idempotente de débito automático

> Caso de práctica sobre `epagos-lab`. Todos los datos son ficticios.

| Campo | Valor |
|---|---|
| Ticket | EPL-3 |
| Estado | Aprobada |
| Responsable | Equipo de Pagos (ficticio) |

## 1. Objetivo

Evitar que el reintento de un débito automático cobre dos veces la misma cuota. Hoy pasa en dos situaciones: cuando llegan dos pedidos casi simultáneos y cuando el procesador cobra pero no responde. Se considera resuelto cuando ninguna de las dos genera un débito de más.

## 2. Alcance

- `POST /pagos/:id/reintentos` exige una clave de idempotencia.
- Un solo reintento en curso por pago.
- Tratamiento del timeout del procesador como resultado desconocido, en la creación y en el reintento.
- Límite de reintentos por pago.

## 3. Fuera de alcance

- Idempotencia en `POST /pagos`.
- Conciliación de los pagos que quedan pendientes por timeout.
- Reintentos automáticos programados.
- Persistencia de las claves: se guardan en memoria, igual que los pagos.

## 4. Contratos y API

`POST /pagos/:id/reintentos`

| Encabezado | Obligatorio | Descripción |
|---|---|---|
| `Idempotency-Key` | Sí | Identifica el reintento. La genera quien llama |

| Situación | Respuesta |
|---|---|
| Débito aprobado o rechazado | 200 con el pago actualizado |
| Timeout del procesador | 200 con el pago en estado `PENDIENTE` |
| Falta la clave | 400 `CLAVE_IDEMPOTENCIA_REQUERIDA` |
| El pago no existe | 404 `PAGO_NO_ENCONTRADO` |
| El pago no está rechazado o hay otro reintento en curso | 409 `PAGO_NO_REINTENTABLE` |
| Se alcanzó el límite | 409 `LIMITE_DE_REINTENTOS` |

Ejemplo de error:

```json
{ "codigo": "PAGO_NO_REINTENTABLE", "mensaje": "Solo se reintentan débitos automáticos rechazados" }
```

**Cambio incompatible:** hoy la clave no se pide. Quienes consumen el endpoint tienen que empezar a enviarla.

## 5. Reglas de negocio

- **RN-1:** La misma clave sobre el mismo pago devuelve siempre el mismo resultado y no genera otro débito.
- **RN-2:** La clave vale por pago. La misma clave en dos pagos distintos son dos reintentos distintos.
- **RN-3:** Solo se reintentan débitos automáticos en estado `RECHAZADO`.
- **RN-4:** El pago pasa a `PENDIENTE` antes de llamar al procesador. Mientras está así no admite otro reintento.
- **RN-5:** Un timeout no es un rechazo: el pago queda `PENDIENTE` y no se puede reintentar.
- **RN-6:** Máximo 3 reintentos por pago, sin contar el débito original.

## 6. Casos borde

| Caso | Comportamiento esperado |
|---|---|
| Dos pedidos simultáneos con la misma clave | Un solo débito. Los dos reciben el mismo resultado |
| Dos pedidos simultáneos con claves distintas | Un solo débito. El segundo recibe 409 |
| La clave se repite después de terminado el reintento | Devuelve el resultado guardado |
| La clave se repite después de un timeout | Devuelve el pago `PENDIENTE`, sin otro débito |
| Cuarto reintento | 409 `LIMITE_DE_REINTENTOS` |

## 7. Criterios de aceptación

- **CA-1:** Dado un débito rechazado, cuando llegan dos reintentos simultáneos con la misma clave, entonces el procesador recibe un solo débito nuevo y las dos respuestas son iguales.
- **CA-2:** Dado un reintento terminado, cuando se repite la misma clave, entonces se devuelve el mismo resultado y el procesador no recibe otro débito.
- **CA-3:** Dado un reintento en curso, cuando llega otro con una clave distinta, entonces responde 409 `PAGO_NO_REINTENTABLE` y el procesador no recibe otro débito.
- **CA-4:** Dado un reintento que terminó en timeout, cuando llega otro con una clave distinta, entonces el pago sigue `PENDIENTE`, responde 409 y el procesador no recibe otro débito.
- **CA-5:** Dado un débito rechazado, cuando llega un reintento sin clave, entonces responde 400 `CLAVE_IDEMPOTENCIA_REQUERIDA` y el procesador no recibe otro débito.
- **CA-6:** Dado un pago con 3 reintentos rechazados, cuando llega un cuarto con una clave nueva, entonces responde 409 `LIMITE_DE_REINTENTOS` y el procesador no recibe otro débito.

## 8. Plan de tests

Se corren con `npm test -- reintento-idempotente`. La cantidad de débitos se verifica con `ProcesadorSimulado.debitos`.

| Criterio | Test | Nivel |
|---|---|---|
| CA-1 a CA-6 | `tests/reintento-idempotente.test.ts`, un test por criterio | Unitario |
| Regresión | `tests/servicio.test.ts` y `tests/http.test.ts` siguen en verde | Unitario e integración |

## 9. Preguntas abiertas

Ninguna.
