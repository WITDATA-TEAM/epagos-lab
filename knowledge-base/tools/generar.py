#!/usr/bin/env python3
"""Genera nodos y fuentes FICTICIOS a partir de temas.txt. Determinista: misma entrada, misma salida."""
import pathlib, random, datetime

RAIZ = pathlib.Path(__file__).resolve().parent.parent
AVISO = "> Documento FICTICIO creado para la demo. No describe a ninguna empresa, persona ni norma real.\n"
NOMBRE = {"compliance": "Compliance", "infraestructura": "Infraestructura", "comercial": "Comercial"}
CHARLA = ["(se conversa sobre la agenda de la semana)", "Perdón, me conecto tarde, ¿me ponen al día en una línea?",
    "Esto ya lo hablamos una vez y no quedó escrito en ningún lado.", "Antes de seguir, ¿quién toma nota?",
    "Propongo no resolverlo acá si falta gente.", "Me sirve un ejemplo concreto antes de opinar.",
    "(problemas de audio, se repite la última idea)", "Yo lo anotaría como pendiente y avanzamos.",
    "Ojo que esto toca a más de un equipo.", "Dejemos claro quién lo comunica hacia afuera.",
    "¿Hay un caso real reciente o estamos suponiendo?", "Si queda por escrito, después nadie lo discute."]


def temas():
    for linea in (RAIZ / "tools/temas.txt").read_text(encoding="utf-8").splitlines():
        if linea and not linea.startswith("#"):
            i, tipo, equipo, estado, resumen, hechos, abierta, antes, enlaces = linea.split("|")
            yield dict(id=i, tipo=tipo, equipo=equipo, estado=estado, resumen=resumen,
                       hechos=hechos.split(";"), abierta=abierta, antes=antes, enlaces=enlaces.split(","))


def titulo(t):
    return t["id"].replace("-", " ").capitalize()


def reunion(t, rnd, fecha, hechos):
    yo = NOMBRE.get(t["equipo"], t["equipo"].capitalize())
    otros = rnd.sample([x for x in ("Producto", "Operaciones", "Soporte", "Compliance", "Pagos", "Seguridad") if x != yo], 2)
    l = [f"# Reunión: {titulo(t)}", f"Fecha: {fecha:%d/%m/%Y} · Participan: {yo}, {otros[0]}, {otros[1]}", "", "## Transcripción editada",
         f"**{yo}:** El tema de hoy es {titulo(t).lower()}. {t['resumen']}", f"**{otros[0]}:** {rnd.choice(CHARLA)}"]
    for h in hechos:
        l += [f"**{yo}:** {h}.", f"**{rnd.choice(otros)}:** {rnd.choice(CHARLA)}"]
    l += [f"**{otros[1]}:** {t['abierta']}", f"**{yo}:** No tengo respuesta hoy. Queda abierto.", "", "## Cierre"]
    return "\n".join(l + [f"- {h}." for h in hechos] + [f"- Abierto: {t['abierta']}"])


def documento(clase, t, rnd, fecha, hechos):
    yo = NOMBRE.get(t["equipo"], t["equipo"].capitalize())
    cab = f"Fecha: {fecha:%d/%m/%Y} · Autor: {yo}\n\n"
    lista = "\n".join(f"- {h}." for h in hechos)
    if clase in ("rfc", "prd"):
        return (f"# {clase.upper()}: {titulo(t)}\n{cab}## Contexto\n{t['resumen']} Hoy cada persona lo resuelve distinto y eso genera consultas repetidas.\n\n"
                f"## Propuesta\n{lista}\n\n## Alternativas consideradas\nDejarlo como está y resolver caso por caso. Se descarta porque no deja rastro.\n\n"
                f"## Impacto\nAlcanza a {yo} y a los equipos que dependen de este punto. {rnd.choice(CHARLA)}\n\n## Preguntas abiertas\n- {t['abierta']}")
    if clase == "compliance":
        return (f"# Norma interna: {titulo(t)}\n{cab}1. Objeto. {t['resumen']}\n2. Reglas.\n{lista}\n3. Alcance. Todo el personal que intervenga.\n"
                f"4. Excepciones. Solo por escrito y con aprobación del área dueña.\n5. Pendiente de definición: {t['abierta']}")
    if clase == "correos":
        return f"# De: {yo} · Asunto: {titulo(t)}\n{cab}Hola equipo,\n\nDejo por escrito lo acordado:\n\n{lista}\n\n{rnd.choice(CHARLA)} Queda sin definir: {t['abierta']}\n\nSaludos,\n{yo}"
    if clase == "soporte":
        return f"# Guía: {titulo(t)}\n{cab}## Cuándo usarla\n{t['resumen']}\n\n## Pasos y reglas\n{lista}\n\n## Si hay dudas\nEscalar a {yo}. Sin definir: {t['abierta']}"
    l = [f"# Canal #{t['equipo']} — {titulo(t)}", cab]
    for n, h in enumerate(hechos):
        l += [f"10:{n * 6 + 2:02d} Soporte: ¿cómo era lo de {titulo(t).lower()}?", f"10:{n * 6 + 4:02d} {yo}: {h}."]
    return "\n".join(l + [f"11:00 Soporte: {t['abierta']}", f"11:02 {yo}: todavía sin definir."])


