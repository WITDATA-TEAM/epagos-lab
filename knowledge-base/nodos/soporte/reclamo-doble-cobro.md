---
id: reclamo-doble-cobro
tipo: runbook
equipo: soporte
estado: vigente
resumen: Qué hacer ante "me cobraron dos veces".
fuentes: [fuentes/soporte/runbook-reclamos.md, fuentes/compliance/POL-01_datos-y-tarjetas.md]
actualizado: 2026-12-23
---
1. Pedir id del pago (nunca datos de tarjeta).
2. `GET /pagos/:id`: mirar `intentos` y `estado`.
3. Avisar a [[equipo-compliance]] el mismo día ([[pol-datos]]).
4. Pasar a [[equipo-operaciones]] para verificar con el reporte.
