> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# RFC: Ambientes
Fecha: 12/11/2026 · Autor: Infraestructura

## Contexto
Separación entre desarrollo, prueba y producción. Hoy cada persona lo resuelve distinto y eso genera consultas repetidas.

## Propuesta
- Producción no comparte credenciales.
- Prueba usa solo datos ficticios.
- El acceso a producción es nominal.

## Alternativas consideradas
Dejarlo como está y resolver caso por caso. Se descarta porque no deja rastro.

## Impacto
Alcanza a Infraestructura y a los equipos que dependen de este punto. Me sirve un ejemplo concreto antes de opinar.

## Preguntas abiertas
- ¿Se necesita un ambiente para comercios integradores?
