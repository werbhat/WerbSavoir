---
id: SAV-13-060
titre: "Catalogue des outils - comptes, groupes et sessions"
domaine: 13_Guides_outils
sous_domaine: Catalogue_Windows_et_Linux
niveau: Essentiel
public: débutant
statut: À vérifier
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Windows commands"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
  - titre: "net user"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/net-user
  - titre: "quser"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/quser
  - titre: "Microsoft.PowerShell.LocalAccounts"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/
  - titre: "New-LocalUser"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/new-localuser?view=powershell-5.1
  - titre: "Sudo for Windows"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/advanced-settings/sudo/
  - titre: "What is Windows LAPS?"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
  - titre: "auditpol"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/auditpol
  - titre: "usermod(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/passwd/usermod.8.en.html
  - titre: "chage(1)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/passwd/chage.1.en.html
  - titre: "adduser(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/adduser/adduser.8.en.html
  - titre: "Create Account - Local Account (T1136.001)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1136/001/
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
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : comptes, groupes et sessions

## L'essentiel en 3 lignes
- `net user` et `net localgroup` marchent toujours, mais les commandes PowerShell `*-LocalUser` et `*-LocalGroup*` sont plus claires et acceptent `-WhatIf`.
- Sous Windows, viser les groupes intégrés par leur **identifiant (SID)** : leur nom change avec la langue. `Administrators` n'existe pas sur un Windows français.
- Sous Linux, `usermod -G` sans `-a` **retire** tous les autres groupes : c'est l'erreur la plus courante.

## Fonctionnement
### Lire les tableaux
**Utile**, **Dépassée** et **Retirée** décrivent l'état de la commande CMD. Le signe **°** marque une commande **non exécutée** pour cette fiche. Les autres ont été exécutées sur Windows 11 (PowerShell 5.1) ou Debian 13. Le détail des repères est dans [[Catalogue_Systeme_et_processus]].

Syntaxe complète, page par page : Windows [S1] [S2] [S3], Linux [S10] [S9].

### Le compte, d'un système à l'autre
| | Windows | Linux |
|---|---|---|
| Identifiant réel | SID, par exemple `S-1-5-21-…-1001` | UID, par exemple `1000` |
| Tout-puissant | Compte `…-500` (Administrateur) et groupe `S-1-5-32-544` | UID `0` (root) |
| Où sont les comptes ? | Base SAM, ou Active Directory | `/etc/passwd`, `/etc/shadow`, `/etc/group`, ou un annuaire |
| Élever ses droits | UAC, `runas`, `sudo` depuis la 24H2 | `sudo`, `su` |
| Groupe d'administration | Administrateurs | `sudo` sous Debian, `wheel` sous Red Hat |
| Un groupe ajouté prend effet | À la **prochaine ouverture** de session | À la **prochaine ouverture** de session |

### Les identifiants à connaître sous Windows
| SID | Nom français | Nom anglais |
|---|---|---|
| `S-1-5-32-544` | Administrateurs | Administrators |
| `S-1-5-32-545` | Utilisateurs | Users |
| `S-1-5-32-555` | Utilisateurs du Bureau à distance | Remote Desktop Users |
| `S-1-1-0` | Tout le monde | Everyone |
| `S-1-5-18` | Système | SYSTEM |
| `…-500` | Administrateur | Administrator |
| `…-501` | Invité | Guest |

## Aide-mémoire
### Qui suis-je, qui est là ?
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Mon compte | `whoami` | `[Security.Principal.WindowsIdentity]::GetCurrent().Name` | `whoami` °, `id` | Utile |
| Mes groupes | `whoami /groups` | — | `id` | Utile |
| Mes privilèges | `whoami /priv` | — | `sudo -l` | Utile |
| Sessions ouvertes | `quser` | `Get-CimInstance Win32_LoggedOnUser` | `w`, `who` | Utile |
| Fermer une session | `logoff <n°>` ° | — | `loginctl terminate-session <n°>` ° | Utile |
| Dernières connexions | `net user nom` (dernière seulement) | `Get-LocalUser \| Select-Object Name, LastLogon` | `last`, `lastlog2` | Utile |
| Tickets Kerberos | `klist` | — | `klist` ° | Utile |
| Mots de passe enregistrés | `cmdkey /list` | — | — | Utile |

Debian 13 n'installe plus `last` ni `lastlog2` au départ. `last` vient du paquet `wtmpdb`, `lastlog2` du paquet du même nom.

