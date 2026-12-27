---
id: SAV-07-001
titre: Cadre légal et autorisations d'un test
domaine: 07_Securite_offensive_lab
sous_domaine: Cadre
niveau: Essentiel
public: débutant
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
# Cadre légal et autorisations d'un test

## L'essentiel en 3 lignes
- > **Cadre** : les techniques décrites ne doivent être mises en œuvre qu'en laboratoire isolé, sur des systèmes vous appartenant ou couverts par une autorisation écrite explicite. Accéder ou se maintenir sans droit dans un système de traitement automatisé de données est puni par le Code pénal [S1].
- Un test d'intrusion sans autorisation écrite préalable est une infraction pénale, quelle que soit l'intention.
- L'autorisation (ou « règles d'engagement ») doit fixer le périmètre, les dates, les techniques permises et un contact d'urgence [S2].

## Fonctionnement
Le code pénal réprime, dans son chapitre « des atteintes aux systèmes de traitement automatisé de données » (STAD), l'accès ou le maintien frauduleux (article 323-1 : jusqu'à 3 ans d'emprisonnement et 100 000 € d'amende, 5 ans et 150 000 € en cas d'altération de données ou du système, 7 ans et 300 000 € pour un système de données personnelles de l'État), l'entrave au fonctionnement (article 323-2 : 5 ans et 150 000 €), l'introduction, l'extraction, la modification ou la suppression frauduleuse de données (article 323-3 : 5 ans et 150 000 €), ainsi que la mise à disposition d'outils spécialement conçus pour ces infractions (article 323-3-1), sauf motif légitime (notamment la recherche ou la sécurité informatique) [S1].
Un test d'intrusion légal repose donc sur une autorisation écrite préalable (lettre de mission, règles d'engagement) signée par une personne habilitée à engager le propriétaire du système, précisant le périmètre exact (adresses, applications, horaires), les techniques autorisées ou exclues, et les personnes à prévenir en cas d'incident [S2].

## Risques et attaques
- Tester un système sans autorisation écrite, même « pour aider » : délit pénal, quelle que soit l'intention (norme).
- Dépasser le périmètre autorisé (adresse IP, application) non couvert par l'autorisation (norme).
- Autorisation orale ou informelle, non opposable en cas de litige (avis).
- Oublier de prévenir les équipes de supervision, qui peuvent déclencher une réponse à incident réelle (recommandation).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Autorisation écrite signée avant tout test, avec périmètre et dates précis | Essentiel | Norme | [S1] |
| Rédiger des règles d'engagement (contacts, techniques permises, horaires) | Essentiel | Recommandation | [S2] |
| Ne jamais tester un système réel sans ce cadre : utiliser un laboratoire isolé | Essentiel | Recommandation | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (fiche de méthode, pas d'exercice technique).

```bash
# Pas de commande : cette fiche est un rappel du cadre légal, préalable à toute
# autre fiche de ce dossier.
```

Question : que contient une autorisation écrite minimale pour un test d'intrusion ? Citer trois éléments.

## Fiches liées
- [[Monter_un_laboratoire_isole]]
- [[Deroule_d_un_test_d_intrusion]]
- [[Comptes_a_privileges]]

## Sources
- [S1] *Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
- [S2] *Technical Guide to Information Security Testing and Assessment (SP 800-115)*, NIST, version originale, 2008-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-115.pdf
