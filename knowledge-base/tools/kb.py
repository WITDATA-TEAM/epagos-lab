#!/usr/bin/env python3
"""Base de conocimiento local: construir | buscar | contexto | medir. Sin dependencias."""
import json, pathlib, re, sys, unicodedata

RAIZ = pathlib.Path(__file__).resolve().parent.parent
ENLACE = re.compile(r"\[\[([a-z0-9-]+)\]\]")
CAMPOS = ("id", "tipo", "equipo", "estado", "resumen", "fuentes", "actualizado")
ESTADOS = ("vigente", "implementado", "pendiente", "borrador", "resuelto")
MAX_CUERPO = 1200


def tokens(texto):
    return round(len(texto) / 4)  # estimación; no es el tokenizador real


def leer(ruta):
    return ruta.read_text(encoding="utf-8")


def nodos():
    salida = {}
    for ruta in sorted((RAIZ / "nodos").rglob("*.md")):
        texto = leer(ruta)
        _, cabecera, cuerpo = texto.split("---\n", 2)
        meta = dict(l.split(": ", 1) for l in cabecera.strip().splitlines())
        meta["fuentes"] = [f.strip() for f in meta.get("fuentes", "[]").strip("[]").split(",") if f.strip()]
        meta.update(cuerpo=cuerpo.strip(), texto=texto, ruta=str(ruta.relative_to(RAIZ)),
                    enlaces=sorted(set(ENLACE.findall(cuerpo))))
        if meta["id"] in salida:
            sys.exit(f"id duplicado: {meta['id']}")
        salida[meta["id"]] = meta
    return salida


def fuentes():
    return {str(r.relative_to(RAIZ)): leer(r) for r in sorted((RAIZ / "fuentes").rglob("*.md"))}


def validar(ns, fs):
    errores = []
    for i, n in ns.items():
        errores += [f"{i}: falta '{c}'" for c in CAMPOS if not n.get(c)]
        errores += [f"{i}: enlace roto [[{e}]]" for e in n["enlaces"] if e not in ns]
        errores += [f"{i}: fuente inexistente {f}" for f in n["fuentes"] if f not in fs]
        if n.get("estado") not in ESTADOS:
            errores.append(f"{i}: estado inválido {n.get('estado')}")
        if len(n["cuerpo"]) > MAX_CUERPO:
            errores.append(f"{i}: cuerpo de {len(n['cuerpo'])} caracteres (máximo {MAX_CUERPO})")
    citadas = {f for n in ns.values() for f in n["fuentes"]}
    errores += [f"fuente sin destilar: {f}" for f in fs if f not in citadas]
    return errores


def equipos(ns):
    return sorted({n["equipo"] for n in ns.values()})


def indice(ns):
    lineas = ["# Índice", "", "Ids por equipo. Abrí `nodos` con `python3 tools/kb.py contexto <id>`; el resumen de cada uno está en `indices/<equipo>.md`.", ""]
    lineas += [f"- **{e}**: " + ", ".join(i for i, n in ns.items() if n["equipo"] == e) for e in equipos(ns)]
    return "\n".join(lineas) + "\n"


def indice_equipo(ns, equipo):
    return f"# {equipo}\n\n" + "".join(f"- {i} · {n['estado']} · {n['resumen']}\n" for i, n in ns.items() if n["equipo"] == equipo)


def mediciones(ns, fs):
    base = tokens(leer(RAIZ / "CLAUDE.md")) + tokens(indice(ns)) + tokens(ns["it-governance"]["texto"])
    todo = sum(tokens(t) for t in fs.values())
    filas = []
    for p in json.loads(leer(RAIZ / "tools/preguntas.json")):
        relevantes = sorted({f for i in p["nodos"] for f in ns[i]["fuentes"]})
        filas.append({**p, "kb": base + sum(tokens(ns[i]["texto"]) for i in p["nodos"]),
                      "relevantes": sum(tokens(fs[f]) for f in relevantes), "todo": todo,
                      "fuentes": relevantes})
    return {"base": base, "todo": todo, "nodos": sum(tokens(n["texto"]) for n in ns.values()), "filas": filas}


def construir():
    ns, fs = nodos(), fuentes()
    errores = validar(ns, fs)
    if errores:
        sys.exit("\n".join(errores))
    (RAIZ / "INDEX.md").write_text(indice(ns), encoding="utf-8")
    (RAIZ / "indices").mkdir(exist_ok=True)
    for e in equipos(ns):
        (RAIZ / "indices" / f"{e}.md").write_text(indice_equipo(ns, e), encoding="utf-8")
    datos = {"nodos": [{k: v for k, v in n.items() if k != "texto"} | {"tokens": tokens(n["texto"])} for n in ns.values()],
             "fuentes": [{"ruta": r, "texto": t, "tokens": tokens(t)} for r, t in fs.items()],
             "medidas": mediciones(ns, fs)}
    carga = json.dumps(datos, ensure_ascii=False).replace("<", "\\u003c")
    for plantilla, salida in (("plantilla.html", "grafo.html"), ("tablero.html", "index.html")):
        (RAIZ / salida).write_text(leer(RAIZ / "tools" / plantilla).replace("/*DATOS*/null", carga), encoding="utf-8")
    print(f"ok: {len(ns)} nodos, {len(fs)} fuentes, {sum(len(n['enlaces']) for n in ns.values())} enlaces")


def plano(t):
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")


def buscar(consulta):
    palabras = [p for p in plano(consulta).split() if len(p) > 2]
    puntos = []
    for i, n in nodos().items():
        fuerte, debil = plano(i + " " + n["resumen"]), plano(n["cuerpo"])
        total = sum(3 * (p in fuerte) + (p in debil) for p in palabras)
        if total:
            puntos.append((total, i, n["resumen"]))
    for _, i, resumen in sorted(puntos, key=lambda x: (-x[0], x[1]))[:5]:
        print(f"{i} · {resumen}")
    if not puntos:
        print("sin resultados")


def contexto(id_):
    ns = nodos()
    if id_ not in ns:
        sys.exit(f"no existe el nodo {id_}")
    print(ns[id_]["texto"])
    vecinos = set(ns[id_]["enlaces"]) | {i for i, n in ns.items() if id_ in n["enlaces"]}
    print("Vecinos:")
    for v in sorted(vecinos - {id_}):
        print(f"- {v} · {ns[v]['resumen']}")


def medir():
    m = mediciones(nodos(), fuentes())
    print("Tokens estimados (caracteres / 4)\n")
    print(f"{'pregunta':58} {'base':>6} {'relev.':>7} {'todo':>6}")
    for f in m["filas"]:
        print(f"{f['q'][:58]:58} {f['kb']:>6} {f['relevantes']:>7} {f['todo']:>6}")
    kb, rel, todo = (sum(f[k] for f in m["filas"]) for k in ("kb", "relevantes", "todo"))
    print(f"\nTotal: base {kb} · fuentes relevantes {rel} (ahorro {round(100 * (1 - kb / rel))}%) · todas {todo} (ahorro {round(100 * (1 - kb / todo))}%)")


if __name__ == "__main__":
    orden = sys.argv[1] if len(sys.argv) > 1 else "construir"
    resto = " ".join(sys.argv[2:])
    {"construir": construir, "medir": medir, "buscar": lambda: buscar(resto), "contexto": lambda: contexto(resto)}[orden]()