### Voir les comptes et les groupes
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Comptes | `net user` | `Get-LocalUser` | `getent passwd` | Dépassée |
| Détail d'un compte | `net user nom` | `Get-LocalUser nom \| Format-List *` | `getent passwd nom`, `lslogins nom` | Utile |
| Groupes | `net localgroup` | `Get-LocalGroup` | `getent group` | Dépassée |
| Membres d'un groupe | `net localgroup Administrateurs` | `Get-LocalGroupMember -SID S-1-5-32-544` | `getent group sudo` | Dépassée |
| Règles de mot de passe | `net accounts` | — | `chage -l nom` | Utile |
| Stratégies appliquées | `gpresult /r /scope user` | `Get-GPResultantSetOfPolicy` ° (RSAT) | — | Utile |
| Compte verrouillé ? | `net user nom` | `(Get-LocalUser nom).Enabled` | `passwd -S nom` | Utile |

### Créer et modifier
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Créer | `net user marie * /add` ° | `New-LocalUser marie` ° | `adduser marie` ° ou `useradd -m -s /bin/bash marie` | Dépassée |
| Changer le mot de passe | `net user marie *` ° | `Set-LocalUser marie -Password (Read-Host -AsSecureString)` ° | `passwd marie` | Utile |
| Désactiver | `net user marie /active:no` ° | `Disable-LocalUser marie` ° | `usermod -L -e 1 marie` | Dépassée |
| Réactiver | `net user marie /active:yes` ° | `Enable-LocalUser marie` ° | `usermod -U -e '' marie` ° | Dépassée |
| Date de fin | `net user marie /expires:31/01/2027` ° | `Set-LocalUser marie -AccountExpires 2027-01-31` ° | `usermod -e 2027-01-31 marie` | Dépassée |
| Supprimer | `net user marie /delete` ° | `Remove-LocalUser marie` ° | `userdel -r marie` | Dépassée |
| Créer un groupe | `net localgroup projet /add` ° | `New-LocalGroup projet` ° | `groupadd projet` | Dépassée |
| Ajouter au groupe | `net localgroup projet marie /add` ° | `Add-LocalGroupMember projet marie` ° | `usermod -aG projet marie` | Dépassée |
| Retirer du groupe | `net localgroup projet marie /delete` ° | `Remove-LocalGroupMember projet marie` ° | `gpasswd -d marie projet` | Dépassée |
| Forcer un nouveau mot de passe | `net user marie /logonpasswordchg:yes` ° | — | `chage -d 0 marie` | Utile |
| Durée de vie du mot de passe | `net accounts /maxpwage:90` ° | — | `chage -M 90 marie` | Utile |

L'étoile de `net user marie *` fait demander le mot de passe **sans l'afficher**. L'écrire dans la commande le laisserait dans l'historique et dans la liste des processus.

`adduser` pose les questions et crée le dossier personnel ; `useradd` ne fait que ce qu'on lui demande [S11].

### Agir sous un autre compte
| Besoin | CMD | PowerShell | Linux |
|---|---|---|---|
| Lancer sous un autre compte | `runas /user:labo\admin cmd` ° | `Start-Process cmd -Credential (Get-Credential)` ° | `sudo -u lea commande` |
| Lancer en administrateur | `sudo commande` ° (24H2, à activer) [S6] | `Start-Process x -Verb RunAs` ° | `sudo commande` |
| Ouvrir la session d'un autre | — | — | `su - lea` ° |
| Voir ce que `sudo` permet | — | — | `sudo -l -U lea` |
| Modifier les règles | — | — | `visudo -f /etc/sudoers.d/lea` ° |
| Vérifier les règles | — | — | `visudo -cf /etc/sudoers.d/lea` |

**À VÉRIFIER** : les commandes marquées ° n'ont pas été exécutées pour cette fiche. `New-LocalUser` et `Disable-LocalUser` l'ont été seulement avec `-WhatIf`.

### Domaine Active Directory
Les mêmes gestes changent d'outil. Ils demandent les outils RSAT, voir [[Guide_RSAT]].

| Besoin | CMD | PowerShell | Linux joint au domaine |
|---|---|---|---|
| Voir un compte | `net user nom /domain` ° | `Get-ADUser nom` ° | `getent passwd nom` ° |
| Membres d'un groupe | `net group "nom" /domain` ° | `Get-ADGroupMember nom` ° | `getent group nom` ° |
| Comptes inactifs | `dsquery user -inactive 12` ° | `Search-ADAccount -AccountInactive -UsersOnly` ° | — |
| Débloquer | — | `Unlock-ADAccount nom` ° | — |

