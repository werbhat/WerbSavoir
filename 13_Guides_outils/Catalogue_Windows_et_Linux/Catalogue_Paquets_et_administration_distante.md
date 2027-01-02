---
id: SAV-13-062
titre: "Catalogue des outils - paquets, mises à jour et administration à distance"
domaine: 13_Guides_outils
sous_domaine: Catalogue_Windows_et_Linux
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Windows commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
  - titre: "Deprecated features for Windows client"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "Windows Package Manager (winget)"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/package-manager/winget/
  - titre: "winget export"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/package-manager/winget/export
  - titre: "DISM PowerShell module"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/dism/
  - titre: "Chocolatey CLI - dépôt et licence"
    organisme: GitHub, projet Chocolatey CLI
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/chocolatey/choco
  - titre: "Scoop - dépôt et licence"
    organisme: GitHub, projet Scoop
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/ScoopInstaller/Scoop
  - titre: "Flatpak - dépôt et licence"
    organisme: GitHub, projet Flatpak
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/flatpak/flatpak
  - titre: "apt(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/apt/apt.8.en.html
  - titre: "dpkg(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/dpkg/dpkg.1.en.html
  - titre: "UnattendedUpgrades"
    organisme: Debian Wiki
    version: "page consultée"
    date: 2026-12-29
    url: https://wiki.debian.org/UnattendedUpgrades
  - titre: "winrs"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/winrs
  - titre: "Running remote commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/running-remote-commands
  - titre: "Enable-PSRemoting"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/enable-psremoting
  - titre: "mstsc"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc
  - titre: "Windows Admin Center overview"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/overview
  - titre: "Cockpit - dépôt et licence"
    organisme: GitHub, projet Cockpit
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/cockpit-project/cockpit
  - titre: "FreeRDP - dépôt et licence"
    organisme: GitHub, projet FreeRDP
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/FreeRDP/FreeRDP
  - titre: "RustDesk - dépôt et licence"
    organisme: GitHub, projet RustDesk
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/rustdesk/rustdesk
  - titre: "Remote Access Tools (T1219)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1219/
  - titre: "Remote Services (T1021)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1021/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
  - titre: "Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)"
    organisme: ANSSI
    version: "3.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : paquets, mises à jour et administration à distance

## L'essentiel en 3 lignes
- Installer : **`winget`** sous Windows, **`apt`** sous Debian et Ubuntu. Les deux savent lister, installer, mettre à jour et supprimer.
- `wmic product` et `wmic qfe` ont disparu avec `wmic` : on lit le registre, `Get-Package` ou `Get-HotFix`.
- À distance : **PowerShell Remoting** ou **SSH** pour les commandes, **RDP** pour l'écran. Jamais directement depuis Internet.

## Fonctionnement
### Lire les tableaux
**Utile**, **Dépassée** et **Retirée** décrivent l'état de la commande CMD. Le signe **°** marque une commande **non exécutée** pour cette fiche. Les autres ont été exécutées sur Windows 11 (PowerShell 5.1) ou Debian 13. Le détail des repères est dans [[Catalogue_Systeme_et_processus]].

Syntaxe complète, page par page : Windows [S1] [S12] [S13], Linux [S9] [S10].

### Deux modèles
| | Windows | Debian et Ubuntu |
|---|---|---|
| D'où viennent les logiciels ? | De nombreux éditeurs | D'un dépôt commun, signé |
| Qui met à jour le système ? | Windows Update | `apt` |
| Qui met à jour les logiciels ? | Chaque logiciel, le Store ou `winget` | `apt`, en même temps que le système |
| Où est la liste ? | Registre, Store, Windows Update : **trois inventaires** | Une seule base, celle de `dpkg` |
| Vérifier l'origine | Signature Authenticode du fichier | Signature du dépôt |
| Redémarrage | Souvent | Pour le noyau ; pour le reste, relancer les services |

### Les gestionnaires de paquets
| Outil | Système | Type | Licence | À savoir |
|---|---|---|---|---|
| `winget` | Windows 10 et 11, Server 2025 | Commande intégrée | Microsoft [S3] | Le choix par défaut sous Windows |
| Chocolatey (`choco`) | Windows | Commande à installer | Apache-2.0 [S6] | Paquets écrits par une communauté : à relire |
| Scoop | Windows | Commande à installer | Voir le projet [S7] | S'installe dans le profil, sans droits d'administrateur |
| `apt`, `dpkg` | Debian, Ubuntu | Commande intégrée | Debian | `apt` gère les dépendances, `dpkg` un seul fichier |
| `dnf`, `rpm` | Fedora, Red Hat | Commande intégrée | — | Le couple équivalent |
| Flatpak | Linux | Commande à installer | LGPL-2.1 [S8] | Applications de bureau, cloisonnées |

