---
id: SAV-07-003
titre: Déroulé d'un test d'intrusion
domaine: 07_Securite_offensive_lab
sous_domaine: Methode
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Technical Guide to Information Security Testing and Assessment (SP 800-115)"
    organisme: NIST
    version: "originale"
    date: 2008-09
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-115.pdf
  - titre: "Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2025-12-08
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Déroulé d'un test d'intrusion

## L'essentiel en 3 lignes
- > **Cadre** : les techniques décrites ne doivent être mises en œuvre qu'en laboratoire isolé, sur des systèmes vous appartenant ou couverts par une autorisation écrite explicite. Accéder ou se maintenir sans droit dans un système de traitement automatisé de données est puni par le Code pénal [S2].
- Un test d'intrusion suit une méthode en phases : planification, découverte, attaque, rapport [S1].
- Le test s'arrête au périmètre et aux techniques fixés par l'autorisation, jamais au-delà.

## Fonctionnement
Le guide NIST SP 800-115 décrit une méthodologie en quatre phases : planification (règles d'engagement, autorisation, périmètre), découverte (reconnaissance et identification des vulnérabilités, par analyse de l'information disponible et balayage technique), attaque (vérification des vulnérabilités, exploitation contrôlée, éventuellement élévation de privilèges, avec une boucle de retour vers la découverte à mesure que l'accès progresse), et rapport (consolidation des constats, des preuves et des recommandations) [S1].
Le guide distingue aussi les tests annoncés (« overt », menés avec la connaissance des équipes informatiques) et furtifs (« covert », qui examinent l'effet qu'un adversaire pourrait produire, dans des limites fixées à l'avance) [S1]. On parle aussi couramment de boîte noire, grise ou blanche selon l'information donnée au testeur (avis : usage du métier, pas ce guide).

## Risques et attaques
- Sortir du périmètre autorisé pendant la phase d'attaque, par exemple en pivotant vers un système non couvert (norme).
- Exploiter une vulnérabilité sans l'accord explicite quand l'autorisation le limite à la détection (recommandation).
- Ne pas documenter les actions au fil de l'eau, rendant le rapport final incomplet ou invérifiable (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Respecter strictement le périmètre et les techniques autorisés | Essentiel | Norme | [S2] |
| Tenir un journal : date et heure, testeur, système testeur, cible, outil, commande, commentaire | Renforcé | Recommandation | [S1] |
| Prévenir un contact d'urgence en cas d'impact inattendu sur le système testé | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : nmap.

```bash
# Reconnaissance (phase « découverte ») sur une cible de laboratoire, voir
# la fiche dédiée « Reconnaissance et cartographie (lab) » pour le détail.
echo "Cette fiche décrit la méthode ; l'exercice technique est dans la fiche suivante."
```

Question : dans quelle phase situe-t-on l'élévation de privilèges, et pourquoi le guide prévoit-il un retour vers la phase de découverte ?

## Fiches liées
- [[Cadre_legal_et_autorisations]]
- [[Reconnaissance_et_cartographie]]
- [[Rediger_un_rapport_de_test]]
- [[Catalogue_Pentest_reconnaissance]]

## Sources
- [S1] *Technical Guide to Information Security Testing and Assessment (SP 800-115)*, NIST, version originale, 2008-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-115.pdf
- [S2] *Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
