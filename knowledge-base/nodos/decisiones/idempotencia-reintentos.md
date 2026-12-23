---
id: idempotencia-reintentos
tipo: decision
equipo: pagos
estado: implementado
resumen: Idempotency-Key obligatoria en reintentos; reemplaza la propuesta opcional de RFC-002.
fuentes: [fuentes/rfc/RFC-002_idempotencia-reintentos.md, fuentes/reuniones/2026-12-02_incidente-doble-cobro.md, fuentes/chat/2026-12-18_canal-soporte.md]
actualizado: 2026-12-23
---
**Decisión (2/12):** clave obligatoria (cambio incompatible). Ticket EPL-3.
- Clave por pago; se revisa antes que el estado; repetirla devuelve lo mismo (también el 504).
- PENDIENTE antes de llamar al procesador; timeout → [[resultado-desconocido]].
- Reemplaza: RFC-002 proponía clave opcional.
- Código en `../repo/src/servicio.ts`; la spec `../repo/specs/EPL-3/spec.md` sigue en Borrador.
- Abierto P-3: código propio para reintento en curso. Sin definir: retención de claves.
- Origen: [[incidente-doble-cobro]]. Afecta [[api-pagos]].
