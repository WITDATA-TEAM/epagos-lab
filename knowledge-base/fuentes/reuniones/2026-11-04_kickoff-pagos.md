> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Reunión de arranque — equipo de Pagos
Fecha: 4/11/2026 · Participan: Producto, Pagos, Operaciones, Soporte

## Transcripción editada
**Producto:** Buenas, gracias por venir. La idea de hoy es ordenar qué estamos construyendo, porque cada área tiene una foto distinta. Arranco: somos un procesador de pagos, los comercios nos piden cobrar por tres vías, QR, link de pago y débito automático.
**Pagos:** Sí, y técnicamente no son iguales. El QR y el link quedan esperando a que el cliente pague. El débito lo mandamos nosotros al procesador en el momento en que se crea.
**Soporte:** Perdón, pregunto lo básico: cuando un comercio me llama y dice "el pago está pendiente", ¿eso es malo?
**Pagos:** Depende. En QR y link es lo normal hasta que el cliente paga. En débito automático, pendiente significa que no sabemos todavía el resultado, y eso sí hay que mirarlo.
**Producto:** Entonces los estados son pendiente, aprobado y rechazado. ¿Alguno más?
**Pagos:** Hoy no. Si hacemos devoluciones vamos a necesitar uno nuevo, pero no lo discutamos hoy.
**Operaciones:** Mientras tengamos claro que la plata va en centavos. El mes pasado en otra empresa donde estuve se perdían centavos por redondeo.
**Pagos:** Siempre enteros en centavos. Moneda solo pesos por ahora. Nadie me meta decimales.
**Producto:** ¿Dólares?
**Pagos:** No en esta etapa. Si aparece, es un proyecto aparte.
(charla sobre horarios de guardia, se omite)
**Operaciones:** Otra cosa: hoy concilio a mano. Me bajo el reporte diario del procesador y lo comparo en una planilla. Tardo como una hora y media y me equivoco.
**Producto:** Lo anotamos. No entra en el primer mes.
**Soporte:** ¿Y quién es dueño de cada cosa? Porque si no, me rebotan.
**Producto:** Pagos es dueño del servicio y de las reglas. Compliance aprueba cualquier cosa que toque datos personales, montos límite o plazos frente al cliente. Operaciones es dueño de la conciliación. Soporte atiende reclamos y escala.
**Pagos:** Y Seguridad revisa lo que toque credenciales o infraestructura.

## Cierre
- Medios de pago: qr, link, debito_automatico.
- Estados: PENDIENTE, APROBADO, RECHAZADO.
- Montos en centavos enteros, moneda ARS.
- Responsables por área como se dijo arriba.
