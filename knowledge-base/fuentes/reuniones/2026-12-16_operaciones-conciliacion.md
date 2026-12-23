> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Operaciones + Pagos — conciliación
Fecha: 16/12/2026

## Transcripción editada
**Operaciones:** Cuento el dolor. Todos los días bajo el reporte del procesador: id de pago, monto y estado. Comparo contra lo nuestro. Encuentro tres tipos de diferencia: pagos que están en el reporte y no tenemos, pagos que tenemos y no están, y montos que no coinciden.
**Pagos:** Podemos hacer un endpoint que reciba el reporte y devuelva las diferencias.
**Operaciones:** Falta un cuarto tipo: coincide el monto pero no el estado. Es el caso de los que quedaron en "no sé" después del incidente.
**Pagos:** Cierto. Si el reporte dice aprobado y nosotros pendiente, ¿lo actualizamos solo?
**Compliance:** No. Automático no. Que lo liste, y una persona de Operaciones lo confirma. Quiero rastro de quién cambió un estado.
**Pagos:** Entonces la primera versión es solo lectura.
**Operaciones:** Me sirve. Aunque sea eso me saca una hora por día.
**Producto:** Prioridad: después de EPL-3 y EPL-2.
(charla sobre formato CSV vs JSON; se define en la spec)

## Cierre
- Conciliación v1: endpoint de solo lectura que devuelve faltantes, sobrantes, monto distinto y estado distinto.
- Ningún estado cambia automáticamente; confirma una persona y queda registro.
- Ticket EPL-5.
