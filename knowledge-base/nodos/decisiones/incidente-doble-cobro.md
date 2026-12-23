---
id: incidente-doble-cobro
tipo: incidente
equipo: pagos
estado: resuelto
resumen: Dos cuotas cobradas doble por doble clic y por reintento tras timeout.
fuentes: [fuentes/reuniones/2026-12-02_incidente-doble-cobro.md]
actualizado: 2026-12-23
---
- 2 clientes confirmados; corresponde devolver y registrar (reclamo con plazo).
- Causa 1: no se marcaba el pago antes de llamar al procesador.
- Causa 2: timeout se trataba como RECHAZADO.
- Arreglo: [[idempotencia-reintentos]]. Avisar a [[equipo-compliance]].
