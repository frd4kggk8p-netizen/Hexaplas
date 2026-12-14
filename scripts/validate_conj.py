#!/usr/bin/env python3
"""Valida js/conj-data.js y las rotaciones de js/conj-engine.js (NFC, homóglifos, partes y enlaces)."""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSC = "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
HOMOGLYPH_RE = re.compile(r"[A-Za-z\u0400-\u04FF]")


def strip_diac(s):
    n = unicodedata.normalize("NFD", s)
    n = "".join(c for c in n if not ("\u0300" <= c <= "\u036f"))
    return unicodedata.normalize("NFC", n).lower().replace("ς", "σ")


def check_greek(s, loc, errs):
    if unicodedata.normalize("NFC", s) != s:
        errs.append(f"No NFC en {loc}: {s!r}")
    if HOMOGLYPH_RE.search(s):
        errs.append(f"Homóglifo latino/cirílico en {loc}: {s!r}")


def dump_via_jsc():
    js = """
    var window = {};
    var localStorage = { getItem: () => null, setItem: () => {} };
    """
    js += (ROOT / "js" / "conj-data.js").read_text("utf-8") + "\n"
    js += (ROOT / "js" / "conj-engine.js").read_text("utf-8") + "\n"
    js += """
    var rotated = {};
    window.CONJ_DATA.TABLES.forEach(t => {
      (t.altVerbs || []).forEach(vid => {
        var inst = window.CONJ_ENGINE.instantiateTable(t, vid);
        rotated[t.id + "::" + vid] = inst.rows;
      });
    });
    print(JSON.stringify({
      data: window.CONJ_DATA,
      rotated: rotated,
      phonetic: {
        epausa: window.CONJ_ENGINE.toGreek("epausa"),
        luomen: window.CONJ_ENGINE.toGreek("luomen"),
        timw: window.CONJ_ENGINE.toGreek("timw"),
        tol: window.CONJ_ENGINE.gradeGreek("επαυσα", "ἔπαυσα", false),
        strict: window.CONJ_ENGINE.gradeGreek("επαυσα", "ἔπαυσα", true)
      }
    }));
    """
    p = subprocess.run([JSC, "-e", js], capture_output=True, text=True)
    if p.returncode != 0:
        sys.exit(f"JSC error:\n{p.stderr}")
    return json.loads(p.stdout)


def main():
    bundle = dump_via_jsc()
    D = bundle["data"]
    errs = []

    blocks = {b["id"]: b for b in D["BLOCKS"]}
    verbs = D["VERBS"]
    tables = D["TABLES"]

    # 1. Bloques con al menos 1 tabla
    for bid in blocks:
        if not any(t["block"] == bid for t in tables):
            errs.append(f"Bloque sin tablas: {bid}")

    # 2. Verbos: >= 2-3 frases en contexto + griego válido
    for vid, v in verbs.items():
        if len(v.get("ctx") or []) < 2:
            errs.append(f"Verbo {vid} tiene menos de 2 frases")
        for idx, ex in enumerate(v.get("ctx") or []):
            # Permitir citas entre paréntesis como (Plat. Rep. 327a) quitándolas antes de buscar homóglifos
            gr_clean = re.sub(r"\([^)]*\)", "", ex["gr"])
            check_greek(gr_clean, f"verb.{vid}.ctx[{idx}]", errs)

    # 3. Tablas: enlaces, partes == full, drills >= 3
    for t in tables:
        tid = t["id"]
        if t["block"] not in blocks:
            errs.append(f"Tabla {tid} apunta a bloque inexistente {t['block']}")
        if t["verbId"] not in verbs:
            errs.append(f"Tabla {tid} apunta a verbo inexistente {t['verbId']}")
        for av in t.get("altVerbs") or []:
            if av not in verbs:
                errs.append(f"Tabla {tid} altVerb inexistente {av}")
        for r in t["rows"]:
            joined = "".join(r["parts"])
            if joined != r["full"]:
                errs.append(f"Tabla {tid} ({r['p']}): parts {joined!r} != full {r['full']!r}")
            check_greek(r["full"], f"table.{tid}.{r['p']}", errs)
        if len(t.get("drills") or []) < 3:
            errs.append(f"Tabla {tid} tiene menos de 3 drills")
        for j, d in enumerate(t.get("drills") or []):
            for f in ("pre", "post", "ans", "lemma"):
                s = re.sub(r"\([^)]*\)", "", d.get(f, ""))
                check_greek(s, f"table.{tid}.drill[{j}].{f}", errs)

    # 4. Niveles sucesivos: cubren todas las tablas exactamente una vez
    seen_tids = []
    all_tids = {t["id"] for t in tables}
    for lv in D.get("LEVELS") or []:
        lt = lv.get("tables") or []
        if not (1 <= lv.get("req", 0) <= len(lt)):
            errs.append(f"Nivel {lv.get('id')} con req inválido: {lv.get('req')} / {len(lt)}")
        for tid in lt:
            if tid not in all_tids:
                errs.append(f"Nivel {lv.get('id')} referencia tabla inexistente: {tid}")
            seen_tids.append(tid)
    if len(seen_tids) != len(set(seen_tids)):
        errs.append("Tablas duplicadas en LEVELS")
    missing = all_tids - set(seen_tids)
    if missing:
        errs.append(f"Tablas sin nivel en LEVELS: {sorted(missing)}")

    # 5. Rotaciones
    for key, rows in bundle["rotated"].items():
        for r in rows:
            check_greek(r["full"], f"rot.{key}.{r['p']}", errs)
            if "".join(r["parts"]) != r["full"]:
                errs.append(f"Rotación {key} ({r['p']}): parts != full")

    # 5. Motor fonético y corrector
    ph = bundle["phonetic"]
    if ph["epausa"] != "επαυσα" or ph["luomen"] != "λυομεν" or ph["timw"] != "τιμω":
        errs.append(f"Conversor fonético inesperado: {ph}")
    if not ph["tol"]["ok"] or ph["tol"]["exactAccent"]:
        errs.append(f"Corrector tolerante inesperado: {ph['tol']}")
    if ph["strict"]["ok"]:
        errs.append(f"Corrector estricto debería rechazar sin acento: {ph['strict']}")

    if errs:
        print("\n".join(errs[:40]))
        sys.exit(f"FAIL: {len(errs)} errores")

    print(f"OK: {len(blocks)} bloques · {len(verbs)} verbos · {len(tables)} tablas · {len(bundle['rotated'])} rotaciones · 0 errores")


if __name__ == "__main__":
    main()
