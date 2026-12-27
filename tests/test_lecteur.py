# -*- coding: utf-8 -*-
# WerbSavoir – Développé par @WerbHat
"""Lecteur-éditeur WerbSavoir (WerbSavoir.html) dans Microsoft Edge (Playwright pour Python).

    python tests/test_lecteur.py [--visible]

Recueil fictif écrit dans le système de fichiers privé d'Edge (le sélecteur de dossier est simulé). Contrôles : accueil sans dossier ;
choix du dossier ; fiches lues (README et dossier outils ignorés) ; arborescence avec titres de domaines ; fiche affichée avec
pastilles (niveau, public, statut) ; lien [[ ]] vers une fiche, lien vers une fiche absente signalé ; rétroliens ; « À VÉRIFIER »
signalé et filtré ; recherche plein texte ; filtres ; retour ; édition et enregistrement dans le fichier ; conflit si le fichier a
changé ; dossier retrouvé après rechargement (poignée mémorisée) ; oubli du dossier ; thèmes
(contraste, mémorisation), menu réductible, logo en tête du menu ; favoris et fiches lues (repères, filtre, mémorisation) ; largeur adaptée à la fenêtre ; code coloré et diagramme Mermaid, lisibles dans chaque thème ; aucune erreur JavaScript.
"""
import argparse
import sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[1]
ENTREE = RACINE / "WerbSavoir.html"
URL = "http://localhost/WerbSavoir.html"
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

INSTALLER = r"""async () => {
  const opfs = await navigator.storage.getDirectory();
  try { await opfs.removeEntry("RECUEIL", { recursive: true }); } catch (e) {}
  const r = await opfs.getDirectoryHandle("RECUEIL", { create: true });
  const ecrire = async (d, chemin, texte) => { const p = chemin.split("/"); let h = d; for (const x of p.slice(0, -1)) h = await h.getDirectoryHandle(x, { create: true });
    const w = await (await h.getFileHandle(p.at(-1), { create: true })).createWritable(); await w.write(texte); await w.close(); };
  const y = (t, n, p, s, v = "1") => `---\ntitre: ${t}\ndomaine: x\nniveau: ${n}\npublic: ${p}\nstatut: ${s}\nversion: ${v}\ndate_verification: 2026-12-26\n---\n<!-- WerbSavoir – Développé par @WerbHat -->\n`;
  await ecrire(r, "savoir.json", JSON.stringify({ produit: "WerbSavoir", version: "0.1.0", domaines: [{ dossier: "01_Reseaux", titre: "Réseaux" }, { dossier: "09_Cryptographie_PKI", titre: "Cryptographie et PKI" }] }));
  await ecrire(r, "README.md", "# Lisez-moi");
  await ecrire(r, "outils/modele_fiche.md", "# modèle");
  await ecrire(r, "00_Index/Index.md", y("Index", "Essentiel", "débutant", "Brouillon") + "# Index\n\nVoir [[Modele_OSI]] et [[Fiche absente]].");
  await ecrire(r, "01_Reseaux/Fondamentaux/Modele_OSI.md", y("Modèle OSI", "Essentiel", "débutant", "Vérifiée") + "# Modèle OSI\n\nSept couches. Voir [[Pare_feu|le pare-feu]].\n\n| Couche | Rôle |\n|---|---|\n| 1 | physique |\n");
  await ecrire(r, "01_Reseaux/Routage_filtrage/Pare_feu.md", y("Pare-feu", "Renforcé", "technicien", "À vérifier") + "# Pare-feu\n\nTaille de clé : À VÉRIFIER. Retour : [[Modele_OSI]].");
  await ecrire(r, "09_Cryptographie_PKI/Recommandations/Cles.md", y("Tailles de clés", "Élevé", "expert", "Brouillon") + "# Clés\n\nRSA et courbes elliptiques.");
  window.showDirectoryPicker = async () => r;
}"""
LIRE = r"""async () => { const r = await (await navigator.storage.getDirectory()).getDirectoryHandle('RECUEIL'); const d = await (await r.getDirectoryHandle('01_Reseaux')).getDirectoryHandle('Fondamentaux');
  return (await (await d.getFileHandle('Modele_OSI.md')).getFile()).text(); }"""
