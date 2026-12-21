# Spec: los links de pago vencen a las 24 horas

| Campo | Valor |
|---|---|
| Ticket | EPL-2 |
| Estado | Aprobada |
| Responsable | Equipo de práctica (caso ficticio) |

## 1. Objetivo

Un link de pago deja de poder usarse 24 horas después de creado. Quien consulta el pago ve cuándo vence y, una vez vencido, el estado `VENCIDO`.

## 2. Alcance

- Los pagos con medio `link` informan `venceEn` al crearse.
- La consulta devuelve `VENCIDO` si el link sigue `PENDIENTE` y ya pasó `venceEn`.
- La vigencia es un valor global: un parámetro de `ServicioDePagos` con 24 horas por defecto.

## 3. Fuera de alcance

- Avisar al comercio o al cliente cuando un link vence.
- Renovar un link vencido.
- Vigencia distinta por comercio o por pago.
- Bloquear el pago de un link vencido: `epagos-lab` no tiene un endpoint para pagar links.
- Vencimiento de QR y débito automático.
- Leer la vigencia de una variable de entorno: queda para otro ticket.

## 4. Contratos y API

`POST /pagos` con `medio: "link"` responde 201 y suma `venceEn`:

```json
{ "estado": "PENDIENTE", "creadoEn": "2030-01-15T12:00:00.000Z", "venceEn": "2030-01-16T12:00:00.000Z" }
```

`GET /pagos/:id` de un link pendiente después de `venceEn` responde 200 con `"estado": "VENCIDO"`. Los pagos por QR y débito no tienen `venceEn`.

## 5. Reglas de negocio

- **RN-1:** `venceEn` = `creadoEn` + vigencia, contada como tiempo transcurrido. Vigencia por defecto: 24 horas.
- **RN-2:** Un link está vencido si su estado guardado es `PENDIENTE` y la hora actual es mayor o igual a `venceEn`.
- **RN-3:** Solo vencen los links en `PENDIENTE`. Un link `APROBADO` o `RECHAZADO` no cambia.
- **RN-4:** Las fechas se guardan en UTC, en ISO 8601.
- **RN-5:** La hora actual sale del reloj que recibe el servicio, nunca de `new Date()` directo.
- **RN-6:** `VENCIDO` se calcula al consultar. No se guarda en el repositorio.
- **RN-7:** `venceEn` aparece solo en los links, en la respuesta del alta y de la consulta. En QR y débito el campo no existe.

## 6. Casos borde

| Caso | Comportamiento esperado |
|---|---|
| Consulta 1 ms antes de `venceEn` | `PENDIENTE` |
| Consulta en el instante exacto de `venceEn` | `VENCIDO` |
| Link ya aprobado, consultado después de `venceEn` | Sigue `APROBADO` |
| Pago por QR, 48 horas después | `PENDIENTE`, sin `venceEn` |
| Pago inexistente | 404 `PAGO_NO_ENCONTRADO`, como hoy |

## 7. Criterios de aceptación

- **CA-1:** Dado un link creado el 15/01/2030 a las 12:00 UTC, cuando se crea, entonces `venceEn` es `2030-01-16T12:00:00.000Z`.
- **CA-2:** Dado ese link, cuando se consulta 1 ms antes del vencimiento, entonces el estado es `PENDIENTE`.
- **CA-3:** Dado ese link, cuando se consulta en el instante exacto del vencimiento, entonces el estado es `VENCIDO`.
- **CA-4:** Dado un link en estado `APROBADO`, cuando se consulta después del vencimiento, entonces sigue en `APROBADO`.
- **CA-5:** Dado un pago por QR, cuando se consulta 48 horas después, entonces está en `PENDIENTE` y no tiene `venceEn`.

## 8. Plan de tests

Todos en `tests/vencimiento.test.ts`, con `armarServicio()` y el `reloj` de `tests/ayudas.ts`. Se corren con `npm test -- vencimiento`.

| Criterio | Test | Nivel |
|---|---|---|
| CA-1 | informa el vencimiento 24 horas después de crear el link | Unitario |
| CA-2 | sigue pendiente un milisegundo antes de vencer | Unitario |
| CA-3 | figura vencido en el instante exacto del vencimiento | Unitario |
| CA-4 | no vence un link que ya se pagó | Unitario |
| CA-5 | no pone vencimiento a un pago por QR | Unitario |

## 9. Preguntas abiertas

Ninguna.
