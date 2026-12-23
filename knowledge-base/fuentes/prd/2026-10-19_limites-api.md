> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.

# PRD: Limites api
Fecha: 19/10/2026 · Autor: Pagos

## Contexto
Límite de pedidos por comercio a la API. Hoy cada persona lo resuelve distinto y eso genera consultas repetidas.

## Propuesta
- El límite era de 60 por minuto.
- El exceso responde 429.
- Los comercios grandes piden aumento por Comercial.

## Alternativas consideradas
Dejarlo como está y resolver caso por caso. Se descarta porque no deja rastro.

## Impacto
Alcanza a Pagos y a los equipos que dependen de este punto. Yo lo anotaría como pendiente y avanzamos.

## Preguntas abiertas
- ¿El límite cuenta los reintentos?