## Aide-mémoire
### Logiciels
| Besoin | CMD | PowerShell | Linux (Debian) | Ancienne commande |
|---|---|---|---|---|
| Lister | `winget list` | `Get-Package`, ou le registre (plus bas) | `apt list --installed`, `dpkg -l` | `wmic product` : **retirée** |
| Applications du Store | `winget list` | `Get-AppxPackage` | `flatpak list` ° | — |
| Chercher | `winget search nom` | — | `apt search nom` ° | — |
| Détail | `winget show nom` | — | `apt show nom`, `apt-cache policy nom` | — |
| Installer | `winget install --id X --exact` ° | — | `apt install nom` ° | — |
| Ce qui peut être mis à jour | `winget upgrade` ° | — | `apt list --upgradable` | — |
| Tout mettre à jour | `winget upgrade --all` ° | — | `apt update`, puis `apt upgrade` ° | — |
| Bloquer une version | `winget pin add --id X` ° | — | `apt-mark hold nom` | — |
| Désinstaller | `winget uninstall --id X` ° | `Uninstall-Package` ° | `apt remove nom` ° | `wmic product … call uninstall` : **retirée** |
| Essai à blanc | — | — | `apt-get -s remove nom` | — |
| Refaire ailleurs | `winget export -o liste.json`, `winget import` ° [S4] | — | `apt-mark showmanual > liste.txt` | — |
| Quel paquet a posé ce fichier ? | — | — | `dpkg -S /usr/bin/ls` | — |
| Fichiers d'un paquet | — | — | `dpkg -L nom` | — |
| Fichiers modifiés depuis l'installation | `sfc /scannow` (système seulement) ° | `Get-AuthenticodeSignature f` | `dpkg -V nom`, `debsums -s nom` | — |

`winget` se tape de la même façon dans CMD et dans PowerShell.

### Mises à jour du système
| Besoin | CMD | PowerShell | Linux (Debian) | État de CMD |
|---|---|---|---|---|
| Correctifs installés | `systeminfo` (liste en fin de texte) | `Get-HotFix` | `/var/log/dpkg.log` | `wmic qfe` : **retirée** |
| Chercher et installer | *Paramètres › Windows Update* | *Paramètres*, ou un module à installer | `apt update`, `apt upgrade` ° | Pas de commande simple |
| Automatiser | Stratégie de groupe, WSUS ou Intune | Idem | `unattended-upgrades` [S11] | — |
| Essayer l'automatisation | — | — | `unattended-upgrade --dry-run` | — |
| Services à relancer | — | — | `needrestart -b` | — |
| Redémarrage nécessaire ? | — | — | `ls /run/reboot-required` ° | — |

`Get-HotFix` ne montre **pas tout** : ni les pilotes, ni les applications, ni les définitions de l'antivirus. Il ne suffit pas pour prouver qu'un poste est à jour.

### Fonctions de Windows et réparation
Ces commandes demandent des droits d'administrateur.

| Besoin | CMD | PowerShell |
|---|---|---|
| Fonctions facultatives | `dism /online /get-features` ° | `Get-WindowsOptionalFeature -Online` ° |
| Activer une fonction | `dism /online /enable-feature /featurename:X` ° | `Enable-WindowsOptionalFeature -Online -FeatureName X` ° |
| Fonctions à la demande | `dism /online /get-capabilities` ° | `Get-WindowsCapability -Online` ° |
| Réparer l'image | `dism /online /cleanup-image /restorehealth` ° | `Repair-WindowsImage -Online -RestoreHealth` ° |
| Réparer les fichiers | `sfc /scannow` ° | — |
| Rôles (Windows Server) | — | `Install-WindowsFeature` ° |

`dism.exe` et le module PowerShell DISM font le même travail [S5].

