# EPL-3 · Un reintento de débito puede cobrar dos veces

**Tipo:** bug · **Dificultad:** media-alta · **Se usa en:** demos de la Jornada 2

> Caso de práctica. Datos ficticios.

Un cliente reclamó porque le debitaron dos veces la misma cuota. En los logs se ven dos `POST /pagos/:id/reintentos` del mismo pago con menos de un segundo de diferencia. En otro caso, el procesador no respondió, el comercio reintentó y también se cobró dos veces.

Hay que evitar el doble cobro en los reintentos.
