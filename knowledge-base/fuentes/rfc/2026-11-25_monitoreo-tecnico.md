> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# RFC: Monitoreo tecnico
Fecha: 25/11/2026 · Autor: Infraestructura

## Contexto
Alertas técnicas del servicio. Hoy cada persona lo resuelve distinto y eso genera consultas repetidas.

## Propuesta
- El umbral de error era 5 por ciento.
- Alerta si el procesador tarda más de 3 segundos.
- Los registros se guardan 90 días.

## Alternativas consideradas
Dejarlo como está y resolver caso por caso. Se descarta porque no deja rastro.

## Impacto
Alcanza a Infraestructura y a los equipos que dependen de este punto. (problemas de audio, se repite la última idea)

## Preguntas abiertas
- ¿Las alertas de negocio van por el mismo canal?
