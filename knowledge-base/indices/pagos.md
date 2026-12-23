# pagos

- idempotencia-reintentos · implementado · Idempotency-Key obligatoria en reintentos; reemplaza la propuesta opcional de RFC-002.
- incidente-doble-cobro · resuelto · Dos cuotas cobradas doble por doble clic y por reintento tras timeout.
- pago · vigente · Entidad central: campos, estados y medios de pago.
- resultado-desconocido · vigente · Débito PENDIENTE tras timeout: pudo haberse cobrado.
- equipo-pagos · vigente · Dueño del servicio y de las reglas de negocio.
- limites-api · borrador · Límite de pedidos por comercio a la API.
- mandatos · borrador · Autorización del cliente para debitarle.
- persistencia · pendiente · Base de datos que reemplazará la memoria.
- procesador-real · pendiente · Elección del procesador que reemplazará al simulador.
- versionado-api · vigente · Cómo se anuncian los cambios incompatibles.
- webhooks · pendiente · Aviso al comercio cuando cambia el estado de un pago.
- api-pagos · implementado · Endpoints, encabezados y códigos de error.
- procesador-simulado · implementado · El resultado depende de los dos últimos dígitos del monto.
- servicio-de-pagos · implementado · Servicio node:http en capas, datos en memoria, procesador simulado.
