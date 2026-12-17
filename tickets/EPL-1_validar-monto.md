# EPL-1 · Se pueden crear pagos con montos inválidos

**Tipo:** bug · **Dificultad:** inicial · **Se usa en:** Jornada 1, Lab 3

> Caso de práctica. Datos ficticios.

Soporte encontró pagos creados con monto cero y otros con decimales en `montoCentavos` (por ejemplo, `1500.5`). Los dos casos deberían rechazarse.

**Esperado:** `POST /pagos` responde 400 con código `MONTO_INVALIDO` si el monto es cero, negativo o no es un entero.
