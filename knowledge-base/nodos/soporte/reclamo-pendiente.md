---
id: reclamo-pendiente
tipo: runbook
equipo: soporte
estado: vigente
resumen: Qué hacer si un pago figura pendiente o da 400/504 al reintentar.
fuentes: [fuentes/soporte/runbook-reclamos.md, fuentes/chat/2026-12-18_canal-soporte.md]
actualizado: 2026-12-23
---
- QR/link: normal hasta que paga el cliente.
- Débito: [[resultado-desconocido]]; no pedir reintento, escalar a [[equipo-operaciones]].
- 400 `CLAVE_IDEMPOTENCIA_REQUERIDA`: enviar una clave única por intento ([[idempotencia-reintentos]]).
