---
id: SAV-13-053
titre: "KAPE - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Forensique
niveau: Renforcé
public: expert
statut: À vérifier
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "KAPE - Getting started"
    organisme: Eric Zimmerman, Kroll
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/2.-Getting-started.md
  - titre: "KAPE - Targets"
    organisme: Eric Zimmerman, Kroll
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/2.1-Targets.md
  - titre: "KAPE - Modules"
    organisme: Eric Zimmerman, Kroll
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/2.2-Modules.md
  - titre: "KAPE - Using KAPE"
    organisme: Eric Zimmerman, Kroll
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/3.-Using-KAPE.md
  - titre: "KAPE - Log files"
    organisme: Eric Zimmerman, Kroll
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/4.-Log-files.md
  - titre: "KAPE - Frequently asked questions"
    organisme: Eric Zimmerman, Kroll
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/50-Frequently-asked-questions.md
  - titre: "KapeFiles - KapeTriage.tkape"
    organisme: Projet KapeFiles
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeFiles/master/Targets/Compound/KapeTriage.tkape
  - titre: "KapeFiles - Prefetch.tkape"
    organisme: Projet KapeFiles
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/EricZimmerman/KapeFiles/master/Targets/Windows/Prefetch.tkape
---
<!-- WerbSavoir – Développé par @WerbHat -->
# KAPE : guide et aide-mémoire

