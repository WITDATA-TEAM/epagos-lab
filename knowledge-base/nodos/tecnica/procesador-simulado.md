---
id: procesador-simulado
tipo: componente
equipo: pagos
estado: implementado
resumen: El resultado depende de los dos últimos dígitos del monto.
fuentes: [fuentes/rfc/RFC-001_arquitectura-servicio.md]
actualizado: 2026-12-23
---
- 97: rechaza el primero, aprueba después.
- 98: rechaza el primero; después cobra y da timeout.
- 99: rechaza siempre. Otro: aprueba.
- `procesador.debitos` sirve para detectar cobros duplicados en tests.
