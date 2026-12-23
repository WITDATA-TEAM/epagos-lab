# Base de conocimiento ePagos — demo local

Todo el contenido es **ficticio**.

```bash
python3 tools/kb.py construir   # valida, genera INDEX.md y grafo.html
python3 tools/kb.py medir       # compara tokens estimados
python3 tools/kb.py buscar "vencimiento link"
python3 tools/kb.py contexto vencimiento-links
python3 tools/generar.py        # regenera los documentos de plantilla desde tools/temas.txt
open index.html                 # tablero de entrada; desde ahí, el grafo (sin internet)
```

| Carpeta | Qué tiene |
|---|---|
| `fuentes/` | Originales: reuniones, RFC, PRD, políticas, correos, chat, runbook |
| `nodos/` | Un hecho por nodo, enlazados con `[[id]]`. Se puede abrir como bóveda de Obsidian |
| `CLAUDE.md` | Cómo Claude consulta gastando poco |
| `.claude/skills/ingerir-fuente/` | Cómo Claude incorpora una fuente nueva |
| `tools/` | Construcción, búsqueda, medición y preguntas de la demo (`preguntas.json`) |

## Límites de esta versión

- Los tokens son una estimación (caracteres / 4).
- 200 documentos: 71 nodos y 129 fuentes. Con la base se estima un 96% menos que leer todo, pero un 32% más que leer justo las fuentes correctas.
- La mayoría de los documentos salen de plantillas (`tools/generar.py`), no de una destilación real de Claude.
- El tablero no tiene inicio de sesión.
- Los recorridos y respuestas de la demo están escritos a mano; no llaman a Claude.
- Los nodos se destilaron una vez. Esa destilación también cuesta tokens y no está medida.
