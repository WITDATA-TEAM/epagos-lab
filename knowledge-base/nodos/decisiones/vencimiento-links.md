---
id: vencimiento-links
tipo: decision
equipo: producto
estado: pendiente
resumen: 72 h por defecto, tope 7 días; 48 h fijas desde $500.000.
fuentes: [fuentes/prd/PRD-001_links-de-pago.md, fuentes/reuniones/2026-12-10_comite-links-vencimiento.md, fuentes/correos/2026-12-12_compliance-vencimiento.md]
actualizado: 2026-12-23
---
**Vigente (correo Compliance 12/12):**
- Montos < $500.000: 72 h por defecto, configurable por comercio hasta 7 días.
- Montos ≥ $500.000: máximo 48 h, no extensible.
- Mostrar vencimiento en la consulta **y** en la pantalla de pago del cliente (esa pantalla no es de [[equipo-pagos]]).
- Vencido = no se cobra. Abierto: estado VENCIDO vs RECHAZADO.
- Historial: PRD-001 decía 7 días; comité 10/12 decía 72 h sin excepción por monto.
- Sin implementar (EPL-2). Aplica a [[links-de-pago]].
