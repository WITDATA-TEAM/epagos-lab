> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# Compliance + Pagos + Seguridad — datos que guardamos
Fecha: 18/11/2026

## Transcripción editada
**Compliance:** Pedí esta reunión porque vi un ejemplo de request en un chat interno con un número que parecía de tarjeta.
**Pagos:** Era inventado.
**Compliance:** Igual. La regla tiene que ser que el servicio no recibe ni guarda número de tarjeta, código de seguridad ni CBU o CVU completos. Si algún día hace falta, lo tokeniza un tercero certificado y nosotros guardamos el token.
**Seguridad:** Apoyo. Y que tampoco aparezcan en logs. Los logs son el lugar donde siempre se filtra.
**Pagos:** Hoy guardamos comercioId, referencia, medio, monto, estado, intentos y fecha. Nada de eso identifica a una persona.
**Compliance:** La referencia sí puede. Si un comercio pone el DNI o el mail del cliente como referencia, ya estamos guardando un dato personal.
**Pagos:** No lo había pensado.
**Compliance:** Entonces hay que documentarle al comercio que la referencia es un identificador interno suyo, sin datos personales, y no imprimirla completa en logs.
**Producto:** ¿Eso es bloqueante para salir?
**Compliance:** La documentación al comercio sí. La validación automática puede venir después.
(discusión larga sobre si validar formato de mail en la referencia; no se decide)
**Seguridad:** Retención: ¿cuánto tiempo guardamos los pagos?
**Compliance:** Diez años para los registros de operaciones. Los logs técnicos, noventa días. Lo dejo escrito en la política.
**Seguridad:** Y claves y secretos fuera del repositorio, siempre.

## Cierre
- Prohibido recibir o guardar PAN, CVV, CBU/CVU completos.
- `referencia` no debe contener datos personales y no se loguea completa.
- Retención: operaciones 10 años, logs técnicos 90 días.
- Compliance publica la política POL-01.
