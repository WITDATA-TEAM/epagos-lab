---
id: pol-datos
tipo: politica
equipo: compliance
estado: vigente
resumen: Datos prohibidos, referencia, retención y secretos (POL-01).
fuentes: [fuentes/compliance/POL-01_datos-y-tarjetas.md, fuentes/reuniones/2026-11-18_compliance-datos.md]
actualizado: 2026-12-23
---
- Prohibido: tarjeta completa, CVV, CBU/CVU completos (si hace falta: tokenización certificada).
- `referencia`: sin DNI, mail, teléfono ni nombre; no se loguea completa.
- Retención: operaciones 10 años; logs 90 días.
- Secretos fuera del repo. Solo datos ficticios en desarrollo.
- Posible doble cobro o exposición: informar a [[equipo-compliance]] el mismo día.
- Pendiente: documentar al comercio la regla de `referencia`.
