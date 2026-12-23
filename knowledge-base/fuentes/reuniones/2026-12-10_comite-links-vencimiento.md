> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Comité de producto — vencimiento de links de pago
Fecha: 10/12/2026

## Transcripción editada
**Producto:** Un comercio se quejó porque un cliente pagó, o intentó pagar, con un link de hace meses, con un precio viejo. El PRD-001 propone 7 días.
**Soporte:** Siete días me parece mucho. La mayoría paga el mismo día.
**Pagos:** Técnicamente da igual el número, mientras sea configurable.
**Compliance:** ¿Configurable por quién?
**Producto:** Por comercio, con un valor por defecto y un tope.
**Compliance:** El tope lo quiero revisar. Un link vivo mucho tiempo es superficie de fraude.
**Operaciones:** Propongo 72 horas por defecto, así cubrimos fin de semana largo.
**Producto:** 72 horas por defecto, máximo 7 días por comercio. ¿Todos de acuerdo?
**Compliance:** De acuerdo provisorio. Tengo que mirar montos altos, respondo por mail.
**Soporte:** ¿Y cómo lo ve el comercio?
**Pagos:** En la consulta del pago aparece la fecha de vencimiento. Y si el cliente lo abre vencido, no se cobra.
**Producto:** ¿Estado nuevo VENCIDO o se rechaza?
**Pagos:** Se define en la spec, todavía no.

## Cierre
- 72 h por defecto, tope 7 días, configurable por comercio (sujeto a Compliance).
- Se muestra el vencimiento en la consulta.
- Abierto: estado VENCIDO vs RECHAZADO.
- Ticket EPL-2.
