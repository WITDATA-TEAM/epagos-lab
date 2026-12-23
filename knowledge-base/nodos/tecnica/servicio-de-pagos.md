---
id: servicio-de-pagos
tipo: componente
equipo: pagos
estado: implementado
resumen: Servicio node:http en capas, datos en memoria, procesador simulado.
fuentes: [fuentes/rfc/RFC-001_arquitectura-servicio.md]
actualizado: 2026-12-23
---
- Código en `../repo/src`. Capas: `http.ts` → `servicio.ts` → `procesador.ts` / `repositorio.ts`; tipos en `dominio.ts`.
- Reglas solo en `servicio.ts`; a HTTP cruza solo `ErrorDePago` (resto: 500).
- Reloj inyectado. Usa [[procesador-simulado]].
- Endpoints: [[api-pagos]].
- Pendiente antes de producción: persistencia y procesador real.
