---
id: SAV-03-005
titre: Gestion des secrets dans le code
domaine: 03_Scripts_et_code
sous_domaine: Developpement_sur
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Secrets Management Cheat Sheet"
    organisme: OWASP
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Gestion des secrets dans le code

## L'essentiel en 3 lignes
- Aucun mot de passe, clé ou jeton **dans le code ou le dépôt**.
- Centraliser, **renouveler** et auditer les secrets [S1].
- Un secret publié est **compromis** : le révoquer, pas seulement l'effacer.

## Fonctionnement
Les secrets sont fournis à l'exécution (coffre, variables injectées), avec le moindre privilège et une durée courte quand c'est possible [S1].

## Risques et attaques
- Secret conservé dans l'historique Git après suppression (avis).
- Secret dans les journaux ou images de conteneur [S1].
- Jeton trop puissant et sans expiration (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Stocker les secrets dans un gestionnaire dédié | Renforcé | Recommandation | [S1] |
| Automatiser la rotation | Renforcé | Recommandation | [S1] |
| Exclure les fichiers de secrets du dépôt et analyser les commits | Essentiel | Avis | — |
| Révoquer immédiatement tout secret exposé | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `grep`. La clé est **fausse**.

```bash
mkdir -p proj && printf 'API_KEY = "sk_test_FAUSSE_CLE_123456"\n' > proj/conf.py
grep -rnE "(API_KEY|SECRET|PASSWORD|TOKEN)[A-Z_]* *= *['\"][^'\"]{8,}" proj
```

1. Quels secrets ce motif manquerait-il ?
2. Décrivez les étapes si une vraie clé avait été publiée.

## Fiches liées
- [[Revue_de_code_securite]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Comptes_a_privileges]]
- [[Protection_et_rotation_des_cles]]
- [[Systemd_durcissement_des_services]]
- [[Guide_Vault]]
- [[PowerShell_variables_boucles_fonctions]]

## Sources
- [S1] *Secrets Management Cheat Sheet*, OWASP, version consultée le 2026-12-26, 2026-12-26 — https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html
