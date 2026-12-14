#!/usr/bin/env python3
"""Envía por email las 5 palabras del día de Hexaplas.

Misma regla que la app (index.html, bloque HOY):
  currículo = Fundamentos → niveles Básico (+ Números) → Avanzado → Consignas
  día n = días desde WSTART (hora de Madrid); palabras = posiciones 5n…5n+4.

Variables de entorno: SMTP_HOST, SMTP_PORT (465 SSL / 587 STARTTLS), SMTP_USER,
SMTP_PASS, MAIL_TO, opcional MAIL_FROM. Con DRY_RUN=1 solo imprime el HTML.
"""
import datetime as dt
import html
import json
import os
import re
import smtplib
import sys
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from pathlib import Path
from zoneinfo import ZoneInfo

WSTART = dt.date(2026, 12, 14)
WN = 5
APP_URL = "https://frd4kggk8p-netizen.github.io/Hexaplas/"
LANGS = [("de", "Alemán"), ("grc", "Griego"), ("en", "Inglés"),
         ("la", "Latín"), ("fr", "Francés"), ("no", "Noruego")]
COL = {"de": "#a63a45", "grc": "#1d6f68", "en": "#555", "la": "#6b4a9e",
       "fr": "#2a5d9f", "no": "#8a6d1d"}


def load_data():
    src = (Path(__file__).resolve().parent.parent / "index.html").read_text("utf-8")
    m = re.search(r"const DATA=(\{.*?\});\n", src, re.S)
    return json.loads(m.group(1))


def curriculum(D):
    fund = [dict(r, _lv="Fundamentos") for r in D["fund"]]
    vl = [l for l in D["vl"] if l.get("rows")]
    bas = [l for l in vl if "Básico" in l["n"] or l["k"] == "num"]
    rub = [l for l in vl if l["k"] == "rub"]
    adv = [l for l in vl if l not in bas and l not in rub]
    out = fund
    for l in bas + adv + rub:
        out += [dict(r, _lv=l["n"]) for r in l["rows"]]
    return out


def ex_html(e):
    if not e:
        return ""
    b = lambda t: re.sub(r"\*(.+?)\*", r"<b>\1</b>", html.escape(t))
    parts = []
    if e.get("de"):
        parts.append(f'<div style="color:{COL["de"]}">{b(e["de"])}</div>')
    if e.get("grc"):
        parts.append(f'<div style="color:{COL["grc"]}">{b(e["grc"])}</div>')
    if e.get("es"):
        parts.append(f'<div style="color:#666">— {html.escape(e["es"])}</div>')
    return '<div style="margin-top:8px;padding-left:10px;border-left:3px solid #ddd">' + "".join(parts) + "</div>"


def word_html(r, i):
    langs = "".join(
        f'<tr><td style="color:#888;padding:1px 10px 1px 0">{n}</td>'
        f'<td style="color:{COL[k]}">{html.escape(r.get(k) or "—")}</td></tr>'
        for k, n in LANGS)
    pie = f'<div style="margin-top:8px"><b>PIE:</b> {html.escape(r["pie"])}</div>' if r.get("pie") else ""
    ety = f'<div style="margin-top:6px;line-height:1.5">{html.escape(r["ety"])}</div>' if r.get("ety") else ""
    return (f'<div style="border:1px solid #e5e0d8;border-radius:12px;padding:14px 16px;margin:14px 0">'
            f'<div style="font-size:12px;color:#999">{i}. {html.escape(r["_lv"])}</div>'
            f'<div style="font-size:22px;font-weight:600;color:{COL["de"]};margin:2px 0 8px">{html.escape(r["de"])}</div>'
            f'<table style="font-size:15px;border-collapse:collapse">{langs}</table>{pie}{ety}{ex_html(r.get("ex"))}</div>')


def main():
    today = dt.datetime.now(ZoneInfo("Europe/Madrid")).date()
    n = (today - WSTART).days
    C = curriculum(load_data())
    W = [C[(n * WN + j) % len(C)] for j in range(WN)]
    pos = (n * WN) % len(C) + 1
    subject = f"Hexaplas · palabras del día: " + " · ".join(r["de"] for r in W)
    body = (f'<div style="font-family:Georgia,serif;max-width:640px;margin:auto;color:#222">'
            f'<h2 style="margin:0">Palabras del día</h2>'
            f'<div style="color:#888">{today:%d/%m/%Y} · {pos}–{pos + WN - 1} de {len(C)}</div>'
            + "".join(word_html(r, pos + j) for j, r in enumerate(W)) +
            f'<p><a href="{APP_URL}" style="background:#1d6f68;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Estudiar ahora en Hexaplas (Hoy)</a></p></div>')
    text = "\n".join(f'{r["de"]} — {r.get("grc","")} — {r.get("en","")}' for r in W) + f"\n\n{APP_URL}"

    if os.environ.get("DRY_RUN"):
        print(subject)
        print(body)
        return
    msg = MIMEMultipart("alternative")
    msg["Subject"] = subject
    msg["From"] = os.environ.get("MAIL_FROM") or os.environ["SMTP_USER"]
    msg["To"] = os.environ["MAIL_TO"]
    msg.attach(MIMEText(text, "plain", "utf-8"))
    msg.attach(MIMEText(body, "html", "utf-8"))
    host, port = os.environ["SMTP_HOST"], int(os.environ.get("SMTP_PORT", "465"))
    if port == 465:
        s = smtplib.SMTP_SSL(host, port)
    else:
        s = smtplib.SMTP(host, port)
        s.starttls()
    s.login(os.environ["SMTP_USER"], os.environ["SMTP_PASS"])
    s.sendmail(msg["From"], [a.strip() for a in msg["To"].split(",")], msg.as_string())
    s.quit()
    print("enviado:", subject)


if __name__ == "__main__":
    sys.exit(main())