### Le type de chaque outil
| Outil | Système | Type | Droits | Sert à |
|---|---|---|---|---|
| `net`, `whoami`, `quser`, `cmdkey`, `klist` | Windows | Commande intégrée | Utilisateur pour lire, administrateur pour modifier | Comptes et sessions |
| `*-LocalUser`, `*-LocalGroup`, `*-LocalGroupMember` | Windows | Commande intégrée (module `LocalAccounts`) [S4] | Idem | Comptes locaux |
| `sudo` pour Windows | Windows 11 24H2 et suivants | Commande intégrée, à activer | Administrateur | Élever une commande |
| Utilisateurs et groupes locaux (`lusrmgr.msc`) | Windows Pro et Entreprise | Logiciel graphique intégré | Administrateur | Comptes locaux |
| Windows LAPS | Windows | Fonction intégrée | Administrateur du domaine | Mot de passe local unique et renouvelé [S7] |
| `auditpol` | Windows | Commande intégrée | **Administrateur** | Ce qui est journalisé [S8] |
| LogonSessions, AccessChk | Windows | Commande à télécharger (Sysinternals) | Administrateur | Sessions, droits effectifs : [[Guide_Sysinternals]] |
| `useradd`, `usermod`, `passwd`, `chage` | Linux | Commande intégrée (`passwd`) | root | Comptes |
| `adduser` | Linux | Commande Debian (`adduser`) | root | Création guidée |
| `sudo`, `visudo` | Linux | Commande à installer sur un Debian minimal | Selon les règles | Élever une commande |
| `lslogins`, `loginctl` | Linux | Commande intégrée | root pour tout voir | Comptes, sessions |

## Cas d'usage commentés
### Qui est administrateur de ce poste ?
| Windows | Linux |
|---|---|
| `Get-LocalGroupMember -SID S-1-5-32-544` | `getent group sudo` |
| | `awk -F: '$3==0' /etc/passwd` : un seul nom attendu, `root` |
| | `grep -r . /etc/sudoers.d/` : les règles particulières |

### Départ d'une personne
1. **Désactiver** le compte le jour même, sans le supprimer.
2. Fermer ses sessions ouvertes : un compte désactivé ne coupe pas une session en cours.
3. Sous Linux, retirer aussi ses clés SSH : `usermod -L` bloque le **mot de passe**, pas une connexion par clé. L'option `-e 1` fait expirer le compte lui-même [S9].
4. Archiver les données, puis supprimer après le délai prévu par l'organisation.

### Donner un seul droit d'administration
```text
marie ALL=(root) /usr/bin/systemctl restart cron
```
Chemin complet, argument précis, aucun joker. Éviter d'autoriser un éditeur, `less` ou `find` : ces programmes savent lancer une autre commande, qui serait alors exécutée en root.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `net localgroup Administrators` échoue | Nom traduit | `Get-LocalGroupMember -SID S-1-5-32-544` |
| L'utilisateur a perdu ses autres groupes | `usermod -G` sans `-a` | `usermod -aG` |
| Le nouveau groupe « ne marche pas » | Session ouverte avant l'ajout | Fermer puis rouvrir la session |
| `quser` absent | Édition Familiale de Windows | `Get-CimInstance Win32_LoggedOnUser` |
| Plus personne ne peut utiliser `sudo` | Fichier modifié à la main, avec une faute | Toujours `visudo` ; garder une session root ouverte pendant l'essai |
| `query user` rend 1 dans un script | Il rend 1 même quand la liste s'affiche (vu à l'essai) | Lire le texte, pas le code |
| Module `LocalAccounts` introuvable | PowerShell 32 bits sur un Windows 64 bits [S5] | Ouvrir la version 64 bits |

## Risques et attaques
- **Compte local ajouté** : un intrus crée un compte pour revenir [S12]. Sous Windows, l'événement **4720** signale une création, **4732** un ajout à un groupe local.
- **Même mot de passe d'administrateur local partout** : un poste perdu donne tous les autres. LAPS répond à ce problème.
- **Second compte UID 0** sous Linux : un nom banal, mais tous les droits.
- **Règle `NOPASSWD: ALL`** : la prise du compte suffit pour devenir root.
- **Comptes oubliés** : prestataires, stagiaires, anciens services.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Inventaire des comptes privilégiés, tenu à jour (mesure 5) | Essentiel | Recommandation | [S13] |
| Procédures d'arrivée, de départ et de changement de fonction (mesure 6) | Essentiel | Recommandation | [S13] |
| Comptes nominatifs, compte d'administration distinct (mesure 8) | Essentiel | Recommandation | [S13] |
| Mots de passe d'administrateur local différents et renouvelés automatiquement (R30) | Renforcé | Recommandation | [S15] |
| Encadrer `sudo` : groupe dédié, commandes et arguments précis (R38, R43) | Renforcé | Recommandation | [S14] |
| Alerter sur toute création de compte local | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : la partie Linux crée et supprime un compte, dans un conteneur ou une machine jetable. La partie Windows ne modifie rien.

But : suivre un compte de sa création à son départ.