## L'essentiel en 3 lignes
- KAPE **copie en quelques minutes** les traces utiles d'un Windows (cibles), puis lance les outils qui les lisent (modules).
- Commande type : `kape.exe --tsource C: --tdest E:\collecte\%m --target KapeTriage --vss --vhdx %m`.
- **Depuis le 1er janvier 2026, l'usage commercial n'est plus permis** (réseau d'un tiers, mission payée) [S6].

## Fonctionnement
### Deux temps
```text
disque ou image ──CIBLES (.tkape)──> copie des fichiers ──MODULES (.mkape)──> outils ──> CSV, à lire dans un tableur
```
| Notion | Réponse à | Exemple |
|---|---|---|
| **Cible** (*Target*) | Que copier ? | `EventLogs`, `RegistryHives`, `Prefetch` |
| **Module** | Que lancer dessus ? | `!EZParser`, `Hayabusa` |
| **Composé** (*Compound*) | Un groupe d'autres | `KapeTriage` |

Ce sont de simples fichiers YAML, publiés dans le dépôt KapeFiles. On les lit avant de les employer, et on écrit les siens.

### Pourquoi pas un simple copier-coller ?
| Obstacle | Ce que fait KAPE |
|---|---|
| Fichiers ouverts par Windows (registre, `$MFT`) | Seconde passe par **lecture directe du disque** |
| Dates modifiées par la copie | Dates d'origine conservées, notées dans le journal |
| Anciennes versions | Lecture des **clichés instantanés** (`--vss`) |
| Doublons entre clichés | Écartés par empreinte SHA-1 |
| Preuve de ce qui a été copié | Journal : chemin, taille, empreinte, dates |

### Triage ou image complète ?
| | Triage (KAPE) | Image du disque |
|---|---|---|
| Durée | Minutes | Heures |
| Volume | Quelques Go | Tout le disque |
| Espace libre, fichiers supprimés | Non | Oui |
| Usage | Comprendre **vite**, sur plusieurs machines | Preuve complète, procédure judiciaire |

Le triage ne remplace pas l'image quand une procédure est probable : [[Preservation_des_preuves]].

### Licence [S6]

**Légende** : ✅ autorisé ou conseillé · ⛔ interdit ou à éviter

| Usage | Permis |
|---|---|
| Administration publique | ✅ Oui, gratuit |
| Enseignement, recherche, usage interne d'une entreprise | ✅ Oui, gratuit |
| Chez un client, ou mission payée | ⛔ **Non**, depuis le 01/01/2026 |

Une équipe de prestataires doit donc prévoir un autre outil de collecte, par exemple [[Guide_Velociraptor|Velociraptor]].

## Aide-mémoire
### Préparer
| Étape | Commande |
|---|---|
| Conditions | Windows, droits **administrateur**, .NET 4.5.2 ou plus récent [S1] |
| Mettre à jour le programme | `Get-KAPEUpdate.ps1` |
| Mettre à jour cibles et modules | `kape.exe --sync` |
| Lister les cibles, les modules | `kape.exe --tlist .` · `kape.exe --mlist .` |
| Voir les programmes manquants | `kape.exe --mlist . --mdetail` |
| Construire une commande à la souris | `gkape.exe` |

KAPE **ne télécharge pas** les programmes des modules : c'est voulu, on doit savoir ce que l'on exécute.

### Options de collecte [S4]
| Option | Effet |
|---|---|
| `--tsource C:` | Lecteur à lire, ou chemin réseau |
| `--tdest E:\collecte\%m` | Destination ; `%m` = nom de la machine, `%d` = date |
| `--target A,B` | Une ou plusieurs cibles, sans espace |
| `--vss` | Lire aussi les clichés instantanés |
| `--vhdx nom`, `--zip nom` | Un seul fichier en sortie |
| `--zpw motdepasse` | Protéger l'archive |
| `--hex liste.txt` | Écarter des fichiers connus, par SHA-1 |
| `--tflush` | **Efface** la destination avant de commencer |

### Options d'analyse
| Option | Effet |
|---|---|
| `--msource`, `--mdest` | Entrée et sortie des modules |
| `--module !EZParser` | Modules à lancer |
| `--mef csv` | Format de sortie |
| `--mvars cle:valeur` | Variables pour un module |
| `--mflush` | **Efface** la sortie avant de commencer |

### Envoyer ailleurs
`--scs`, `--scp`, `--scu`, `--scpw` : serveur SFTP. Des options existent aussi pour S3 et Azure. Le mot de passe SFTP est retiré du journal de KAPE [S4], mais il reste visible dans la ligne de commande de la machine compromise : compte jetable, **en écriture seule**.

### Que contient `KapeTriage` ? [S7]
| Groupe | Ce qu'on y apprend |
|---|---|
| `EventLogs` | Connexions, services, PowerShell |
| `RegistryHives` | Démarrage automatique, comptes, clés USB |
| `FileSystem` (`$MFT`, `$J`) | Fichiers créés, renommés, supprimés |
| `EvidenceOfExecution` (Prefetch, Amcache…) | Programmes lancés |
| `ScheduledTasks`, `SRUM` | Tâches planifiées, réseau consommé par programme |
| `LNKFilesAndJumpLists`, `RecycleBin…` | Documents ouverts, corbeille |
| `PowerShellConsole` | Commandes tapées |
| `Antivirus`, `RemoteAdmin` | Alertes, prise de main à distance |

### Écrire une cible [S2] [S8]
```yaml
Description: Journaux de l'application interne
Author: Equipe securite
Version: 1.0
Id: 00000000-0000-0000-0000-000000000000   # a remplacer : kape.exe --guids
RecreateDirectories: true
Targets:
    -
        Name: Journaux Appli
        Category: ApplicationLogs
        Path: C:\ProgramData\Appli\logs\
        Recursive: true
        FileMask: '*.log'
```
| Champ | Règle |
|---|---|
| `Path` | Toujours écrit avec `C:` ; KAPE remplace le lecteur ; `*` accepté pour un dossier |
| `FileMask` | `*.log`, ou `regex:…` |
| `Id` | Unique |
| Dossier | `Targets\!Local` : épargné par `--sync` |

## Cas d'usage commentés
### Un poste suspect
1. Noter l'heure, l'état, l'utilisateur ; **ne pas éteindre**.
2. Copier d'abord la **mémoire** ([[Guide_Volatility_3]]) : elle disparaît la première.
3. Isoler du réseau, sauf si la collecte passe par lui.
4. Lancer KAPE depuis un disque externe **préparé avant**, vers ce même disque :
```bat
E:\KAPE\kape.exe --tsource C: --tdest E:\collecte\%m --target KapeTriage --vss --vhdx %m
```
5. Calculer l'empreinte du VHDX, la noter dans la chaîne de possession.
6. Analyser **sur une autre machine**, sur une copie :
```bat
kape.exe --msource D:\collecte --mdest D:\analyse --module !EZParser --mef csv
```

### Une image de disque
Monter l'image avec Arsenal Image Mounter ; la documentation déconseille FTK Imager et Dokan pour cet usage [S1]. Donner ensuite la lettre obtenue à `--tsource`.

### Vingt machines
Lancer KAPE à distance par l'outil de déploiement, avec une cible réduite et un envoi vers un serveur. Au-delà, un outil fait pour cela est plus simple.

### Lire les résultats
| Question | Fichier d'abord |
|---|---|
| Quel programme a tourné ? | Prefetch, Amcache |
| D'où vient ce fichier ? | `$MFT`, historique du navigateur |
| Qui s'est connecté ? | Journal *Security* : 4624, 4625 |
| Comment revient-il au démarrage ? | Registre `Run`, tâches, services |

Mettre tous les CSV dans une même chronologie, en **UTC**.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| KAPE refuse de démarrer | Pas administrateur | Console élevée |
| Module sans résultat | Programme absent | `--mlist . --mdetail`, dossier `Modules\bin` |
| Destination vidée | `--tflush` ou `--mflush` | Un dossier **neuf** par machine |
| Clichés non lus | Image montée avec un mauvais outil | Arsenal Image Mounter |
| Cible personnelle disparue | Rangée hors de `!Local`, puis `--sync` | `Targets\!Local` |
| Heures fausses | Heure locale et UTC mélangées | Tout en UTC |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Écrire sur le disque suspect** | Traces effacées | Programme et destination sur un disque externe |
| Disque externe compromis | Il passe d'une machine à l'autre | Un disque nettoyé par intervention |
| Collecte volée | Registre, comptes, documents | Chiffrement, accès limité, durée de conservation |
| Module exécuté sans lecture | Programme inconnu en administrateur | Lire le `.mkape`, vérifier l'origine |
| Données personnelles | Collecte excessive | Cibles limitées à la question posée ; prévenir le DPO |
| Effacement des traces par l'attaquant | Journaux vides | Journaux centralisés : [[Journalisation_et_centralisation]] |
| Usage hors licence | Litige | Vérifier le cadre avant la mission [S6] |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Licence vérifiée avant usage | Essentiel | Norme (contrat) | [S6] |
| Disque de collecte prêt et essayé avant l'incident | Essentiel | Avis | — |
| Rien d'écrit sur le disque de la machine étudiée | Essentiel | Avis | — |
| Journaux de KAPE gardés avec la collecte (`copylog`, `skiplog`, console) | Essentiel | Avis | [S5] |
| Empreinte de la collecte notée aussitôt | Essentiel | Avis | — |
| Mémoire copiée avant le disque | Renforcé | Avis | — |
| Cibles et modules relus et figés dans une version connue | Renforcé | Avis | [S1] |
| Entraînement annuel | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** **À VÉRIFIER** — KAPE se télécharge après un formulaire et l'acceptation d'une licence : il n'a **pas** été installé ni exécuté pour cette fiche. Options, cibles et journaux viennent de la documentation et du dépôt KapeFiles, lus le 27/12/2026. Les identifiants d'événements Windows cités ne viennent pas de ces sources.

## Exercice pratique en lab isolé
> Lab isolé uniquement : une machine virtuelle Windows de test, sans donnée réelle, et un second disque virtuel `E:`. **Exercice non exécuté.**

1. Sur la machine de test, laisser quelques traces :
```powershell
# traces.ps1 : gestes sans danger, faciles a retrouver
Copy-Item C:\Windows\System32\whoami.exe "$env:TEMP\marqueur_labo.exe"; & "$env:TEMP\marqueur_labo.exe"
Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Run -Name MarqueurLabo -Value "$env:TEMP\marqueur_labo.exe"
schtasks /create /tn MarqueurLabo /tr "$env:TEMP\marqueur_labo.exe" /sc daily /st 12:00
Remove-Item "$env:TEMP\marqueur_labo.exe"
```
2. Collecter vers `E:` avec `KapeTriage`.
3. Sur une autre machine, lancer `!EZParser`.
4. Retrouver `marqueur_labo` dans le plus de traces possible.
5. Nettoyer : `schtasks /delete /tn MarqueurLabo /f`, supprimer la valeur `Run`.

**Questions**
1. Le programme est supprimé. Quelles traces prouvent qu'il a existé ? Qu'il a tourné ?
2. Dans `copylog.csv`, que veut dire `DeferredCopy = True` ?
3. Pourquoi copier la mémoire avant de lancer KAPE ?
4. Un cabinet d'audit veut employer KAPE chez son client. Le peut-il ?

*Réponses :* 1. Existence : `$MFT`, `$J`, la valeur `Run`, la tâche planifiée ; exécution : Prefetch. 2. Le fichier était verrouillé et a été lu directement sur le disque [S5]. 3. Tout programme lancé, KAPE compris, remplace une partie de la mémoire. 4. Non : l'usage commercial est exclu depuis le 1er janvier 2026.

## Fiches liées
- [[Preservation_des_preuves]]
- [[Guide_Volatility_3]]
- [[Guide_Autopsy]]
- [[Guide_Sysinternals]]
- [[Journalisation_et_centralisation]]
- [[Guide_Velociraptor]]

## Sources
- [S1] *KAPE - Getting started*, Eric Zimmerman, Kroll, version documentation en ligne, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/2.-Getting-started.md
- [S2] *KAPE - Targets*, Eric Zimmerman, Kroll, version documentation en ligne, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/2.1-Targets.md
- [S3] *KAPE - Modules*, Eric Zimmerman, Kroll, version documentation en ligne, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/2.2-Modules.md
- [S4] *KAPE - Using KAPE*, Eric Zimmerman, Kroll, version documentation en ligne, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/3.-Using-KAPE.md
- [S5] *KAPE - Log files*, Eric Zimmerman, Kroll, version documentation en ligne, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/4.-Log-files.md
- [S6] *KAPE - Frequently asked questions*, Eric Zimmerman, Kroll, version documentation en ligne, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeDocs/master/Pages/50-Frequently-asked-questions.md
- [S7] *KapeFiles - KapeTriage.tkape*, Projet KapeFiles, version branche master, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeFiles/master/Targets/Compound/KapeTriage.tkape
- [S8] *KapeFiles - Prefetch.tkape*, Projet KapeFiles, version branche master, 2026-12-27 — https://raw.githubusercontent.com/EricZimmerman/KapeFiles/master/Targets/Windows/Prefetch.tkape
