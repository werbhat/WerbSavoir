---
id: SAV-02-002
titre: Comptes locaux et LAPS
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Windows
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Windows LAPS overview"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Comptes locaux et LAPS

## L'essentiel en 3 lignes
- Un même mot de passe administrateur local partout permet de **rebondir** d'un poste à l'autre [S1].
- **Windows LAPS** le rend unique et le renouvelle automatiquement [S1].
- Les droits de lecture de ce mot de passe doivent être limités (avis).

## Fonctionnement
Windows LAPS gère le mot de passe d'un compte administrateur local et le sauvegarde dans Active Directory ou Microsoft Entra [S1]. La disponibilité dépend de la version de Windows ; certaines fonctions demandent Windows 11 24H2 ou Windows Server 2025 [S1].

## Risques et attaques
- Déplacement latéral avec un mot de passe local partagé [S1].
- Comptes locaux oubliés, jamais désactivés (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Diversifier et renouveler automatiquement les mots de passe des administrateurs locaux (R30) | Renforcé | Recommandation | [S2] |
| Utiliser Windows LAPS plutôt qu'un mot de passe commun | Essentiel | Recommandation | [S1] |
| Changer les éléments d'authentification par défaut (mesure 12) | Essentiel | Recommandation | [S3] |
| Restreindre et journaliser la lecture des mots de passe LAPS | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur un poste de **test** ou le vôtre ; commandes PowerShell en lecture seule.

```powershell
Get-LocalUser | Select-Object Name, Enabled, PasswordLastSet, LastLogon
Get-LocalGroupMember -SID S-1-5-32-544
```

1. Quels comptes locaux sont actifs sans raison ?
2. Depuis quand le mot de passe n'a-t-il pas changé ?

## Fiches liées
- [[Comptes_a_privileges]]
- [[Modele_d_administration_en_niveaux]]
- [[Durcissement_d_un_poste_Windows]]
- [[GPO_de_securite]]
- [[Catalogue_Comptes_et_sessions]]

## Sources
- [S1] *Windows LAPS overview*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
- [S2] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
- [S3] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
