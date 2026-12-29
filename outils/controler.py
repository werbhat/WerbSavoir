# -*- coding: utf-8 -*-
# WerbSavoir – Développé par @WerbHat
"""Contrôle des fiches WerbSavoir (Python 3.10+, bibliothèque standard).

    python outils/controler.py [dossier]

Pour chaque fiche (.md hors outils/) : en-tête YAML présent et champs obligatoires, niveau, public et statut dans les listes,
signature, sections obligatoires dans l'ordre, liens [[ ]] vers une fiche existante, sources avec URL https, « À VÉRIFIER »
restants (statut « Vérifiée » interdit s'il en reste), image distante interdite. Code de sortie 1 s'il y a une erreur.
"""
import re
import sys
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

CHAMPS = ["titre", "domaine", "niveau", "public", "statut", "version", "date_verification"]
NIVEAUX = {"Essentiel", "Renforcé", "Élevé"}
PUBLICS = {"débutant", "technicien", "expert"}
STATUTS = {"Brouillon", "À vérifier", "Vérifiée", "À revoir", "À VALIDER"}
SECTIONS = ["L'essentiel en 3 lignes", "Fonctionnement", "Risques et attaques", "Protections et exigences", "Exercice pratique en lab isolé", "Fiches liées", "Sources"]
SIGNATURE = "<!-- WerbSavoir – Développé par @WerbHat -->"


def entete(texte: str) -> dict:
    m = re.match(r"^---\n(.*?)\n---\n", texte.replace("\r\n", "\n"), re.S)
    if not m:
        return {}
    return {k.strip(): v.strip() for k, v in (l.split(":", 1) for l in m.group(1).splitlines() if re.match(r"^[a-z_]+:", l))}


def main() -> int:
    racine = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    fiches = [f for f in racine.rglob("*.md") if "outils" not in f.relative_to(racine).parts and not any(p.startswith(".") for p in f.relative_to(racine).parts) and f.name not in ("README.md", "CLAUDE.md", "CLAUDE.local.md")and not f.name.startswith(("CHANGELOG", "LICENSE"))]
    noms = {f.stem.lower() for f in fiches}
    erreurs = averts = verif = 0
    for f in sorted(fiches):
        t = f.read_text(encoding="utf-8").replace("\r\n", "\n"); y = entete(t); rel = f.relative_to(racine).as_posix(); pb = []
        if not y:
            pb.append(("ERREUR", "en-tête YAML absent"))
        else:
            pb += [("ERREUR", f"champ « {c} » absent") for c in CHAMPS if not y.get(c)]
            if y.get("niveau") and y["niveau"] not in NIVEAUX: pb.append(("ERREUR", f"niveau inconnu « {y['niveau']} »"))
            if y.get("public") and y["public"] not in PUBLICS: pb.append(("ERREUR", f"public inconnu « {y['public']} »"))
            if y.get("statut") and y["statut"] not in STATUTS: pb.append(("ERREUR", f"statut inconnu « {y['statut']} »"))
        if SIGNATURE not in t: pb.append(("ERREUR", "signature absente"))
        index = f.parts[-2] == "00_Index"
        if not index:
            pos = [t.find("## " + s) for s in SECTIONS]
            pb += [("ERREUR", f"section « {s} » absente") for s, p in zip(SECTIONS, pos) if p < 0]
            vus = [p for p in pos if p >= 0]
            if vus != sorted(vus): pb.append(("ERREUR", "sections dans le désordre"))
            src = t[t.find("## Sources"):] if "## Sources" in t else ""
            if src and not re.search(r"https://\S+", src): pb.append(("ERREUR", "sources sans URL https"))
        for lien in re.findall(r"\[\[([^\]|#\n]+)(?:#[^\]|]*)?(?:\|[^\]\n]*)?\]\]", t):
            if Path(lien.strip()).name.lower() not in noms: pb.append(("AVERT", f"lien vers une fiche absente : [[{lien.strip()}]]"))
        if re.search(r"!\[[^\]]*\]\((?!data:image/)", t): pb.append(("ERREUR", "image distante (seulement Base64)"))
        n = t.count("À VÉRIFIER")
        if n:
            verif += n
            if y.get("statut") == "Vérifiée": pb.append(("ERREUR", f"statut « Vérifiée » avec {n} point(s) À VÉRIFIER"))
        for g, m in pb:
            print(f"  {g:6} {rel} : {m}")
            erreurs += g == "ERREUR"; averts += g == "AVERT"
    print(f"\n{len(fiches)} fiche(s), {erreurs} erreur(s), {averts} avertissement(s), {verif} point(s) « À VÉRIFIER ».")
    return 1 if erreurs else 0


if __name__ == "__main__":
    sys.exit(main())
