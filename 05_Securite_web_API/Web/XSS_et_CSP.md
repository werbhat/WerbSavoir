---
id: SAV-05-003
titre: XSS et CSP
domaine: 05_Securite_web_API
sous_domaine: Web
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Cross Site Scripting Prevention Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
  - titre: "Content Security Policy Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
  - titre: "Session Management Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# XSS et CSP

## L'essentiel en 3 lignes
- Le **XSS** fait exécuter un script de l'attaquant dans le navigateur de la victime.
- La parade : **encoder la sortie** selon le contexte [S1].
- La **CSP** ajoute une seconde barrière [S2].

## Fonctionnement
Les cadres modernes encodent par défaut mais ont des échappatoires [S1]. La CSP est un en-tête qui limite les sources de scripts ; un mode *Report-Only* permet de la tester [S2].

## Risques et attaques
- Vol de session, actions au nom de la victime (avis).
- Injection via des fonctions qui insèrent du HTML brut [S1].
- CSP affaiblie par `unsafe-inline` [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Encoder les sorties selon le contexte et préférer les API sûres | Essentiel | Recommandation | [S1] |
| Déployer une CSP, d'abord en Report-Only | Renforcé | Recommandation | [S2] |
| Marquer les cookies de session `HttpOnly` | Essentiel | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`.

```bash
python3 -c 'import html; s="<script>alert(1)</script>"; print("<p>"+html.escape(s)+"</p>")'
```

1. Que verrait le navigateur sans `html.escape` ?
2. Proposez une CSP minimale pour une page qui ne charge que ses propres scripts.

## Fiches liées
- [[Sessions_et_cookies]]
- [[OWASP_Top_10]]

## Sources
- [S1] *Cross Site Scripting Prevention Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html
- [S2] *Content Security Policy Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html
- [S3] *Session Management Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
