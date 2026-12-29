---
id: SAV-03-001
titre: Bases de PowerShell pour l'administration
domaine: 03_Scripts_et_code
sous_domaine: PowerShell
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "about_Execution_Policies"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bases de PowerShell pour l'administration

## L'essentiel en 3 lignes
- PowerShell manipule des **objets**, pas du texte.
- Les commandes se nomment `Verbe-Nom` ; `Get-Help`, `Get-Command`, `Get-Member` aident à découvrir.
- La **stratégie d'exécution** n'est pas une barrière de sécurité [S1].

## Fonctionnement
Le pipeline `|` passe des objets : `Get-Service | Where-Object Status -eq 'Running' | Select-Object Name`. Les scripts `.ps1` sont soumis à une stratégie d'exécution (par exemple `RemoteSigned`, `AllSigned`) [S1].

## Risques et attaques
- Script copié d'Internet et exécuté sans lecture (avis).
- Croire que la stratégie d'exécution empêche un attaquant : elle se contourne [S1].
- Exécution en administrateur par habitude (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Lire un script avant de l'exécuter, et préférer `-WhatIf` pour les actions | Essentiel | Avis | — |
| Utiliser une stratégie d'exécution comme garde-fou, pas comme protection | Essentiel | Recommandation | [S1] |
| Signer les scripts d'administration diffusés (`AllSigned`) | Renforcé | Avis | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Commandes en lecture seule.

```powershell
Get-Help Get-Service -Examples
Get-Service | Where-Object Status -eq 'Running' | Select-Object -First 3 Name
Get-Service | Get-Member | Select-Object -First 10
Get-ExecutionPolicy -List
```

1. Quelle différence entre filtrer des objets et chercher du texte ?

## Fiches liées
- [[Securite_de_PowerShell]]
- [[Journaux_d_evenements_Windows]]
- [[Catalogue_Systeme_et_processus]]
- [[PowerShell_pipeline_et_objets]]

## Sources
- [S1] *about_Execution_Policies*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
