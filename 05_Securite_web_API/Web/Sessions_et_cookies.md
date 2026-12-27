---
id: SAV-05-004
titre: Sessions et cookies
domaine: 05_Securite_web_API
sous_domaine: Web
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Session Management Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
  - titre: "RFC 6265 - HTTP State Management Mechanism"
    organisme: IETF
    version: "Standards Track"
    date: 2011-04
    url: https://www.rfc-editor.org/rfc/rfc6265.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sessions et cookies

## L'essentiel en 3 lignes
- L'identifiant de session **vaut le mot de passe** tant qu'il est valide [S1].
- Cookies `Secure`, `HttpOnly`, `SameSite` [S1].
- Jamais de jeton dans `localStorage` [S1].

## Fonctionnement
Après connexion, le serveur remet un identifiant, généralement dans un cookie [S2], que le navigateur renvoie. L'attribut `SameSite` limite l'envoi depuis un autre site [S1].

## Risques et attaques
- Vol, prédiction ou fixation de l'identifiant [S1].
- Requêtes déclenchées depuis un autre site (CSRF) [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Cookie de session Secure, HttpOnly, SameSite, préfixe `__Host-` | Essentiel | Recommandation | [S1] |
| Ne pas stocker de jetons dans localStorage ou sessionStorage | Essentiel | Recommandation | [S1] |
| Renouveler l'identifiant après connexion et expirer les sessions | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`.

```bash
python3 -c 'from http.cookies import SimpleCookie as C; c=C(); c["__Host-id"]="abc"; m=c["__Host-id"]; m["secure"]=True; m["httponly"]=True; m["samesite"]="Strict"; m["path"]="/"; print(c.output())'
```

1. Que protège chaque attribut ?
2. Observez les cookies d'un site à vous avec les outils du navigateur.

## Fiches liées
- [[XSS_et_CSP]]
- [[Authentification_multifacteur]]
- [[Authentification_des_API]]

## Sources
- [S1] *Session Management Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html
- [S2] *RFC 6265 - HTTP State Management Mechanism*, IETF, version Standards Track, 2011-04 — https://www.rfc-editor.org/rfc/rfc6265.txt
