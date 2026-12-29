---
id: SAV-13-049
titre: "Pare-feu Windows - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Pare_feu
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Windows Firewall overview"
    organisme: Microsoft
    version: "17/11/2026"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/
  - titre: "Windows Firewall rules"
    organisme: Microsoft
    version: "06/06/2025"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules
  - titre: "Manage Windows Firewall with the command line"
    organisme: Microsoft
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-with-command-line
  - titre: "Configure Windows Firewall logging"
    organisme: Microsoft
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-logging
  - titre: "New-NetFirewallRule"
    organisme: Microsoft
    version: "Windows Server 2025"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netfirewallrule?view=windowsserver2025-ps
  - titre: "Windows Firewall dynamic keywords"
    organisme: Microsoft
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/dynamic-keywords
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Pare-feu Windows : guide et aide-mémoire

## L'essentiel en 3 lignes
- Il est actif d'origine : il bloque ce qui **entre** sans avoir été demandé, et laisse tout **sortir** [S1].
- Une règle de **blocage** l'emporte toujours sur une règle d'autorisation, quel que soit l'ordre [S2].
- Ne jamais arrêter le service `MpsSvc` : Microsoft ne prend pas ce cas en charge [S1]. Corriger la règle, pas le pare-feu.

## Fonctionnement
### Les trois profils [S1]
| Profil | Quand | Réglage |
|---|---|---|
| **Domaine** | Un contrôleur de domaine est joignable | Automatique, impossible à choisir à la main |
| **Privé** | Réseau de confiance choisi par un administrateur | `Set-NetConnectionProfile` |
| **Public** | Tout réseau inconnu ; valeur par défaut | Le plus strict |

Une règle vaut pour un ou plusieurs profils. Un portable change donc de protection en changeant de réseau : **tester dans chaque cas**.

### Qui gagne ? [S2]
| Rang | Règle |
|---|---|
| 1 | Un **blocage** explicite |
| 2 | Une **autorisation** explicite, la plus précise d'abord |
| 3 | Le comportement par défaut du profil |

Il n'y a **pas d'ordre** à choisir, contrairement à iptables ou à UFW. Conséquence : on ne peut pas « bloquer tout le monde sauf un » avec une règle de blocage et une d'autorisation. On autorise **un seul**, et le défaut bloque les autres.

### D'où viennent les règles
| Origine | Où la voir |
|---|---|
| Windows et ses rôles | Groupes prédéfinis (« Bureau à distance ») |
| Installation d'un logiciel | Règles au nom du programme |
| Réponse de l'utilisateur à la fenêtre d'alerte | Règles créées par paires, TCP et UDP |
| **Stratégie de groupe** ou Intune | Non modifiables sur place |

La fenêtre d'alerte est piégeuse : si la personne **n'est pas** administratrice, des règles de **blocage** sont créées, quelle que soit sa réponse [S2].

### Fusion des règles locales
Par stratégie, on peut refuser que les règles locales s'ajoutent à celles de l'entreprise (`AllowLocalPolicyMerge`). C'est plus sûr, mais toute application a alors besoin d'une règle déployée [S2].

## Aide-mémoire
### Voir (PowerShell)
| Commande | Effet |
|---|---|
| `Get-NetConnectionProfile` | Profil actif de chaque carte |
| `Get-NetFirewallProfile \| Format-Table Name, Enabled, DefaultInboundAction, LogBlocked` | État des trois profils |
| `Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow` | Ce qui peut entrer |
| `Get-NetFirewallRule -PolicyStore ActiveStore` | Règles réellement appliquées, stratégies comprises |
| `Get-NetTCPConnection -State Listen` | Ports à l'écoute |
| `Test-NetConnection srv1 -Port 443` | Le port répond-il ? À lancer depuis **l'autre** machine |
| `wf.msc` | Console graphique complète |

`NotConfigured` pour l'action par défaut veut dire : comportement d'origine, donc blocage en entrée et autorisation en sortie.