### Administrer à distance
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Une commande | `winrs -r:srv commande` ° | `Invoke-Command -ComputerName srv { … }` ° | `ssh srv commande` | Dépassée |
| Une session | `winrs -r:srv cmd` ° | `Enter-PSSession srv` ° | `ssh srv` | Dépassée |
| Sur dix machines | — | `Invoke-Command -ComputerName a,b,c { … }` ° | boucle, ou [[Guide_Ansible]] | Aucun équivalent |
| L'écran | `mstsc /v:srv` ° | `mstsc /v:srv` ° | `xfreerdp /v:srv` ° | Utile |
| Copier un fichier | `robocopy a \\srv\partage` ° | `Copy-Item a -ToSession $s` ° | `scp a srv:/tmp/`, `rsync -a d/ srv:/d/` | Utile |
| Passer par un rebond | — | — | `ssh -J bastion srv` | — |
| Ouvrir un tunnel | `ssh -L …` (OpenSSH intégré) ° | idem | `ssh -fN -L 9000:srv:443 bastion` | Utile |
| Le service répond-il ? | — | `Test-WSMan srv` | `ssh srv true` | — |
| Autoriser la gestion | `winrm quickconfig` ° | `Enable-PSRemoting` ° [S14] | `systemctl enable --now ssh` ° | Utile |
| Partages utilisés | `net use` | `Get-SmbMapping` | `findmnt -t cifs` ° | Dépassée |
| Partages offerts | `net share` | `Get-SmbShare` | `smbstatus` ° | Dépassée |

`Test-WSMan` a été essayé seulement sur la machine elle-même, `ssh`, `scp` et `rsync` vers le conteneur lui-même.

**À VÉRIFIER** : les commandes marquées ° n'ont pas été exécutées pour cette fiche. Celles de Windows à distance demandent deux machines Windows.

### Les ports à connaître

**Légende** : ✅ oui · ⚠️ en partie ou sous condition

| Moyen | Port | Chiffré ? |
|---|---|---|
| SSH, SCP, SFTP | 22/tcp | ✅ Oui |
| RDP | 3389/tcp et udp | ✅ Oui |
| PowerShell Remoting (HTTP) | 5985/tcp | ⚠️ Le contenu l'est en Kerberos ou NTLM |
| PowerShell Remoting (HTTPS) | 5986/tcp | ✅ Oui, avec un certificat |
| Partage SMB | 445/tcp | ⚠️ Selon le réglage |
| Cockpit | 9090/tcp | ✅ Oui |

### Les logiciels d'administration à distance
| Outil | Système | Type | Licence | Sert à |
|---|---|---|---|---|
| Connexion Bureau à distance (`mstsc`) | Windows | Logiciel graphique intégré [S15] | Windows | Écran d'un Windows |
| Windows Admin Center | Windows | Service, vu dans un navigateur | Microsoft [S16] | Serveurs Windows, sans leur écran |
| RSAT | Windows | Logiciels graphiques et commandes à ajouter | Windows | Active Directory, DNS… : [[Guide_RSAT]] |
| PuTTY, WinSCP | Windows | Logiciel graphique à installer | Voir les guides | SSH, fichiers : [[Guide_PuTTY]], [[Guide_WinSCP]] |
| OpenSSH | Windows, Linux | Commande et service | Voir le guide | [[Guide_OpenSSH]] |
| Cockpit | Linux | Service, vu dans un navigateur | LGPL-2.1 et GPL-3.0 ou suivantes [S17] | Un serveur Linux en quelques clics |
| FreeRDP (`xfreerdp`) | Linux | Commande à installer | Apache-2.0 [S18] | Écran d'un Windows depuis Linux |
| RustDesk | Windows, Linux | Logiciel graphique et service | AGPL-3.0 [S19] | Aide à distance, serveur chez soi possible |

## Cas d'usage commentés
### Lister les logiciels sans `wmic`
```powershell
$cles = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*'
Get-ItemProperty $cles -ErrorAction SilentlyContinue |
  Where-Object DisplayName | Sort-Object DisplayName |
  Select-Object DisplayName, DisplayVersion, Publisher
```
| Clé | Contient |
|---|---|
| La première | Logiciels 64 bits, pour tous |
| `WOW6432Node` | Logiciels 32 bits, pour tous |
| `HKCU` | Logiciels installés par **ce** compte seulement |

Éviter `Get-CimInstance Win32_Product` : cette classe lance un contrôle de cohérence de chaque logiciel MSI, ce qui est long et peut déclencher des réparations.

