---
id: devoluciones
tipo: requisito
equipo: producto
estado: pendiente
resumen: Devolución total de pagos aprobados, una sola vez, hasta 30 días.
fuentes: [fuentes/prd/PRD-002_devoluciones.md]
actualizado: 2026-12-23
---
- Solo APROBADO, total, una vez; nunca sobre [[resultado-desconocido]].
- Contrato tentativo: `POST /pagos/:id/devoluciones` con `Idempotency-Key` ([[idempotencia-reintentos]]).
- Plazo 30 días **sin validar** por [[equipo-compliance]].
- Sin implementar (EPL-4).
