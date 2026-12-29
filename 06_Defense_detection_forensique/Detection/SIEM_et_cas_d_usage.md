---
id: SAV-06-002
titre: SIEM et cas d'usage
domaine: 06_Defense_detection_forensique
sous_domaine: Detection
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de sécurité pour l'architecture d'un système de journalisation (ANSSI-PA-012)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-01-28
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_architecture_systeme_journalisation.pdf
  - titre: "Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)"
    organisme: ANSSI
    version: "1.0"
    date: 2022-07-18
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
  - titre: "MITRE ATT&CK, tactiques Enterprise"
    organisme: MITRE
    version: "v20.2 (affichée à la consultation)"
    date: 2026-12-26
    url: https://attack.mitre.org/tactics/enterprise/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SIEM et cas d'usage

## L'essentiel en 3 lignes
- Un **SIEM** rassemble les événements et applique des **règles de détection**.
- Un **cas d'usage** décrit la menace visée, les journaux nécessaires, la règle et la réaction.
- Sans collecte fiable et sans personne pour traiter les alertes, il ne sert à rien (avis).

## Fonctionnement
Collecter, normaliser, corréler, alerter, puis enquêter. La collecte suit les principes de [[Journalisation_et_centralisation]] [S1]. Pour choisir les cas d'usage, on peut partir des techniques d'attaque recensées par ATT&CK [S3].

## Risques et attaques
- **Excès d'alertes** : les vraies se noient (avis).
- **Sources manquantes** : la règle ne peut pas se déclencher [S1].
- **SIEM compromis** : il contient des informations sensibles (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Collecter les événements de façon centralisée avant d'écrire des règles (R9) | Renforcé | Recommandation | [S1] |
| Collecter une sélection standard d'événements Windows (R13) | Renforcé | Recommandation | [S2] |
| Commencer par peu de cas d'usage, testés et documentés | Renforcé | Avis | — |
| Surveiller l'état des sources de collecte (R12) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : outils système Linux (`awk`). Journal **fictif** (adresses de documentation).

```bash
for i in 1 2 3 4 5 6; do echo "2026-01-01T10:00:0$i srv sshd: Failed password for root from 192.0.2.10"; done > auth.log
echo "2026-01-01T10:00:09 srv sshd: Accepted password for root from 192.0.2.10" >> auth.log
awk '/Failed password/{f[$NF]++} /Accepted password/{if (f[$NF]>=5) print "ALERTE: succès après",f[$NF],"échecs depuis",$NF}' auth.log
```

1. Quelle menace cette règle détecte-t-elle ? Quels faux positifs possibles ?
2. Ajoutez une fenêtre de temps et écrivez la conduite à tenir.

## Fiches liées
- [[Regles_Sigma]]
- [[Journalisation_et_centralisation]]
- [[MITRE_ATT_CK]]
- [[Gestion_d_un_incident]]
- [[Guide_Graylog]]
- [[Guide_Microsoft_Sentinel]]

## Sources
- [S1] *Recommandations de sécurité pour l'architecture d'un système de journalisation (ANSSI-PA-012)*, ANSSI, version 2.0, 2022-01-28 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_architecture_systeme_journalisation.pdf
- [S2] *Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)*, ANSSI, version 1.0, 2022-07-18 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
- [S3] *MITRE ATT&CK, tactiques Enterprise*, MITRE, version v20.2 (affichée à la consultation), 2026-12-26 — https://attack.mitre.org/tactics/enterprise/