### Installer sans se tromper de logiciel
```powershell
winget search 7-zip
winget show --id 7zip.7zip --exact
winget install --id 7zip.7zip --exact --source winget
```
Un nom approchant suffit à installer le mauvais produit. L'identifiant exact et la source précisée évitent ce piège. L'éditeur et l'adresse de téléchargement se lisent dans `winget show`.

### Mettre à jour un serveur Debian
1. `apt update`, puis `apt list --upgradable` : lire la liste.
2. `apt-get -s upgrade` : simuler.
3. Sauvegarde ou instantané, puis `apt upgrade`.
4. `needrestart -b` : les services encore sur l'ancienne version.
5. Redémarrer si le noyau a changé.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `wmic product` introuvable | Outil retiré [S2] | Registre ou `Get-Package` |
| Trois listes de logiciels, trois totaux | Chaque outil lit une source différente | Annoncer la source utilisée |
| `apt upgrade` ne propose rien | Liste non rafraîchie | `apt update` d'abord |
| `dpkg -i` se plaint de dépendances | `dpkg` ne les télécharge pas | `apt install ./fichier.deb` |
| « Le client WinRM ne peut pas traiter la demande » hors domaine | Machine non approuvée | HTTPS avec certificat ; `TrustedHosts` limité à un nom, jamais `*` |
| `Enable-PSRemoting` échoue sur un poste | Réseau classé « public » [S14] | Passer le réseau en privé, si c'est vrai |
| `Invoke-Command` ne peut pas atteindre un troisième serveur | Les identifiants ne sont pas transmis (« double saut ») | Travailler directement sur le troisième, ou délégation limitée |
| `scp` : « Host key verification failed » | Clé du serveur inconnue ou changée | Vérifier l'empreinte, ne pas effacer la ligne au hasard |

## Risques et attaques
- **Outils d'aide à distance** : un attaquant installe un logiciel légitime pour garder la main sans éveiller l'antivirus [S20].
- **Services distants** : RDP, SMB, SSH et WinRM servent à passer d'une machine à l'autre avec un compte volé [S21].
- **Faux paquet** : nom presque identique, dépôt ajouté à la légère, commande `curl … | sh` copiée d'une page.
- **RDP ou SSH ouverts sur Internet** : essais de mots de passe en continu.
- **Correctif « installé » mais inactif** : le service tourne encore avec l'ancienne bibliothèque.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Politique de mise à jour, correctifs appliqués dans le mois (mesure 34) | Essentiel | Recommandation | [S22] |
| Mises à jour régulières sous Linux (R61) | Essentiel | Recommandation | [S23] |
| Pas d'accès à Internet depuis les postes d'administration (mesure 27) | Essentiel | Recommandation | [S22] |
| Deux facteurs pour l'administration (R36) | Renforcé | Recommandation | [S24] |
| Un seul outil d'aide à distance autorisé, les autres bloqués | Essentiel | Avis | — |
| Aucun RDP, SSH ou WinRM ouvert directement sur Internet | Essentiel | Avis | — |
| Dépôts tiers listés et justifiés | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : la partie Linux modifie un programme et ouvre un serveur SSH, dans un conteneur jetable. La partie Windows ne fait que lire.

But : retrouver l'origine d'un programme, voir s'il a été modifié, puis lancer une commande à distance.

Il faut les paquets `tree`, `openssh-client` et `openssh-server`.

**Linux**
```bash
# paquets.sh
echo "== d'où vient cette commande ?"; dpkg -S "$(readlink -f "$(command -v ssh)")"
echo "== installé à la main ?"; apt-mark showmanual | grep -x tree
echo "== un programme a-t-il été modifié ?"; dpkg -V tree | grep -c /usr/bin/tree; echo "# ajout" >> /usr/bin/tree; dpkg -V tree | grep /usr/bin/tree
echo "== simuler sans rien faire"; apt-get -s remove tree | grep '^Remv'
echo "== exécuter à distance"; mkdir -p /run/sshd ~/.ssh; ssh-keygen -q -t ed25519 -N '' -f ~/.ssh/id_ed25519; cp ~/.ssh/id_ed25519.pub ~/.ssh/authorized_keys; ssh-keygen -A >/dev/null; /usr/sbin/sshd -p 2222
ssh -o StrictHostKeyChecking=accept-new -p 2222 localhost 'echo "exécuté sur $(uname -s)"; exit 3' 2>/dev/null; echo "code reçu ici : $?"
```
**Résultat obtenu lors de l'essai** (Debian 13)
```text
== d'où vient cette commande ?
openssh-client: /usr/bin/ssh
== installé à la main ?
tree
== un programme a-t-il été modifié ?
0
??5??????   /usr/bin/tree
== simuler sans rien faire
Remv tree [2.2.1-1]
== exécuter à distance
exécuté sur Linux
code reçu ici : 3
```

