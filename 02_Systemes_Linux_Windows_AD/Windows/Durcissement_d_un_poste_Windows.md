---
id: SAV-02-001
titre: Durcissement d'un poste Windows
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Windows
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Windows security baselines"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines
  - titre: "BitLocker overview"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/
  - titre: "Attack surface reduction rules reference"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/defender-endpoint/attack-surface-reduction-rules-reference
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcissement d'un poste Windows

## L'essentiel en 3 lignes
- Durcir = réduire ce qui peut être attaqué et activer les protections intégrées.
- Partir d'un **niveau minimal commun** à tout le parc [S1].
- Microsoft publie des **lignes de base de sécurité** [S2].

## Fonctionnement
Socle : mises à jour, comptes sans droits d'administration au quotidien, pare-feu local, antivirus, chiffrement du disque (BitLocker [S3]), configuration issue d'une ligne de base [S2]. Les règles de **réduction de la surface d'attaque** de Defender bloquent des comportements fréquents des logiciels malveillants [S4].

## Risques et attaques
- Poste volé au disque non chiffré (avis).
- Utilisateur administrateur : tout programme lancé hérite de ses droits (avis).
- Supports amovibles piégés [S1].
- Parc hétérogène et postes oubliés [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Niveau de sécurité minimal sur tout le parc (mesure 14) | Essentiel | Recommandation | [S1] |
| Maîtriser les supports amovibles (mesure 15) | Essentiel | Recommandation | [S1] |
| Outil de gestion centralisée (mesure 16) | Renforcé | Recommandation | [S1] |
| Activer et configurer le pare-feu local (mesure 17) | Essentiel | Recommandation | [S1] |
| Appliquer une ligne de base de sécurité et documenter les écarts | Renforcé | Recommandation | [S2] |
| Chiffrer les disques des matériels susceptibles d'être perdus (BitLocker) | Essentiel | Recommandation | [S1] [S3] |
| Activer les règles de réduction de surface d'attaque, en audit d'abord | Renforcé | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur un poste de **test** ou le vôtre ; commandes PowerShell en lecture seule.

```powershell
Get-NetFirewallProfile | Select-Object Name, Enabled
Get-LocalGroupMember -SID S-1-5-32-544      # administrateurs locaux
Get-HotFix | Sort-Object InstalledOn | Select-Object -Last 5
```

1. Les trois profils de pare-feu sont-ils actifs ?
2. Qui est administrateur et pourquoi ?
3. De quand date le dernier correctif listé ?

## Fiches liées
- [[Comptes_locaux_et_LAPS]]
- [[Journaux_d_evenements_Windows]]
- [[Gestion_des_correctifs]]
- [[EDR_et_antivirus]]
- [[BitLocker]]
- [[GPO_de_securite]]
- [[Guide_Pare_feu_Windows]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Windows security baselines*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/device-management/windows-security-configuration-framework/windows-security-baselines
- [S3] *BitLocker overview*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/data-protection/bitlocker/
- [S4] *Attack surface reduction rules reference*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/defender-endpoint/attack-surface-reduction-rules-reference
