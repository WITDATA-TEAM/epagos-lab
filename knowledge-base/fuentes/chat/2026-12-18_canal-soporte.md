> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Canal #soporte-pagos — 18/12/2026
10:02 Soporte: un comercio dice que desde ayer el reintento le da 400
10:04 Pagos: ¿qué código?
10:05 Soporte: CLAVE_IDEMPOTENCIA_REQUERIDA
10:06 Pagos: es esperado, ahora hay que mandar Idempotency-Key
10:07 Soporte: no sabían
10:09 Producto: el aviso a comercios no salió todavía, mi error. Lo mando hoy
10:11 Soporte: ¿qué les digo que pongan?
10:12 Pagos: un identificador único por cada intento que quieran hacer. Si repiten el mismo, les devolvemos lo mismo
10:15 Soporte: ok. ¿Y si les dio 504 y repiten la misma clave?
10:18 Pagos: repite el 504. No cambia hasta que Operaciones concilie
10:20 Soporte: anotado
