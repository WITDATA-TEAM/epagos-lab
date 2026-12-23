---
id: pago
tipo: concepto
equipo: pagos
estado: vigente
resumen: Entidad central: campos, estados y medios de pago.
fuentes: [fuentes/reuniones/2026-11-04_kickoff-pagos.md, fuentes/rfc/RFC-001_arquitectura-servicio.md]
actualizado: 2026-12-23
---
- Campos: id, comercioId, referencia, medio, montoCentavos, moneda, estado, intentos, creadoEn.
- Medios: `qr`, `link` ([[links-de-pago]]), `debito_automatico`.
- Estados: PENDIENTE, APROBADO, RECHAZADO. Devolución requerirá uno nuevo ([[devoluciones]]).
- Montos: centavos enteros, solo ARS. `intentos` = débitos enviados al procesador.
- QR/link quedan PENDIENTE hasta que paga el cliente; el débito se envía al crear.
