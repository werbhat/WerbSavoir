---
id: SAV-07-005
titre: Rédiger un rapport de test
domaine: 07_Securite_offensive_lab
sous_domaine: Methode
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2025-12-08
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
  - titre: "Technical Guide to Information Security Testing and Assessment (SP 800-115)"
    organisme: NIST
    version: "originale"
    date: 2008-09
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-115.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Rédiger un rapport de test

## L'essentiel en 3 lignes
- > **Cadre** : les techniques décrites ne doivent être mises en œuvre qu'en laboratoire isolé, sur des systèmes vous appartenant ou couverts par une autorisation écrite explicite. Accéder ou se maintenir sans droit dans un système de traitement automatisé de données est puni par le Code pénal [S1].
- Un rapport de test d'intrusion doit permettre à un tiers de rejouer et de corriger chaque constat.
- Chaque constat associe une preuve, une gravité et une recommandation de correction [S2].

## Fonctionnement
Le guide NIST SP 800-115 situe le rapport en fin de méthodologie : il consolide les constats de la phase d'attaque, évalue leur impact et propose des actions de correction, en distinguant l'atténuation immédiate (contournement rapide) de la remédiation (correction durable de la cause) [S2].
Un rapport utile comprend généralement : un résumé à destination de la direction (sans jargon), le périmètre et la méthode suivie, la liste des constats avec preuve reproductible et niveau de gravité, et des recommandations priorisées.

## Risques et attaques
- Rapport sans preuve reproductible : le constat ne peut être vérifié ni corrigé avec certitude (avis).
- Gravité surestimée ou sous-estimée par manque de contexte métier (avis).
- Diffusion du rapport sans protection, alors qu'il décrit des vulnérabilités réelles (recommandation).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Chaque constat accompagné d'une preuve reproductible et d'une gravité justifiée | Renforcé | Recommandation | [S2] |
| Résumé en langage clair pour la direction, détails techniques en annexe | Renforcé | Recommandation | [S2] |
| Chiffrer le rapport et les données du test, et limiter leur accès aux personnes concernées | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (exercice rédactionnel, à partir des constats des fiches précédentes).

```bash
# Pas de commande : reprendre les résultats de reconnaissance et d'exploitation
# obtenus dans les fiches précédentes pour rédiger un constat complet.
```

Exercice : à partir du constat « nginx atteignable sur le port 80 en laboratoire », rédiger un constat complet (preuve, gravité, recommandation) en trois phrases.

## Fiches liées
- [[Deroule_d_un_test_d_intrusion]]
- [[Exploitation_d_une_vulnerabilite_connue_en_lab]]
- [[Elevation_de_privileges_en_lab]]

## Sources
- [S1] *Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
- [S2] *Technical Guide to Information Security Testing and Assessment (SP 800-115)*, NIST, version originale, 2008-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-115.pdf
