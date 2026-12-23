> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# RFC: Persistencia
Fecha: 10/10/2026 · Autor: Pagos

## Contexto
Base de datos que reemplazará la memoria. Hoy cada persona lo resuelve distinto y eso genera consultas repetidas.

## Propuesta
- Se propone una base relacional gestionada.
- La clave de idempotencia se guardará con vencimiento de 24 horas.
- Antes de producción es obligatorio.

## Alternativas consideradas
Dejarlo como está y resolver caso por caso. Se descarta porque no deja rastro.

## Impacto
Alcanza a Pagos y a los equipos que dependen de este punto. Antes de seguir, ¿quién toma nota?

## Preguntas abiertas
- ¿Cómo se migran los pagos en curso?
