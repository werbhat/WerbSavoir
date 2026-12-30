---
id: SAV-07-002
titre: Monter un laboratoire isolé
domaine: 07_Securite_offensive_lab
sous_domaine: Cadre
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Code pénal, chapitre III - Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2025-12-08
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Monter un laboratoire isolé

## L'essentiel en 3 lignes
- > **Cadre** : les techniques décrites ne doivent être mises en œuvre qu'en laboratoire isolé, sur des systèmes vous appartenant ou couverts par une autorisation écrite explicite. Accéder ou se maintenir sans droit dans un système de traitement automatisé de données est puni par le Code pénal [S1].
- Un laboratoire isolé est un réseau sans aucune route vers Internet ni vers le réseau réel de l'entité.
- Des conteneurs ou machines virtuelles jetables évitent de laisser des traces sur le poste de l'opérateur.

## Fonctionnement
Un laboratoire isolé combine : un hyperviseur ou un moteur de conteneurs (Docker, VirtualBox, etc.), un réseau virtuel sans passerelle vers l'extérieur (`--internal` sous Docker, réseau « host-only » en virtualisation), et des machines cibles jetables, réinitialisées après chaque exercice.
Isoler le réseau empêche qu'une attaque testée (scan, exploitation) n'atteigne par erreur un système réel ou Internet. Les machines doivent être détruites ou réinitialisées après usage pour ne pas laisser de configuration vulnérable active.

## Risques et attaques
- Réseau de laboratoire relié par erreur à Internet ou au réseau de production (avis).
- Images ou machines laissées actives après l'exercice, oubliées puis exposées (avis).
- Informations ou journaux du laboratoire réutilisés dans un rapport réel sans anonymisation (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau virtuel sans route vers Internet ni vers le réseau réel | Essentiel | Recommandation | — |
| Machines ou conteneurs jetables, détruits après l'exercice | Essentiel | Recommandation | — |
| Aucune cible réelle ni adresse publique dans les exercices | Essentiel | Norme | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : docker.

```bash
# Réseau Docker interne, sans passerelle vers l'extérieur :
docker network create --internal labo
docker run -d --rm --name cible --network labo nginx:alpine
docker run --rm --network labo nginx:alpine \
  curl -s -o /dev/null -w '%{http_code}\n' http://cible
# Depuis le conteneur, tenter de joindre Internet doit échouer :
docker run --rm --network labo nginx:alpine curl -s -m 5 -o /dev/null https://example.org || echo "bloqué"
# Témoin : la même commande sur le réseau normal doit réussir (sinon le test ne prouve rien) :
docker run --rm nginx:alpine curl -s -m 10 -o /dev/null -w '%{http_code}\n' https://example.org
docker rm -f cible; docker network rm labo
```

Vérifié : le conteneur « cible » répond (code 200) sur le réseau interne, la tentative vers un site externe échoue, et le témoin sur le réseau normal répond 200 : c'est donc bien le réseau `--internal` qui bloque. Question : pourquoi faut-il détruire les conteneurs après l'exercice plutôt que les réutiliser ?

## Fiches liées
- [[Cadre_legal_et_autorisations]]
- [[Securite_des_hyperviseurs]]
- [[Docker_bonnes_pratiques]]

## Sources
- [S1] *Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
