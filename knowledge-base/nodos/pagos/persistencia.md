---
id: persistencia
tipo: decision
equipo: pagos
estado: pendiente
resumen: Base de datos que reemplazará la memoria.
fuentes: [fuentes/rfc/2026-10-10_persistencia.md, fuentes/correos/2026-10-15_persistencia.md]
actualizado: 2026-12-23
---
- Se propone una base relacional gestionada.
- La clave de idempotencia se guardará con vencimiento de 24 horas.
- Antes de producción es obligatorio.
- Abierto: ¿Cómo se migran los pagos en curso?
- Relacionado: [[servicio-de-pagos]], [[copias-respaldo]].
- Dueño: [[equipo-pagos]].
