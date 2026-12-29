---
id: SAV-04-001
titre: Mots de passe et phrases de passe
domaine: 04_Identites_et_acces
sous_domaine: Authentification
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "SP 800-63B-4 - Authentication and Authenticator Management"
    organisme: NIST
    version: "Rev. 4"
    date: 2025-07
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Mots de passe et phrases de passe

## L'essentiel en 3 lignes
- La **longueur** compte plus que la complexité [S1].
- Un mot de passe **différent** pour chaque service [S1].
- Pour les comptes sensibles, ajouter un second facteur [S1].

## Fonctionnement
Une **phrase de passe** est un mot de passe long fait de plusieurs mots. Le serveur ne doit jamais stocker le mot de passe en clair : il conserve une empreinte calculée avec un **sel** aléatoire et une fonction lente et gourmande en mémoire [S1].

Longueurs minimales données **en exemple** par l'ANSSI (jeu de 90 caractères), selon la sensibilité [S1] :

| Sensibilité | Longueur minimale |
|---|---|
| Faible à moyen | 9 à 11 caractères |
| Moyen à fort | 12 à 14 caractères |
| Fort à très fort | au moins 15 caractères |

**Position différente du NIST** [S2] : au moins **15** caractères si le mot de passe est le seul facteur, au moins 8 s'il fait partie d'une authentification multifacteur ; pas de règle de composition ni de changement périodique imposés.

## Risques et attaques
- **Devinette et essais automatisés** sur les mots de passe courts [S1].
- **Réutilisation** : une fuite sur un site ouvre les autres comptes [S1].
- **Hameçonnage** : un mot de passe n'y résiste pas [S2].
- **Stockage faible** côté service : empreintes cassables après une fuite [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Fixer une longueur minimale adaptée à la sensibilité, sans maximum bas (R21, R22) | Essentiel | Recommandation | [S1] |
| Ne pas imposer d'expiration par défaut sur les comptes non sensibles (R24) | Essentiel | Recommandation | [S1] |
| Imposer une expiration sur les comptes à privilèges (R25) ; le NIST refuse l'expiration périodique | Renforcé | Recommandation | [S1] [S2] |
| Refuser les mots de passe connus ou faibles à la création (R27) | Essentiel | Recommandation | [S1] [S2] |
| Stocker avec un sel d'au moins 128 bits et une fonction résistante en mémoire (R28, R29) | Essentiel | Recommandation | [S1] |
| Limiter le nombre de tentatives (R10) | Essentiel | Recommandation | [S1] |
| Changer les mots de passe par défaut (R38, mesure 12) | Essentiel | Recommandation | [S1] [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`.

```bash
python3 - <<'P'
import hashlib, os
mdp = b"correct cheval batterie agrafe"
for _ in range(2):
    sel = os.urandom(16)
    print(sel.hex(), hashlib.scrypt(mdp, salt=sel, n=2**14, r=8, p=1).hex()[:32])
P
```

1. Le même mot de passe donne-t-il la même empreinte ? Pourquoi est-ce important ?
2. N'utilisez jamais un de vos vrais mots de passe dans un exercice.

## Fiches liées
- [[Authentification_multifacteur]]
- [[Gestionnaire_de_mots_de_passe]]
- [[Fonctions_de_hachage]]
- [[Catalogue_Pentest_AD_et_mots_de_passe]]

## Sources
- [S1] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S2] *SP 800-63B-4 - Authentication and Authenticator Management*, NIST, version Rev. 4, 2025-07 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
