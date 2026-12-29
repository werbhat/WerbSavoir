---
id: SAV-03-002
titre: Sécurité de PowerShell
domaine: 03_Scripts_et_code
sous_domaine: PowerShell
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "about_Logging_Windows"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows
  - titre: "about_Language_Modes"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_modes
  - titre: "about_Execution_Policies"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sécurité de PowerShell

## L'essentiel en 3 lignes
- Activer la **journalisation des blocs de script** [S1].
- Le **mode de langage contraint** limite ce qu'un script peut faire, avec un contrôle d'application [S2].
- La stratégie d'exécution seule ne protège pas [S3].

## Fonctionnement
- *Module logging* enregistre l'exécution des commandes des modules choisis ; *script block logging* enregistre le contenu des blocs traités [S1].
- *ConstrainedLanguage* s'applique automatiquement sous une stratégie de contrôle d'application (AppLocker, App Control) [S2].
- La stratégie d'exécution (`AllSigned`, `RemoteSigned`) **n'est pas une frontière de sécurité** selon Microsoft [S3] ; pour signer vos scripts, voir [[Signer_des_scripts_PowerShell]].
- Un bloc journalisé peut contenir un **secret** écrit dans le script : limitez l'accès au journal (avis).

## Risques et attaques
- Scripts malveillants exécutés en mémoire, sans fichier (avis).
- Secrets écrits dans les journaux de blocs de script : protéger ces journaux (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer la journalisation des blocs de script | Renforcé | Recommandation | [S1] |
| Centraliser ces journaux | Renforcé | Avis | [S1] |
| Appliquer un contrôle d'application qui impose le langage contraint | Élevé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur un poste de test.

```powershell
$ExecutionContext.SessionState.LanguageMode     # FullLanguage sans contrôle d'application
```

1. Activez la journalisation des blocs de script par stratégie locale, exécutez `Get-Date`, puis retrouvez l'événement dans le journal PowerShell opérationnel.
2. L'activation passe par la GPO *Activer la journalisation des blocs de scripts PowerShell* ou par la valeur de registre `EnableScriptBlockLogging` ; les blocs apparaissent dans l'événement **4104** [S1].
3. La journalisation n'a **pas été activée** lors de la rédaction (droits d'administrateur nécessaires) : cette étape est décrite d'après la documentation.

## Fiches liées
- [[Bases_de_PowerShell]]
- [[Journaux_d_evenements_Windows]]
- [[EDR_et_antivirus]]
- [[PowerShell_pipeline_et_objets]]
- [[PowerShell_variables_boucles_fonctions]]
- [[PowerShell_erreurs_et_debogage]]

## Sources
- [S1] *about_Logging_Windows*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows
- [S2] *about_Language_Modes*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_language_modes
- [S3] *about_Execution_Policies*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_execution_policies
