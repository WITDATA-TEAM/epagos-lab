> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# PRD-002 — Devoluciones
Estado: borrador · Dueño: Producto

## Problema
Los comercios no pueden devolver un pago desde la API y lo piden por mail a Soporte.

## Alcance v1
Devolución total de un pago APROBADO. El pago queda identificado como devuelto. No se puede devolver dos veces. Plazo: hasta 30 días desde la aprobación.

## Fuera de alcance
Devoluciones parciales. Devolución de pagos en resultado desconocido.

## Contrato tentativo
`POST /pagos/:id/devoluciones` con `Idempotency-Key` obligatoria, igual que los reintentos.

## Abierto
¿El plazo de 30 días lo valida Compliance? ¿Quién puede pedir una devolución fuera de plazo?

Ticket EPL-4.