**Une règle n'affiche ni ports ni adresses** : ils sont dans des objets séparés, les filtres [S3].
```powershell
# Toutes les entrées autorisées, avec port, adresse et programme (session administrateur)
Get-NetFirewallRule -Enabled True -Direction Inbound -Action Allow | ForEach-Object {
  [pscustomobject]@{
    Regle     = $_.DisplayName
    Profil    = $_.Profile
    Port      = ($_ | Get-NetFirewallPortFilter).LocalPort -join ','
    Depuis    = ($_ | Get-NetFirewallAddressFilter).RemoteAddress -join ','
    Programme = ($_ | Get-NetFirewallApplicationFilter).Program }
} | Sort-Object Port | Format-Table -AutoSize
```

### Agir [S3] [S5]
| Besoin | Commande |
|---|---|
| Ouvrir un port à un réseau | `New-NetFirewallRule -DisplayName "Appli 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress 192.0.2.0/24 -Profile Domain -Action Allow` |
| Autoriser un programme | `New-NetFirewallRule -DisplayName "Agent" -Direction Inbound -Program "C:\Outils\agent.exe" -Action Allow` |
| Bloquer une sortie | `New-NetFirewallRule -DisplayName "mshta sans reseau" -Direction Outbound -Program "C:\Windows\System32\mshta.exe" -Action Block` |
| Changer l'adresse admise | `Set-NetFirewallRule -DisplayName "Appli 8080" -RemoteAddress 192.0.2.10` |
| Suspendre une règle | `Disable-NetFirewallRule -DisplayName "Appli 8080"` |
| Supprimer | `Remove-NetFirewallRule -DisplayName "Appli 8080"` |
| **Voir sans faire** | Ajouter `-WhatIf` |
| Écrire dans une stratégie de groupe | Ajouter `-PolicyStore "example.org\NomDeLaGPO"` |

`Remove-NetFirewallRule` **sans critère supprime toutes les règles**. Toujours essayer avec `-WhatIf`.

### Les groupes prédéfinis changent avec la langue
```powershell
Enable-NetFirewallRule -DisplayGroup "Remote Desktop"             # Windows en anglais
Enable-NetFirewallRule -DisplayGroup "Bureau à distance"          # Windows en français
Enable-NetFirewallRule -Group "@FirewallAPI.dll,-28752"           # partout
```
Dans un script, employer la troisième forme. Pour trouver l'identifiant d'un groupe : `Get-NetFirewallRule -DisplayGroup "…" | Select-Object -First 1 Group`.

### Équivalents `netsh`
| Commande | Effet |
|---|---|
| `netsh advfirewall show allprofiles` | État |
| `netsh advfirewall set allprofiles state on` | Activer |
| `netsh advfirewall firewall show rule name=all` | Toutes les règles |
| `netsh advfirewall export C:\sauv\parefeu.wfw` | **Sauvegarder** |
| `netsh advfirewall import C:\sauv\parefeu.wfw` | Restaurer (remplace tout) |

### Journal [S4]
```powershell
Set-NetFirewallProfile -All -LogBlocked True -LogAllowed False -LogMaxSizeKilobytes 16384
Get-Content C:\Windows\System32\LogFiles\Firewall\pfirewall.log -Tail 20 -Wait
```
Le journal des blocages est **éteint** d'origine, avec 4 096 Ko au plus. Lecture d'une ligne :
```text
2026-12-27 10:15:02 DROP TCP 198.51.100.7 192.0.2.20 51544 3389 52 S … RECEIVE
date       heure    action proto source      destination  port  port visé       sens
```

## Cas d'usage commentés
### Un poste de travail
| Réglage | Valeur |
|---|---|
| Trois profils | Actifs, blocage en entrée |
| Notifications | Désactivées : règles déployées à l'avance |
| Règles locales | Non fusionnées, si le parc est bien connu |
| SMB (445), RDP (3389), WinRM (5985) en entrée | Seulement depuis les postes d'administration |

Bloquer SMB **entre postes de travail** est l'une des mesures les plus rentables : un rançongiciel se déplace beaucoup par ce chemin. Un poste n'a presque jamais besoin d'être joint par un autre poste.

