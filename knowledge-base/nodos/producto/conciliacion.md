---
id: conciliacion
tipo: requisito
equipo: operaciones
estado: pendiente
resumen: Endpoint de solo lectura que compara el reporte del procesador.
fuentes: [fuentes/reuniones/2026-12-16_operaciones-conciliacion.md]
actualizado: 2026-12-23
---
- Entrada: reporte diario (id, monto, estado).
- Salida: faltantes, sobrantes, monto distinto, estado distinto.
- Ningún estado cambia solo: confirma una persona de [[equipo-operaciones]] y queda registro.
- Resuelve [[resultado-desconocido]]. EPL-5, después de EPL-3 y EPL-2.