**Windows**
```powershell
# paquets.ps1 : lecture seulement
'== wmic existe encore ?'; [bool](Get-Command wmic -ErrorAction SilentlyContinue)
'== trois inventaires, trois totaux'
$k = 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
$r = @(Get-ItemProperty $k | Where-Object DisplayName).Count; $a = @(Get-AppxPackage).Count; $h = @(Get-HotFix).Count
"registre non vide : $($r -gt 0) ; applications du Store non vide : $($a -gt 0) ; correctifs non vide : $($h -gt 0) ; totaux différents : $($r -ne $a)"
'== signature d''un programme'; (Get-AuthenticodeSignature "$env:windir\System32\notepad.exe").Status
'== gestion à distance active ?'; (Get-Service WinRM).Status
```
**Résultat obtenu lors de l'essai** (Windows 11, PowerShell 5.1)
```text
== wmic existe encore ?
False
== trois inventaires, trois totaux
registre non vide : True ; applications du Store non vide : True ; correctifs non vide : True ; totaux différents : True
== signature d'un programme
Valid
== gestion à distance active ?
Running
```

**Questions**
1. Que veut dire le `5` dans `??5??????` ?
2. `dpkg -V` prouve-t-il qu'une machine n'est pas piégée ?
3. Pourquoi le code `3` est-il intéressant ?

*Réponses :*
1. L'empreinte du fichier ne correspond plus à celle du paquet.
2. Non. La liste des empreintes est sur la même machine : un intrus devenu root peut la modifier aussi.
3. `ssh` rend le code de la commande distante. Un script peut donc savoir si elle a réussi.

## Fiches liées
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Catalogue_Comptes_et_sessions]]
- [[Catalogue_Services_taches_journaux]]
- [[Gestion_des_correctifs]]
- [[Guide_OpenSSH]]
- [[Guide_RSAT]]
- [[Guide_PowerShell]]
- [[Bastion_d_administration]]
- [[Catalogue_Outils_de_A_a_Z]]
- [[Catalogue_Reseau_et_diagnostic]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *Deprecated features for Windows client*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S3] *Windows Package Manager (winget)*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/package-manager/winget/
- [S4] *winget export*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/package-manager/winget/export
- [S5] *DISM PowerShell module*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/dism/
- [S6] *Chocolatey CLI - dépôt et licence*, GitHub, projet Chocolatey CLI, version page consultée, 2026-12-29 — https://github.com/chocolatey/choco
- [S7] *Scoop - dépôt et licence*, GitHub, projet Scoop, version page consultée, 2026-12-29 — https://github.com/ScoopInstaller/Scoop
- [S8] *Flatpak - dépôt et licence*, GitHub, projet Flatpak, version page consultée, 2026-12-29 — https://github.com/flatpak/flatpak
- [S9] *apt(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/apt/apt.8.en.html
- [S10] *dpkg(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/dpkg/dpkg.1.en.html
- [S11] *UnattendedUpgrades*, Debian Wiki, version page consultée, 2026-12-29 — https://wiki.debian.org/UnattendedUpgrades
- [S12] *winrs*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/winrs
- [S13] *Running remote commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/scripting/security/remoting/running-remote-commands
- [S14] *Enable-PSRemoting*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/enable-psremoting
- [S15] *mstsc*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mstsc
- [S16] *Windows Admin Center overview*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/manage/windows-admin-center/overview
- [S17] *Cockpit - dépôt et licence*, GitHub, projet Cockpit, version page consultée, 2026-12-29 — https://github.com/cockpit-project/cockpit
- [S18] *FreeRDP - dépôt et licence*, GitHub, projet FreeRDP, version page consultée, 2026-12-29 — https://github.com/FreeRDP/FreeRDP
- [S19] *RustDesk - dépôt et licence*, GitHub, projet RustDesk, version page consultée, 2026-12-29 — https://github.com/rustdesk/rustdesk
- [S20] *Remote Access Tools (T1219)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1219/
- [S21] *Remote Services (T1021)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1021/
- [S22] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S23] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S24] *Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)*, ANSSI, version 3.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
