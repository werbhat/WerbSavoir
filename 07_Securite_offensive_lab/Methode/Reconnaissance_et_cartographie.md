---
id: SAV-07-004
titre: Reconnaissance et cartographie (lab)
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
  - titre: "Exploit Public-Facing Application (T1190)"
    organisme: MITRE ATT&CK
    version: "Enterprise, consultée le 2026-12-26"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1190/
  - titre: "Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2025-12-08
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Reconnaissance et cartographie (lab)

## L'essentiel en 3 lignes
- > **Cadre** : les techniques décrites ne doivent être mises en œuvre qu'en laboratoire isolé, sur des systèmes vous appartenant ou couverts par une autorisation écrite explicite. Accéder ou se maintenir sans droit dans un système de traitement automatisé de données est puni par le Code pénal [S3].
- La reconnaissance identifie les hôtes actifs, les ports ouverts et les services, sans les exploiter.
- `nmap` est l'outil de référence pour ce balayage, à utiliser uniquement sur un périmètre autorisé.

## Fonctionnement
La reconnaissance technique (« scanning ») balaie une plage d'adresses pour détecter les hôtes actifs (`nmap -sn`), puis les ports ouverts et les services associés sur chaque hôte (`nmap -sV`). Elle alimente la cartographie du système d'information testé, préalable à toute tentative d'exploitation [S1].
Dans l'attaque réelle, cette étape correspond à la technique MITRE ATT&CK T1190 (exploitation d'une application exposée), qui commence généralement par l'identification d'un service accessible et de sa version avant de rechercher une vulnérabilité connue [S2].

## Risques et attaques
- Balayage d'adresses hors périmètre autorisé, par erreur de plage réseau (norme).
- Balayage agressif (`-A`, nombreux threads) perturbant un service réel de production (recommandation).
- Confondre un service exposé par erreur de configuration avec une vulnérabilité exploitable sans vérification (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Vérifier la plage d'adresses avant tout balayage, contre le périmètre autorisé | Essentiel | Norme | [S3] |
| Utiliser un balayage mesuré (`-sV`, limitation de débit) en environnement sensible | Renforcé | Recommandation | [S1] |
| Confirmer la version détectée avant de rechercher une vulnérabilité associée | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : docker, nmap.

```bash
docker network create --internal reco
docker run -d --rm --name cible --network reco nginx:alpine
docker run --rm --network reco \
  $(docker build -q - <<'DOCKER'
FROM debian:stable-slim
RUN apt-get update -q && apt-get install -y -q nmap
DOCKER
) sh -c "nmap -sn cible; nmap -sV -p 1-1000 cible"
docker rm -f cible; docker network rm reco
```

Vérifié : `nmap -sn` confirme l'hôte actif et `nmap -sV` identifie le service HTTP et sa version (ex. nginx). Question : quelle différence entre un balayage `-sn` (découverte d'hôtes) et `-sV` (détection de version) ?

## Fiches liées
- [[Deroule_d_un_test_d_intrusion]]
- [[Exploitation_d_une_vulnerabilite_connue_en_lab]]
- [[Catalogue_Pentest_reconnaissance]]

## Sources
- [S1] *Technical Guide to Information Security Testing and Assessment (SP 800-115)*, NIST, version originale, 2008-09 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-115.pdf
- [S2] *Exploit Public-Facing Application (T1190)*, MITRE ATT&CK, version Enterprise, consultée le 2026-12-26, 2026-05-12 — https://attack.mitre.org/techniques/T1190/
- [S3] *Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
