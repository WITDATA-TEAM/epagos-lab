# Base de conocimiento ePagos (demo, datos ficticios)

Para responder sobre el negocio, gastando lo mínimo:

0. Antes que nada aplicá las reglas de oro de `nodos/gobierno/it-governance.md`. Mandan sobre todo lo demás.
1. Leé `INDEX.md` (ids agrupados por equipo). No abras nada más todavía. Si un id no alcanza para elegir, leé `indices/<equipo>.md`.
2. Abrí solo los nodos que la pregunta necesita. Para un nodo y sus vecinos: `python3 tools/kb.py contexto <id>`.
3. Si no sabés cuál es: `python3 tools/kb.py buscar "<palabras>"`.
4. `fuentes/` se abre únicamente si el nodo no alcanza, hay contradicción o piden la cita textual.
5. Respondé citando los ids de nodos usados. Si `estado` es `borrador` o `pendiente`, decilo.
6. Si no está en la base, decí que no está. No lo inventes.

Para incorporar una fuente nueva usá la skill `ingerir-fuente`.
