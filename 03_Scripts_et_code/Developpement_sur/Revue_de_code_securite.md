---
id: SAV-03-007
titre: Revue de code sécurité
domaine: 03_Scripts_et_code
sous_domaine: Developpement_sur
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Secure Code Review Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html
  - titre: "OWASP Top 10:2025"
    organisme: OWASP
    version: "2025"
    date: 2026-12-26
    url: https://owasp.org/Top10/2025/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Revue de code sécurité

## L'essentiel en 3 lignes
- La revue cherche ce que les outils voient mal : logique et droits [S1].
- Elle suit les **données non fiables** de l'entrée à l'usage.
- Outils automatiques et revue humaine se complètent [S1].

## Fonctionnement
Périmètre, modèle de menace, points d'entrée, contrôles d'accès, validation, encodage, requêtes paramétrées, sessions, secrets, journalisation [S1].

## Risques et attaques
- Contrôle d'accès oublié sur une route [S2].
- Revue « de forme » sans regarder la logique (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier les requêtes paramétrées et l'encodage de sortie | Essentiel | Recommandation | [S1] |
| Vérifier les attributs des cookies de session | Essentiel | Recommandation | [S1] |
| Revoir tout changement sensible par une seconde personne | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Exercice de lecture.

```python
def lire(utilisateur, ident):
    return base.execute("select texte from docs where id=" + ident).fetchone()
```

1. Trouvez **deux** défauts (injection, absence de contrôle du propriétaire).
2. Réécrivez la fonction.

## Fiches liées
- [[Injections_SQL_et_commandes]]
- [[OWASP_Top_10]]
- [[Gestion_des_secrets_dans_le_code]]
- [[Agents_et_outils_connectes]]
- [[Utiliser_l_IA_au_travail]]

## Sources
- [S1] *Secure Code Review Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Secure_Code_Review_Cheat_Sheet.html
- [S2] *OWASP Top 10:2025*, OWASP, version 2025, 2026-12-26 — https://owasp.org/Top10/2025/
