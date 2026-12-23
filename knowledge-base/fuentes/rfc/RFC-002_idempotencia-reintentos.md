> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# RFC-002 — Idempotencia en reintentos de débito
Estado: propuesto (ver decisión posterior) · Autor: equipo de Pagos

## Problema
Dos pedidos de reintento casi simultáneos, o un reintento después de un timeout, pueden generar dos débitos.

## Propuesta
Aceptar un encabezado `Idempotency-Key` **opcional**. Si llega repetido para el mismo pago, devolver el resultado guardado. Opcional para no romper integraciones existentes.

## Alternativas
- A: clave obligatoria. Más segura, incompatible.
- B: solo bloqueo por estado. No cubre reintentos secuenciales con la misma intención.

## Detalles
La clave vale por pago. Se revisa antes que el estado. Se guarda la promesa del resultado para que dos pedidos en vuelo con la misma clave reciban lo mismo. Las claves viven en memoria.

## Preguntas abiertas
- ¿Cuánto tiempo se conservan las claves?
- ¿Código distinto para "hay un reintento en curso"?
