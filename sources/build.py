# -*- coding: utf-8 -*-
# WerbSavoir – Développé par @WerbHat
"""Assemble WerbSavoir.html (lecteur autonome) depuis sources/ : python sources/build.py [--date AAAA-MM-JJ]."""
import argparse, datetime as dt, re
from pathlib import Path
SRC = Path(__file__).resolve().parent; RACINE = SRC.parent
ap = argparse.ArgumentParser(); ap.add_argument("--date", default=dt.date.today().isoformat()); a = ap.parse_args()
ligne = re.search(r'produit = "([^"]+)", version = "([^"]+)"', (SRC / "signature.js").read_text(encoding="utf-8"))
ligne = f"{ligne.group(1)} v{ligne.group(2)} – Développé par @WerbHat"
js = "\n".join((SRC / n).read_text(encoding="utf-8").replace("</script", "<" + chr(92) + "/script") for n in ("signature.js", "socle.js", "guides.js", "vendor/highlight.min.js", "vendor/highlight-extra.min.js", "vendor/mermaid.gz.js", "enrichir.js", "savoir.js", "affichage.js", "suivi.js", "demarrer.js"))
h = (SRC / "index.html").read_text(encoding="utf-8")
for k, v in (("__CSS__", (SRC / "style.css").read_text(encoding="utf-8")), ("__JS__", js)):
    h = h.replace("/*" + k + "*/", v)
h = h.replace("__LIGNE__", ligne).replace("__BUILD_DATE__", a.date)
(RACINE / "WerbSavoir.html").write_text(h, encoding="utf-8", newline="\n")
print(f"Construit : {RACINE / 'WerbSavoir.html'} ({len(h) // 1024} Ko)")