### Un serveur
1. Lister ce qui écoute : `Get-NetTCPConnection -State Listen`.
2. Pour chaque port : qui doit l'atteindre ? Sinon, arrêter le service.
3. Administration (RDP, WinRM) : `-RemoteAddress` limité au réseau d'administration.
4. Documenter chaque règle : nom, raison, date dans `-Description`.

### Limiter les sorties d'outils détournés
`mshta.exe`, `wscript.exe`, `cscript.exe`, `regsvr32.exe` ou `rundll32.exe` servent souvent à télécharger une charge. Les bloquer **en sortie** gêne peu et casse beaucoup d'attaques. À essayer sur un groupe pilote : une application interne peut en dépendre.

### « L'application ne marche pas »
1. Le service écoute-t-il ? Sur `0.0.0.0` ou seulement `127.0.0.1` ?
2. Quel profil est actif ? Une règle « Domaine » ne sert à rien en « Public ».
3. Existe-t-il une règle de **blocage** au nom du programme ? La supprimer.
4. Activer `LogBlocked`, reproduire, lire le journal.
5. Regarder aussi **l'autre** machine et le pare-feu du réseau.

Désactiver le pare-feu « pour voir » apprend peu, et il reste souvent désactivé.

### Des noms plutôt que des adresses
Les **mots-clés dynamiques** acceptent des noms (`*.example.org`) dans les règles de sortie. Limites [S6] : la règle dépend des réponses DNS vues par le poste ; elle ne marche pas avec un proxy ni avec certains DNS chiffrés.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Règle d'autorisation sans effet | Une règle de blocage existe | Chercher `-Action Block -Enabled True` |
| `Aucun objet … DisplayGroup` | Nom de groupe dans une autre langue | `-Group "@FirewallAPI.dll,…"` |
| `Accès refusé` sur les filtres | Session non élevée | Ouvrir PowerShell en administrateur |
| Règle impossible à modifier | Elle vient d'une stratégie | Modifier la GPO ou Intune |
| Règle qui ne marche qu'au bureau | Mauvais profil | `Get-NetConnectionProfile` |
| `C:\*\appli.exe` refusé ou sans effet | Jokers non pris en charge dans les chemins | Chemin complet [S2] |
| Accès perdu à un serveur distant | RDP bloqué par sa propre règle | Console ; sauvegarder avant (`netsh … export`) |
| Menu Démarrer ou installations en panne | Service `MpsSvc` arrêté | Le remettre ; couper les **profils** si nécessaire |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Pare-feu coupé par un programme malveillant | Machine ouverte | Stratégie de groupe, alerte sur le changement d'état |
| Règle ajoutée par un attaquant | Porte dérobée discrète | Journal des changements, comparaison régulière |
| Règle liée à un programme remplaçable | Un autre programme prend sa place | Dossier non modifiable par les utilisateurs |
| Profil **Privé** sur un réseau public | Partages visibles à l'hôtel | Profil imposé par stratégie |
| Sorties libres | Vol de données, commande à distance | Blocages ciblés, proxy |
| Règles « Any » d'anciens logiciels | Ports ouverts à tous | Revue : `RemoteAddress = Any` |
| Administrateur local | Peut tout changer | Retirer ce droit : [[Durcissement_d_un_poste_Windows]] |

Événements à surveiller dans *Microsoft-Windows-Windows Firewall With Advanced Security/Firewall* : règle ajoutée, modifiée ou supprimée.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Pare-feu actif sur les trois profils | Essentiel | Recommandation | [S1] |
| Blocage par défaut en entrée conservé | Essentiel | Recommandation | [S2] |
| Service `MpsSvc` jamais arrêté | Essentiel | Recommandation | [S1] |
| Règles aussi précises que possible, avec leur raison | Essentiel | Recommandation | [S2] |
| Administration (RDP, WinRM, SMB) limitée à des adresses | Essentiel | Avis | — |
| Notifications désactivées et règles déployées à l'avance | Renforcé | Recommandation | [S2] |
| Journal des blocages activé et centralisé | Renforcé | Avis | [S4] |
| Règles locales non fusionnées | Renforcé | Recommandation | [S2] |
| Sorties bloquées par défaut, avec inventaire des applications | Élevé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** Microsoft conseille de laisser les sorties ouvertes dans la plupart des cas, et réserve le blocage aux environnements très sensibles [S2].