def main():
    lista = list(temas())
    for t in lista:  # borra lo generado antes, sin tocar lo escrito a mano
        for viejo in [*RAIZ.glob(f"fuentes/*/????-??-??_{t['id']}.md"), *RAIZ.glob(f"nodos/*/{t['id']}.md")]:
            viejo.unlink()
    extra = 114 - 2 * len(lista)  # cuántos temas llevan una tercera fuente
    for k, t in enumerate(lista):
        rnd = random.Random(t["id"])
        fecha = datetime.date(2026, 10, 1) + datetime.timedelta(days=rnd.randrange(70))
        clases = [rnd.choice(["reuniones", "rfc" if t["tipo"] in ("componente", "decision", "concepto") else "prd"])]
        clases.append("compliance" if t["tipo"] == "politica" else "soporte" if t["tipo"] == "runbook" else rnd.choice(["correos", "chat"]))
        if (k + 1) * extra // len(lista) > k * extra // len(lista):
            clases.append(rnd.choice([c for c in ("reuniones", "correos", "chat") if c not in clases]))
        rutas = []
        for n, clase in enumerate(clases):
            f = fecha + datetime.timedelta(days=n * 5)
            hechos = list(t["hechos"])
            if n == 0 and t["antes"]:  # la primera fuente conserva el valor viejo
                viejas = set(t["antes"].lower().split())
                igual = max(range(len(hechos)), key=lambda j: len(viejas & set(hechos[j].lower().split())))
                hechos[igual] = t["antes"]
            texto = reunion(t, rnd, f, hechos) if clase == "reuniones" else documento(clase, t, rnd, f, hechos)
            ruta = RAIZ / "fuentes" / clase / f"{f:%Y-%m-%d}_{t['id']}.md"
            ruta.parent.mkdir(parents=True, exist_ok=True)
            ruta.write_text(f"{AVISO}\n{texto}\n", encoding="utf-8")
            rutas.append(str(ruta.relative_to(RAIZ)))
        cuerpo = [f"- {h}." for h in t["hechos"]] + [f"- Abierto: {t['abierta']}"]
        if t["antes"]:
            cuerpo.append(f"- Historial: antes, «{t['antes']}». Vale lo de arriba.")
        cuerpo.append("- Relacionado: " + ", ".join(f"[[{e}]]" for e in t["enlaces"]) + ".")
        if not t["id"].startswith("equipo-"):
            dueno = "equipo-infra" if t["equipo"] == "infraestructura" else f"equipo-{t['equipo']}"
            if dueno not in t["enlaces"]:
                cuerpo.append(f"- Dueño: [[{dueno}]].")
        nodo = RAIZ / "nodos" / t["equipo"] / f"{t['id']}.md"
        nodo.parent.mkdir(parents=True, exist_ok=True)
        nodo.write_text(f"---\nid: {t['id']}\ntipo: {t['tipo']}\nequipo: {t['equipo']}\nestado: {t['estado']}\nresumen: {t['resumen']}\n"
                        f"fuentes: [{', '.join(rutas)}]\nactualizado: 2026-12-23\n---\n" + "\n".join(cuerpo) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
