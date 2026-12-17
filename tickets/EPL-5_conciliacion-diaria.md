# EPL-5 · Conciliar los pagos con el reporte del procesador

**Tipo:** funcionalidad · **Dificultad:** alta · **Se usa en:** Taller de la Jornada 3 (versión desafío)

> Caso de práctica. Datos ficticios.

Administración compara a mano el reporte diario del procesador contra nuestros pagos. Queremos un endpoint que reciba ese reporte y devuelva las diferencias.

El reporte trae, por cada operación, el id del pago, el monto y el estado. A veces faltan pagos, a veces sobran y a veces no coincide el monto.