**À VÉRIFIER** — l'exercice ci-dessous n'a **pas** été exécuté en entier. Ont été essayés sur un Windows 11 en français : les commandes de lecture, la création de règles avec `-WhatIf`, et le comportement des noms de groupes. La création réelle, le journal et la priorité du blocage restent à confirmer en laboratoire.

## Exercice pratique en lab isolé
> Lab isolé uniquement : une machine virtuelle Windows de test, avec un **instantané** pris avant, et une seconde machine sur le même réseau interne. Session administrateur.

**`parefeu.ps1`**
```powershell
# parefeu.ps1 : à lancer sur la machine de test
$sauv = "$env:TEMP\parefeu.wfw"; netsh advfirewall export $sauv | Out-Null
Set-NetFirewallProfile -All -Enabled True -DefaultInboundAction Block -LogBlocked True -LogMaxSizeKilobytes 16384
# un petit service sur 8080
$s = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, 8080); $s.Start()
Read-Host "1. Depuis l'autre machine : Test-NetConnection <adresse> -Port 8080. Puis Entree"
New-NetFirewallRule -DisplayName "Labo 8080" -Direction Inbound -Protocol TCP -LocalPort 8080 -RemoteAddress LocalSubnet -Action Allow | Out-Null
Read-Host "2. Meme essai. Puis Entree"
New-NetFirewallRule -DisplayName "Labo 8080 blocage" -Direction Inbound -Protocol TCP -LocalPort 8080 -Action Block | Out-Null
Read-Host "3. Meme essai. Puis Entree"
Get-Content "$env:SystemRoot\System32\LogFiles\Firewall\pfirewall.log" -Tail 200 | Select-String ' 8080 '
$s.Stop(); Get-NetFirewallRule -DisplayName "Labo 8080*" | Remove-NetFirewallRule
netsh advfirewall import $sauv | Out-Null
```
**Résultat attendu** (non exécuté) : échec en 1, succès en 2, échec en 3, et des lignes `DROP TCP … 8080` dans le journal.

**Questions**
1. En 3, la règle d'autorisation existe toujours. Pourquoi l'accès échoue-t-il ?
2. Comment autoriser une seule machine sur ce port ?
3. Le même script tourne sur un portable en « Public ». Que change `LocalSubnet` ?
4. Pourquoi exporter la configuration avant ?

*Réponses :* 1. Un blocage explicite l'emporte sur toute autorisation. 2. Une seule règle d'autorisation avec `-RemoteAddress <son adresse>`, et **aucune** règle de blocage : le défaut s'en charge. 3. La règle s'applique à tous les profils et ouvrirait le port aux voisins du réseau public ; ajouter `-Profile Domain,Private`. 4. Pour revenir exactement à l'état d'avant, règles modifiées comprises.

## Fiches liées
- [[Durcissement_d_un_poste_Windows]]
- [[Guide_PowerShell]]
- [[Guide_UFW]]
- [[Guide_nftables_et_iptables]]
- [[Guide_Windows_Server_Core]]

## Sources
- [S1] *Windows Firewall overview*, Microsoft, version 17/11/2026, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/
- [S2] *Windows Firewall rules*, Microsoft, version 06/06/2025, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules
- [S3] *Manage Windows Firewall with the command line*, Microsoft, version documentation en ligne, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-with-command-line
- [S4] *Configure Windows Firewall logging*, Microsoft, version documentation en ligne, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-logging
- [S5] *New-NetFirewallRule*, Microsoft, version Windows Server 2025, 2026-12-27 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netfirewallrule?view=windowsserver2025-ps
- [S6] *Windows Firewall dynamic keywords*, Microsoft, version documentation en ligne, 2026-12-27 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/dynamic-keywords
