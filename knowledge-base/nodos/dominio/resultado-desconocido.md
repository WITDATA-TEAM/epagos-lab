---
id: resultado-desconocido
tipo: concepto
equipo: pagos
estado: vigente
resumen: Débito PENDIENTE tras timeout: pudo haberse cobrado.
fuentes: [fuentes/reuniones/2026-12-02_incidente-doble-cobro.md, fuentes/soporte/runbook-reclamos.md]
actualizado: 2026-12-23
---
- Un timeout nunca es RECHAZADO ([[idempotencia-reintentos]]).
- No se puede reintentar; el comercio recibe 504 `PROCESADOR_SIN_RESPUESTA`.
- Se resuelve por [[conciliacion]], con confirmación humana.
- Abierto P-1: ¿además resolución manual?
