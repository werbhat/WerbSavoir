---
id: SAV-02-003
titre: Journaux d'événements utiles sous Windows
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Windows
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)"
    organisme: ANSSI
    version: "1.0"
    date: 2022-07-18
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "4624 - An account was successfully logged on"
    organisme: Microsoft
    version: "page"
    date: 2021-09-07
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624
  - titre: "4625 - An account failed to log on"
    organisme: Microsoft
    version: "page"
    date: 2026-03-29
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625
  - titre: "4688 - A new process has been created"
    organisme: Microsoft
    version: "page"
    date: 2021-09-07
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688
  - titre: "4720 - A user account was created"
    organisme: Microsoft
    version: "page"
    date: 2021-09-07
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4720
  - titre: "1102 - The audit log was cleared"
    organisme: Microsoft
    version: "page"
    date: 2021-09-07
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-1102
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Journaux d'événements utiles sous Windows

## L'essentiel en 3 lignes
- La configuration d'audit **par défaut ne suffit pas** pour détecter ou analyser un incident [S1].
- Les événements se **centralisent** [S1].
- Sysmon apporte plus de détail sur les systèmes exposés [S1].

## Fonctionnement
Journaux principaux : Sécurité, Système, Application, et les journaux de PowerShell. La stratégie d'audit, déployée par GPO, détermine ce qui est écrit. Exemples d'identifiants couramment surveillés (avis) : 4624 (ouverture de session), 4625 (échec), 4720 (compte créé), 4688 (processus créé), 1102 (journal de sécurité effacé).

| Événement | Signification | Question à se poser (avis) |
|---|---|---|
| **4624** | Ouverture de session réussie [S3] | Compte, heure et origine habituels ? |
| **4625** | Échec d'ouverture de session [S4] | Un compte essayé souvent, ou beaucoup de comptes une fois ? |
| **4688** | Processus créé [S5] | Qui a lancé quoi, depuis quel programme ? |
| **4720** | Compte créé [S6] | Demande connue ? |
| **1102** | Journal de sécurité effacé [S7] | Presque jamais normal : à traiter tout de suite |

La ligne de commande n'apparaît dans 4688 que si le réglage correspondant est activé ; attention, elle peut contenir des mots de passe (avis).

## Risques et attaques
- Traces absentes faute d'audit activé [S1].
- Journal local trop petit : événements écrasés [S1].
- Effacement par un attaquant administrateur (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Compléter la stratégie d'audit par défaut (R6) | Renforcé | Recommandation | [S1] |
| Dimensionner stockage local et rétention (R5) | Essentiel | Recommandation | [S1] |
| Centraliser les événements (R9) | Renforcé | Recommandation | [S1] |
| Déployer Sysmon sur les systèmes à risque accru (R7) | Élevé | Recommandation | [S1] |
| Activer les journaux des composants les plus importants (mesure 36) | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Le choix de ces identifiants est un avis ; leur signification vient de la documentation de Microsoft [S3] à [S7].

## Exercice pratique en lab isolé
> Sur un poste de **test** ou le vôtre ; commandes PowerShell en lecture seule.

```powershell
Get-WinEvent -LogName System -MaxEvents 3
# Console ouverte en administrateur :
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4625} -MaxEvents 5 | Format-List TimeCreated, Message
```

1. Dans un événement 4625, trouvez le compte visé, l'adresse d'origine, le type d'ouverture de session et la raison de l'échec [S4].
2. Sans échec récent, la seconde commande répond qu'aucun événement ne correspond. Provoquez-en un en vous trompant de mot de passe au verrouillage.

La seconde commande demande des droits d'administrateur : elle n'a **pas été exécutée** lors de la rédaction.

## Fiches liées
- [[Journalisation_et_centralisation]]
- [[SIEM_et_cas_d_usage]]
- [[Securite_de_PowerShell]]
- [[Guide_CyberChef]]
- [[Catalogue_Services_taches_journaux]]
- [[PowerShell_filtrer_trier_regrouper]]

## Sources
- [S1] *Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)*, ANSSI, version 1.0, 2022-07-18 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *4624 - An account was successfully logged on*, Microsoft, version page, 2021-09-07 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624
- [S4] *4625 - An account failed to log on*, Microsoft, version page, 2026-03-29 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4625
- [S5] *4688 - A new process has been created*, Microsoft, version page, 2021-09-07 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688
- [S6] *4720 - A user account was created*, Microsoft, version page, 2021-09-07 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4720
- [S7] *1102 - The audit log was cleared*, Microsoft, version page, 2021-09-07 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-1102
