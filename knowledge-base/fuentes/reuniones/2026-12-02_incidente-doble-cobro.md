> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Revisión de incidente — cuotas debitadas dos veces
Fecha: 2/12/2026 · Formato sin culpas

## Transcripción editada
**Soporte:** El reclamo entró el lunes. Cliente del comercio dice que le debitaron dos veces la cuota. En los logs hay dos pedidos de reintento del mismo pago con menos de un segundo de diferencia.
**Pagos:** Reconstruí. El comercio tiene un botón "reintentar" y la persona hizo doble clic. Nosotros revisábamos que estuviera rechazado, pero no marcábamos nada antes de llamar al procesador, así que los dos pasaban el control.
**Soporte:** Hay un segundo caso, distinto. El procesador no contestó, devolvimos error, el comercio reintentó y se cobró dos veces.
**Pagos:** Ahí el problema es que ante un timeout volvíamos a dejarlo rechazado. Y el procesador en realidad sí había cobrado.
**Compliance:** ¿Cuántos clientes afectados?
**Operaciones:** Dos confirmados. Estoy revisando el resto con el reporte diario, a mano.
**Compliance:** Hay que devolver y dejar registro. Un doble cobro es reclamo de usuario y tiene plazo de respuesta.
**Producto:** ¿Qué hacemos con el diseño?
**Pagos:** Dos cosas. Uno, marcar el pago como pendiente antes de llamar al procesador. Dos, que un timeout signifique "no sé", nunca "rechazado".
**Seguridad:** Y una clave de idempotencia en el reintento.
**Pagos:** Está el RFC-002. Ahí la puse opcional para no romper a los comercios.
**Seguridad:** Opcional no sirve: el que hace doble clic es justo el que no la va a mandar.
**Producto:** Es un cambio incompatible.
**Compliance:** Prefiero romper un contrato antes que cobrar dos veces.
**Producto:** De acuerdo, obligatoria. Avisamos a los comercios.
**Operaciones:** ¿Y los pagos que quedan en "no sé"? Alguien los tiene que resolver.
**Pagos:** Conciliación. Es otro ticket. No lo metemos en este arreglo.

## Cierre
- Idempotency-Key obligatoria en el reintento (cambia lo propuesto en RFC-002).
- PENDIENTE antes de llamar al procesador.
- Timeout = resultado desconocido, no reintentable.
- Los pagos en resultado desconocido se resuelven por conciliación (abierto: si además hay resolución manual).
- Ticket EPL-3.