AJOUTER = r"""async () => { const r = await (await navigator.storage.getDirectory()).getDirectoryHandle('RECUEIL'); const d = await (await r.getDirectoryHandle('01_Reseaux')).getDirectoryHandle('Fondamentaux');
  const h = await d.getFileHandle('Modele_OSI.md'); const t = await (await h.getFile()).text(); const w = await h.createWritable(); await w.write(t + '\nModifié ailleurs.\n'); await w.close(); }"""

# Code coloré et diagramme (composant enrichir.js) : tous les types de couleurs, relus par le contrôle de contraste dans chaque thème
CODE = "\n\n```bash\n# commentaire\nif [ -f \"$HOME/a\" ]; then echo 12; fi\n```\n\n```powershell\nGet-Service -Name \"x\" | Where-Object { $_.Status -eq 5 }\n```\n\n```json\n{ \"port\": 443, \"actif\": true }\n```\n\n```mermaid\nflowchart LR\n  A[Poste] --> B[Serveur]\n```\n\n3. Étape ==notée==[^1]\n\n   ```bash\n   ls\n   ```\n\n> [!WARNING] Titre\n> Texte ~~barré~~\n\n[^1]: Une note.\n"

# Contraste (WCAG) du texte réellement affiché sur son fond effectif : fiche, menu, bandeau
CONTRASTE = r"""() => { const rgb = c => (c.match(/[\d.]+/g) || []).map(Number), lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const fond = e => { for (; e; e = e.parentElement) { const s = getComputedStyle(e), g = /gradient/.test(s.backgroundImage) && s.backgroundImage.match(/rgb\([^)]+\)/g); if (g) return g.map(rgb); const c = rgb(s.backgroundColor); if (c.length === 3 || c[3] > 0) return [c.slice(0, 3)]; } return [[255, 255, 255]]; };
  let min = 99, ou = ""; document.querySelectorAll(".sv *, #topbar *, #pied").forEach(e => { if (!e.checkVisibility() || e.disabled || e.tagName === "OPTION" || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) return;
    const t = lum(rgb(getComputedStyle(e).color).slice(0, 3)); fond(e).forEach(f => { const l = lum(f), k = (Math.max(t, l) + .05) / (Math.min(t, l) + .05); if (k < min) { min = k; ou = e.tagName + "." + e.className + " " + e.textContent.trim().slice(0, 25); } }); });
  return { min: Math.round(min * 100) / 100, ou, fond: getComputedStyle(document.querySelector(".sv-fiche")).backgroundColor + getComputedStyle(document.body).backgroundColor }; }"""


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--visible", action="store_true")
    a = ap.parse_args()
    from playwright.sync_api import sync_playwright

    html = ENTREE.read_bytes()
    echecs, erreurs, dialogues = [], [], []

    def ok(cond, msg):
        print(("  OK    " if cond else "  ÉCHEC ") + msg)
        if not cond:
            echecs.append(msg)

    refuser = [False]

    def dialogue(d):
        dialogues.append(d.message)
        d.dismiss() if refuser[0] else d.accept()

    with sync_playwright() as p:
        nav = p.chromium.launch(channel="msedge", headless=not a.visible)
        ctx = nav.new_context(viewport={"width": 1400, "height": 900})
        ctx.route("http://localhost/**", lambda r: r.fulfill(status=200, body=html, content_type="text/html; charset=utf-8"))
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: erreurs.append(str(e)))
        pg.on("dialog", dialogue)
        pg.goto(URL)
        ok(pg.locator("iframe").count() == 0, "aucun cadre de dessin tant qu'aucun diagramme n'est affiché")
        pg.evaluate(INSTALLER)
        attendre = lambda ms=250: pg.wait_for_timeout(ms)
        fiche = lambda c: (pg.click(f'[data-sv-fiche="{c}"]'), attendre())

        print("Accueil et choix du dossier")
        ok("Sélectionner l'emplacement" in pg.inner_text("#main") and pg.locator(".sv-nav").count() == 0, "accueil : invitation à choisir le dossier")
        ok(pg.locator(".werb-logo img").count() == 1 and "WerbSavoir v" in pg.inner_text("#pied") and "@WerbHat" in pg.inner_text("#pied"), "logo et signature @WerbHat")
        pg.click("[data-sv=choisir]"); attendre(700)
        t = pg.inner_text(".sv-nav")
        ok("4 fiche(s)" in t and "recueil v0.1.0" in t, "4 fiches lues (README et outils ignorés), version du recueil")
        ok("Réseaux" in t and "Cryptographie et PKI" in t, "arborescence : titres des domaines (savoir.json)")
        ok("Index" in pg.inner_text(".sv-fiche") and "Brouillon" in pg.inner_text(".sv-fiche"), "fiche d'index ouverte, pastille de statut")

        print("Lecture, liens, rétroliens")
        ok(pg.locator(".sv-corps a.wg-int").count() == 1 and pg.locator(".sv-corps .wg-absent").count() == 1, "[[fiche]] cliquable, fiche absente signalée")
        pg.click(".sv-corps a.wg-int"); attendre()
        ok("Sept couches" in pg.inner_text(".sv-corps"), "clic sur [[Modele_OSI]] : fiche ouverte")
        ok("Essentiel" in pg.inner_text(".sv-fiche") and "débutant" in pg.inner_text(".sv-fiche") and "Vérifiée" in pg.inner_text(".sv-fiche"), "pastilles : niveau, public, statut")
        ok(pg.locator(".sv-corps table").count() == 1, "tableau rendu")
        pg.evaluate("""() => { const e = document.createElement("pre"); e.className = "wg-code"; e.id = "large"; e.textContent = "x".repeat(600); document.querySelector(".sv-corps").append(e); }""")
        deborde = []
        for largeur in (1600, 1300, 1000, 700):
            pg.set_viewport_size({"width": largeur, "height": 900}); attendre(60)
            if pg.evaluate("document.documentElement.scrollWidth > innerWidth + 1"):
                deborde.append(largeur)
        pg.set_viewport_size({"width": 1400, "height": 900}); pg.evaluate("document.getElementById('large').remove()")
        ok(not deborde, f"ligne de code très longue : la page garde la largeur de la fenêtre ({deborde})")
        ok("Index" in pg.inner_text(".sv-retro") and "Pare-feu" in pg.inner_text(".sv-retro"), "rétroliens : Index et Pare-feu citent la fiche")
        pg.click(".sv-corps a.wg-int"); attendre()
        ok(pg.locator(".sv-fiche .sv-pastille.v").count() == 1 and "Taille de clé" in pg.inner_text(".sv-corps"), "point « À VÉRIFIER » signalé sur la fiche (lien [[fiche|libellé]] suivi)")
        pg.click("[data-sv=retour]"); attendre()
        ok("Sept couches" in pg.inner_text(".sv-corps"), "bouton retour")

        print("Recherche et filtres")
        pg.fill("[data-sv-q]", "courbes elliptiques"); attendre()
        ok(pg.locator("[data-sv-arbre] a.sv-f").count() == 1 and "Tailles de clés" in pg.inner_text("[data-sv-arbre]"), "recherche plein texte")
        pg.fill("[data-sv-q]", "modèle osi"); attendre()
        ok(pg.locator("[data-sv-arbre] a.sv-f").count() >= 1, "recherche avec accents")
        pg.fill("[data-sv-q]", ""); attendre()
        pg.check("[data-sv-verif]"); attendre()
        ok(pg.locator("[data-sv-arbre] a.sv-f").count() == 1 and "Pare-feu" in pg.inner_text("[data-sv-arbre]"), "filtre « À VÉRIFIER »")
        pg.uncheck("[data-sv-verif]"); pg.select_option('[data-sv-f="niveau"]', "Élevé"); attendre()
        ok(pg.locator("[data-sv-arbre] a.sv-f").count() == 1, "filtre par niveau")
        pg.select_option('[data-sv-f="niveau"]', ""); attendre()

        print("Édition")
        pg.locator('[data-sv-fiche="01_Reseaux/Fondamentaux/Modele_OSI.md"]').first.click(); attendre()
        pg.click("[data-sv=modifier]"); attendre()
        ok(pg.locator("#svTexte").count() == 1 and "titre: Modèle OSI" in pg.input_value("#svTexte"), "éditeur du socle ouvert sur le texte complet (en-tête compris)")
        pg.fill("#svTexte", pg.input_value("#svTexte") + "\n\nParagraphe ajouté en édition.\n" + CODE); attendre()
        ok("Paragraphe ajouté" in pg.inner_text("#svApercu"), "aperçu à droite suit la frappe")
        pg.click("[data-sv=enregistrer]"); attendre(600)
        ok("Paragraphe ajouté en édition" in pg.evaluate(LIRE) and "Paragraphe ajouté" in pg.inner_text(".sv-corps"), "enregistré dans le fichier et affiché en lecture")
        print("Code coloré et diagrammes")
        pg.wait_for_selector(".sv-corps .we-dia img", timeout=20000)
        ok(all(pg.locator(f'.sv-corps pre[data-langue={k}] [class^=hljs-]').count() >= 2 for k in ("bash", "powershell", "json")), "code coloré : bash, PowerShell, JSON")
        langues = pg.eval_on_selector_all(".sv-corps pre.wg-code[data-langue]", "l => l.map(e => [e.dataset.langue, getComputedStyle(e, '::before').content.replaceAll('\"', ''), getComputedStyle(e, '::before').display])")
        ok(langues and all(x == y and d != "none" for x, y, d in langues), f"langage affiché en haut de chaque bloc de code ({', '.join(x[1] for x in langues)})")
        larges = pg.evaluate("""() => { const d = document.querySelector('.sv-corps .wg-doc') || document.querySelector('.sv-corps'); return ['python', ''].map(l => { const z = document.createElement('div'); z.className = 'wg-doc';
            z.innerHTML = WerbGuides.rendre('```' + l + '\\n' + 'x = 1; '.repeat(200) + '\\n```').html; d.append(z); const p = z.querySelector('pre'), c = [p, p.querySelector('code')].find(e => getComputedStyle(e).overflowX === 'auto' && e.scrollWidth > e.clientWidth);
            if (c) c.scrollLeft = 300; const r = [!!c && c.scrollLeft === 300, p.getBoundingClientRect().right <= d.getBoundingClientRect().right + 1, !!c && c.getBoundingClientRect().right <= p.getBoundingClientRect().right + 1]; z.remove(); return r; }); }""")
        ok(all(all(r) for r in larges), f"ligne de code trop longue : elle défile dans son cadre, avec ou sans langage ({larges})")
        ok(pg.locator(".sv-corps ol[start='3']").count() == 1 and pg.locator(".sv-corps ol li pre").count() == 1 and pg.locator(".sv-corps .wg-alerte").count() == 1 and pg.locator(".sv-corps .wg-notes li").count() == 1, "syntaxe complétée (guides 1.7.0) : numéro de liste, code dans une étape, encadré, note")
        ok(pg.evaluate("(() => { const i = document.querySelector('.sv-corps .we-dia img'); return i.src.startsWith('data:image/svg+xml') && i.naturalWidth > 100; })()") and pg.locator("iframe[data-werb-enrichir][sandbox='allow-scripts']").count() == 1, "diagramme Mermaid dessiné dans un cadre isolé, affiché en image")

        print("Conflit d'enregistrement")
        pg.evaluate(AJOUTER)
        pg.click("[data-sv=modifier]"); attendre(); pg.fill("#svTexte", pg.input_value("#svTexte") + "\nSecond ajout.\n")
        refuser[0] = True; dialogues.clear()
        pg.click("[data-sv=enregistrer]"); attendre(600)
        ok(dialogues and "modifié sur le disque" in dialogues[0] and "Second ajout" not in pg.evaluate(LIRE), "fichier changé entre-temps : conflit signalé, écrasement refusé")
        refuser[0] = False
        pg.click("[data-sv=annuler]"); attendre()

        print("Thèmes et menu de gauche")
        ok(pg.locator("#theme-lecture option").count() == 13, "13 choix : automatique et 12 thèmes")
        fonds = set()
        for th in pg.eval_on_selector_all("#theme-lecture option", "l => l.map(o => o.value)"):
            pg.select_option("#theme-lecture", th); attendre(30)
            c = pg.evaluate(CONTRASTE)
            fonds.add(c["fond"])
            ok(c["min"] >= 4.5, f"{th} : contraste minimal {c['min']} ({c['ou']})")
        ok(len(fonds) == 12, f"chaque thème a son propre fond de lecture ({len(fonds)})")
        ok(pg.locator(".sv-nav .werb-logo img").is_visible() and not pg.locator("#topbar .werb-logo").is_visible(), "logo @WerbHat en tête du menu de gauche")
        x = pg.locator(".sv-nav").bounding_box(); y = pg.locator(".sv-nav .werb-logo").bounding_box()
        ok(y["x"] - x["x"] < 20 and y["y"] - x["y"] < 20, "logo placé en haut à gauche du menu")
        large = pg.locator(".sv-fiche").bounding_box()["width"]
        pg.click(".ws-reduire"); attendre()
        ok(x["width"] - pg.locator(".sv-nav").bounding_box()["width"] > 180 and pg.locator(".sv-fiche").bounding_box()["width"] > large + 180, "menu réduit : la fiche s'élargit")
        ok(pg.locator(".sv-nav .werb-logo img").is_visible() and not pg.locator("[data-sv-q]").is_visible() and pg.get_attribute(".ws-reduire", "aria-expanded") == "false", "menu réduit : logo gardé, liste masquée")
        pg.select_option("#theme-lecture", "sepia")
        pg.reload(); attendre(900)
        ok(pg.input_value("#theme-lecture") == "sepia" and pg.get_attribute("html", "data-lecture") == "sepia" and pg.locator("body.menu-reduit .sv-nav").count() == 1, "thème et menu réduit retrouvés après rechargement")
        pg.click(".ws-reduire"); attendre()
        ok(pg.locator("[data-sv-q]").is_visible(), "menu rouvert")
        pg.click(".sv-corps a.wg-int"); attendre()
        ok(pg.locator(".sv-nav .ws-tete").count() == 1, "en-tête du menu unique après changement de fiche")
        pg.select_option("#theme-lecture", "system"); pg.emulate_media(color_scheme="dark"); attendre()
        ok(pg.get_attribute("html", "data-lecture") == "dark" and pg.get_attribute("html", "data-theme") == "sombre", "automatique : suit le thème du système")
        pg.emulate_media(color_scheme="light")

        print("Favoris et fiches lues")
        avant = pg.evaluate(LIRE)
        osi, pare = '01_Reseaux/Fondamentaux/Modele_OSI.md', '01_Reseaux/Routage_filtrage/Pare_feu.md'
        visibles = lambda: pg.eval_on_selector_all("[data-sv-arbre] a.sv-f", "l => l.filter(a => a.checkVisibility()).map(a => a.dataset.svFiche)")
        pg.evaluate("document.querySelectorAll('[data-sv-arbre] details').forEach(d => d.open = true)")
        pg.locator(f'[data-sv-arbre] [data-sv-fiche="{osi}"]').click(); attendre()
        ok(pg.locator("[data-suivi]").count() == 2 and pg.locator('[data-suivi][aria-pressed="true"]').count() == 0 and "0 lue(s) sur 4" in pg.inner_text(".ws-avance"), "boutons Favori et Lue, aucune fiche marquée au départ")
        pg.click('[data-suivi="favoris"]'); pg.click('[data-suivi="lus"]'); attendre()
        ok("★ Favoris (1)" in pg.inner_text(".ws-favoris") and "Modèle OSI" in pg.inner_text(".ws-favoris"), "favori ajouté en haut du menu")
        ok("★ ✓" in pg.inner_text(f'[data-sv-arbre] [data-sv-fiche="{osi}"]') and "1 lue(s) sur 4" in pg.inner_text(".ws-avance"), "repères dans le menu et avancement")
        for th in ("light", "dark"):
            pg.select_option("#theme-lecture", th); attendre(30); c = pg.evaluate(CONTRASTE)
            ok(c["min"] >= 4.5, f"{th} avec repères : contraste minimal {c['min']} ({c['ou']})")
        pg.select_option("#theme-lecture", "system")
        pg.reload(); attendre(900)
        ok("★ Favoris (1)" in pg.inner_text(".ws-favoris") and "1 lue(s) sur 4" in pg.inner_text(".ws-avance"), "favori et fiche lue retrouvés après rechargement")
        pg.click(f'.ws-favoris [data-sv-fiche="{osi}"]'); attendre()
        ok("Sept couches" in pg.inner_text(".sv-corps") and pg.locator(".ws-suivi").count() == 1 and pg.locator('[data-suivi][aria-pressed="true"]').count() == 2, "clic sur un favori : fiche ouverte, état affiché")
        pg.select_option(".ws-suivi", "favoris"); attendre()
        ok(visibles() == [osi], "filtre Favoris : une seule fiche, dossiers vides masqués")
        pg.select_option(".ws-suivi", "nonlus"); attendre()
        ok(len(visibles()) == 3 and osi not in visibles(), "filtre Non lues")
        pg.locator(f'[data-sv-arbre] [data-sv-fiche="{pare}"]').click(); attendre()
        ok(pg.input_value(".ws-suivi") == "nonlus" and len(visibles()) == 3, "filtre gardé après changement de fiche")
        pg.click('[data-suivi="lus"]'); attendre()
        ok(len(visibles()) == 2, "fiche marquée lue : elle quitte la liste Non lues")
        pg.select_option(".ws-suivi", "lus"); attendre()
        ok(set(visibles()) == {osi, pare}, "filtre Lues")
        pg.select_option(".ws-suivi", ""); pg.click('[data-suivi="lus"]'); pg.locator(f'.ws-favoris [data-sv-fiche="{osi}"]').click(); attendre()
        pg.click('[data-suivi="favoris"]'); pg.click('[data-suivi="lus"]'); attendre()
        ok(pg.locator(".ws-favoris").count() == 0 and "0 lue(s)" in pg.inner_text(".ws-avance"), "second clic : favori et lecture retirés")
        ok(pg.evaluate(LIRE) == avant, "fichiers des fiches jamais modifiés par le suivi")

        print("Mémorisation du dossier")
        pg.reload(); attendre(900)
        ok(pg.locator(".sv-nav").count() == 1 and "4 fiche(s)" in pg.inner_text(".sv-nav"), "dossier retrouvé après rechargement (poignée mémorisée)")
        pg.click("[data-sv=oublier]"); attendre()
        ok("Sélectionner l'emplacement" in pg.inner_text("#main"), "dossier oublié : retour à l'accueil")
        pg.reload(); attendre(600)
        ok("Sélectionner l'emplacement" in pg.inner_text("#main"), "oubli conservé après rechargement")
        ok(not erreurs, f"aucune erreur JavaScript ({erreurs[:3]})")
        nav.close()
    print(f"\n{'Succès' if not echecs else 'Échec'} : {len(echecs)} contrôle(s) en échec.")
    return 1 if echecs else 0


if __name__ == "__main__":
    sys.exit(main())