**Linux**
```bash
# comptes.sh : conteneur jetable
useradd -m -s /bin/bash marie; echo 'marie:Phrase-du-labo-1' | chpasswd; groupadd projet; usermod -aG projet marie
echo "== qui est marie ?";       id marie
echo "== oublier -a, l'erreur classique"; groupadd audit; usermod -G audit marie; id -nG marie
echo "== droits sudo";           echo 'marie ALL=(root) /usr/bin/systemctl restart cron' > /etc/sudoers.d/marie; chmod 440 /etc/sudoers.d/marie; visudo -cf /etc/sudoers.d/marie; sudo -l -U marie 2>/dev/null | tail -1 | sed 's/^ *//'
echo "== expiration du compte";  usermod -e 2027-01-31 marie; LC_ALL=C chage -l marie | grep 'Account expires'
echo "== verrouiller";           passwd -S marie | cut -d' ' -f1,2; usermod -L marie; passwd -S marie | cut -d' ' -f1,2
echo "== comptes avec tous les droits (UID 0)"; awk -F: '$3==0{print $1}' /etc/passwd
echo "== comptes qui peuvent ouvrir une session"; awk -F: '$7 !~ /(nologin|false|sync)$/{print $1}' /etc/passwd | paste -sd' '
echo "== départ : verrouiller, couper les sessions, archiver, supprimer"; pkill -KILL -u marie; tar czf /root/marie.tgz -C /home marie && userdel -r marie 2>/dev/null; getent passwd marie || echo "compte supprimé, archive : $(ls /root/marie.tgz)"
```
**Résultat obtenu lors de l'essai** (Debian 13)
```text
== qui est marie ?
uid=1000(marie) gid=1000(marie) groups=1000(marie),1001(projet)
== oublier -a, l'erreur classique
marie audit
== droits sudo
/etc/sudoers.d/marie: parsed OK
(root) /usr/bin/systemctl restart cron
== expiration du compte
Account expires						: Jan 31, 2027
== verrouiller
marie P
marie L
== comptes avec tous les droits (UID 0)
root
== comptes qui peuvent ouvrir une session
root marie
== départ : verrouiller, couper les sessions, archiver, supprimer
compte supprimé, archive : /root/marie.tgz
```

**Windows**
```powershell
# comptes.ps1 : lecture, et essais à blanc seulement
'== nom du groupe des administrateurs ici'; $g = Get-LocalGroup -SID S-1-5-32-544; $g.Name
'== des comptes locaux actifs ?';  @(Get-LocalUser | Where-Object Enabled).Count -gt 0
'== compte Administrateur intégré'; (Get-LocalUser | Where-Object SID -like '*-500').Enabled
'== à blanc'
New-LocalUser -Name marie -NoPassword -WhatIf
Get-LocalUser | Where-Object SID -like '*-501' | ForEach-Object { Disable-LocalUser -Name $_.Name -WhatIf }
```
**Résultat obtenu lors de l'essai** (Windows 11 en français, PowerShell 5.1)
```text
== nom du groupe des administrateurs ici
Administrateurs
== des comptes locaux actifs ?
True
== compte Administrateur intégré
False
== à blanc
WhatIf : Opération « Créer un nouvel utilisateur local » en cours sur la cible « marie ».
WhatIf : Opération « Désactiver l’utilisateur local » en cours sur la cible « Invité ».
```

**Questions**
1. Pourquoi marie a-t-elle perdu le groupe `projet` ?
2. Que veulent dire `P` et `L` ?
3. Pourquoi chercher le compte par `*-500` et non par son nom ?

*Réponses :*
1. `usermod -G audit` remplace la liste des groupes. Avec `-aG`, `audit` se serait ajouté.
2. `P` : mot de passe utilisable. `L` : mot de passe verrouillé.
3. Son nom change avec la langue, et on peut le renommer. La fin du SID ne change pas.

## Fiches liées
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Fichiers_disques_droits]]
- [[Catalogue_Services_taches_journaux]]
- [[Catalogue_Paquets_et_administration_distante]]
- [[Comptes_locaux_et_LAPS]]
- [[Comptes_a_privileges]]
- [[Revue_des_droits]]
- [[Guide_RSAT]]
- [[Catalogue_Outils_de_A_a_Z]]
- [[Bash_cut_sort_uniq_tr]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *net user*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/net-user
- [S3] *quser*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/quser
- [S4] *Microsoft.PowerShell.LocalAccounts*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/
- [S5] *New-LocalUser*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/new-localuser?view=powershell-5.1
- [S6] *Sudo for Windows*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/advanced-settings/sudo/
- [S7] *What is Windows LAPS?*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/identity/laps/laps-overview
- [S8] *auditpol*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/auditpol
- [S9] *usermod(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/passwd/usermod.8.en.html
- [S10] *chage(1)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/passwd/chage.1.en.html
- [S11] *adduser(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/adduser/adduser.8.en.html
- [S12] *Create Account - Local Account (T1136.001)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1136/001/
- [S13] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S14] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S15] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
