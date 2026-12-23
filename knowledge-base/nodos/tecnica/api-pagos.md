---
id: api-pagos
tipo: componente
equipo: pagos
estado: implementado
resumen: Endpoints, encabezados y códigos de error.
fuentes: [fuentes/rfc/RFC-001_arquitectura-servicio.md, fuentes/reuniones/2026-12-02_incidente-doble-cobro.md]
actualizado: 2026-12-23
---
| Ruta | Notas |
|---|---|
| `POST /pagos` | 201. 400 `MONTO_INVALIDO`, `MEDIO_INVALIDO`, `DATOS_INVALIDOS` |
| `GET /pagos/:id` | 404 `PAGO_NO_ENCONTRADO` |
| `POST /pagos/:id/reintentos` | requiere `Idempotency-Key` (400), 409 `PAGO_NO_REINTENTABLE`, 504 |

Detalle del reintento: [[idempotencia-reintentos]]. `referencia` sin datos personales ([[pol-datos]]).
