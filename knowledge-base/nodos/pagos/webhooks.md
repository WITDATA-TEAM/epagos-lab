---
id: webhooks
tipo: componente
equipo: pagos
estado: pendiente
resumen: Aviso al comercio cuando cambia el estado de un pago.
fuentes: [fuentes/rfc/2026-11-08_webhooks.md, fuentes/correos/2026-11-13_webhooks.md]
actualizado: 2026-12-23
---
- Se firma cada notificación.
- Se reintenta hasta 5 veces con espera creciente.
- El comercio debe tolerar avisos repetidos.
- Abierto: ¿Se avisa el resultado desconocido?
- Historial: antes, «Se reintentaba hasta 3 veces». Vale lo de arriba.
- Relacionado: [[api-pagos]], [[resultado-desconocido]], [[limites-api]].
- Dueño: [[equipo-pagos]].
