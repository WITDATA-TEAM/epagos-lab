> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Runbook de Soporte — reclamos frecuentes
## "Me cobraron dos veces"
1. Pedir id del pago al comercio (nunca datos de tarjeta).
2. Consultar `GET /pagos/:id` y mirar `intentos` y `estado`.
3. Avisar a Compliance el mismo día (POL-01, punto 7).
4. Pasar a Operaciones para verificar contra el reporte del procesador.
## "El pago figura pendiente"
- QR o link: es normal hasta que el cliente paga.
- Débito automático: resultado desconocido. No pedir al comercio que reintente. Escalar a Operaciones.
## "Mi link no anda"
- Todavía no hay vencimiento implementado; verificar que el link sea el del pago correcto.
## Tiempos
Primera respuesta al comercio: 4 horas hábiles.
