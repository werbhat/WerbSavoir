---
id: SAV-02-021
titre: Consoles et outils d'administration de Windows - noms de fichiers (.msc, .cpl, .exe)
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Windows
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2027-01-02
sources:
  - titre: "Executing Control Panel Items"
    organisme: Microsoft
    version: "page"
    date: 2025-03-11
    url: https://learn.microsoft.com/en-us/windows/win32/shell/executing-control-panel-items
  - titre: "Canonical Names of Control Panel Items"
    organisme: Microsoft
    version: "page"
    date: 2025-04-15
    url: https://learn.microsoft.com/en-us/windows/win32/shell/controlpanel-canonical-names
  - titre: "Windows Tools"
    organisme: Microsoft
    version: "page"
    date: 2026-09-06
    url: https://learn.microsoft.com/en-us/windows/client-management/client-tools/administrative-tools-in-windows
  - titre: "mmc"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mmc
  - titre: "Throw Away Your Mouse! A List of Windows Snap-ins and Applets"
    organisme: Microsoft (Ask the Directory Services Team)
    version: "3.0"
    date: 2024-07-25
    url: https://techcommunity.microsoft.com/blog/askds/throw-away-your-mouse-a-list-of-windows-snap-ins-and-applets/395183
  - titre: "Remote Server Administration Tools"
    organisme: Microsoft
    version: "page"
    date: 2026-02-24
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools
  - titre: "Launch Windows Settings"
    organisme: Microsoft
    version: "page"
    date: 2026-11-02
    url: https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings
  - titre: "Deprecated features in the Windows client"
    organisme: Microsoft
    version: "page"
    date: 2026-12-14
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "STEP 2 Configure APP1 (certtmpl.msc, certsrv.msc)"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-access/directaccess/tlg-otp-securid/step-2-configure-app1
  - titre: "Clean up AD DS server metadata (dsa.msc, dssite.msc)"
    organisme: Microsoft
    version: "page"
    date: 2025-12-01
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/deploy/ad-ds-metadata-cleanup
  - titre: "Migrate a Certification Authority in Windows Server (adsiedit.msc, cluadmin.msc)"
    organisme: Microsoft
    version: "page"
    date: 2026-05-21
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/migrate-certification-authority
  - titre: "Find servers that hold FSMO roles (schmmgmt.dll)"
    organisme: Microsoft
    version: "page"
    date: 2026-02-18
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/find-servers-holding-fsmo-role
  - titre: "Internet Authentication Service and Network Policy Server (nps.msc)"
    organisme: Microsoft
    version: "page"
    date: 2025-03-12
    url: https://learn.microsoft.com/en-us/windows/win32/nps/internet-authentication-service-vs-network-policy-server
  - titre: "System Binary Proxy Execution - MMC (T1218.014)"
    organisme: MITRE
    version: "3.0"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1218/014/
  - titre: "System Binary Proxy Execution - Control Panel (T1218.002)"
    organisme: MITRE
    version: "3.0"
    date: 2026-11-04
    url: https://attack.mitre.org/techniques/T1218/002/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Consoles et outils d'administration de Windows - noms de fichiers (.msc, .cpl, .exe)

## L'essentiel en 3 lignes
- Chaque outil d'administration de Windows est un **fichier que l'on peut appeler par son nom** : `Win + R`, `certlm.msc`, Entrée.
- L'extension dit de quoi il s'agit : **`.msc`** = console de gestion, **`.cpl`** = élément du Panneau de configuration, **`.exe`** = programme.
- Un fichier introuvable n'est presque jamais une panne : il manque le **rôle serveur**, les **outils RSAT** ou l'**édition** de Windows qui le contient.

## Fonctionnement

### Les familles de fichiers

| Forme | Ce que c'est | Qui l'ouvre | Exemple |
|---|---|---|---|
| `.msc` | *Microsoft Saved Console* : un fichier de description (XML) qui dit quels **composants logiciels enfichables** afficher. Il ne contient pas le programme. | `mmc.exe` | `services.msc` |
| `.cpl` | *Control Panel item* : une **bibliothèque (DLL) renommée**, qui exporte la fonction `CPlApplet` [S15]. Elle contient donc du code. | `control.exe`, puis `rundll32.exe` | `ncpa.cpl` |
| `.exe` | Programme ordinaire, avec fenêtre ou en ligne de commande. | Windows directement | `regedit.exe` |
| `control /name …` | **Nom canonique** d'un élément du Panneau de configuration, toujours en anglais [S2]. C'est la méthode conseillée par Microsoft [S1]. | `control.exe` | `control /name Microsoft.CredentialManager` |
| `ms-settings:` | Adresse d'une page de l'application **Paramètres** [S7]. | Application Paramètres | `ms-settings:windowsupdate` |
| `shell:` | Raccourci vers un **dossier spécial** de Windows. | Explorateur | `shell:startup` |

> Conséquence pratique : copier un `.msc` depuis un serveur vers un poste ne suffit pas. Le fichier n'est qu'une description ; sans les DLL du composant (rôle ou RSAT), la console s'ouvre en erreur.

### Comment les lancer

| Besoin | Commande | Commentaire |
|---|---|---|
| Ouvrir | `Win + R`, puis `services.msc` | Marche aussi dans la recherche du menu Démarrer, `cmd` et PowerShell |
| Ouvrir **en administrateur** | `Win + R`, puis `Ctrl + Maj + Entrée` | Ou depuis une invite déjà élevée |
| Ouvrir en administrateur (PowerShell) | `Start-Process services.msc -Verb RunAs` | Demande l'accord de l'UAC |
| Viser **un autre ordinateur** | `compmgmt.msc /computer:SRV01` | Syntaxe relevée par MITRE [S14] ; pare-feu et droits nécessaires sur la cible |
| Ouvrir avec **un autre compte** | `runas /user:EXEMPLE\adm-dupont "mmc dsa.msc"` | Si l'erreur 740 (élévation requise) apparaît, lancer d'abord `cmd` avec ce compte. **À VÉRIFIER** selon l'UAC |
| Modifier une console enregistrée | `mmc C:\Consoles\MaConsole.msc /a` | `/a` ouvre en mode auteur ; donner le **chemin complet** [S4] |
| Créer sa propre console | `mmc`, puis *Fichier › Ajouter/Supprimer un composant logiciel enfichable* | Utile pour réunir AD, DNS et GPO dans une seule fenêtre |
| Ouvrir un onglet précis | `control.exe <fichier>.cpl,,N` | `N` = numéro de l'onglet [S1] |
| Ouvrir une page du Panneau de configuration | `control.exe /name Microsoft.PowerOptions /page <page>` | Noms de pages dans [S2] |

Tous les outils sont aussi réunis dans un dossier : **Outils Windows** (Windows 11) ou **Outils d'administration Windows** (Windows 10) [S3]. Commande : `control admintools` [S1].

### Lire les tableaux

**Colonne « Présence »** :
- **W11** : fichier constaté sur un Windows 11 Professionnel en français (relevé du 2027-01-02) ;
- **RSAT** : à ajouter sur un poste d'administration, ou présent sur le serveur qui porte le rôle ;
- **Serveur** : livré avec un rôle ou une fonctionnalité de Windows Server.

**Colonne « Droits »** (niveau d'exécution lu dans les fichiers) :

| Valeur | Signification |
|---|---|
| **Utilisateur** | S'ouvre sans élévation. Certaines actions à l'intérieur peuvent en demander une. |
| **Au mieux** | Prend le plus haut niveau disponible : élévation pour un administrateur, simple consultation pour un utilisateur. C'est le cas de **toutes les consoles `.msc`**, car `mmc.exe` est déclaré ainsi. |
| **Admin** | Exige toujours un compte administrateur. |
| **Non déclaré** | Le fichier n'indique pas de niveau : il s'ouvre avec les droits de celui qui le lance. |

Les **noms de fichiers** sont constatés ou sourcés ; les **commentaires** résument l'usage courant (avis), sauf mention d'une source.

---

### Tableau 1 - Consoles `.msc` d'un poste Windows

Toutes : droits « Au mieux ».

| Fichier | Nom affiché | À quoi ça sert | Commentaire | Présence |
|---|---|---|---|---|
| `compmgmt.msc` | Gestion de l'ordinateur | Réunit planificateur, journaux, partages, utilisateurs locaux, performances, périphériques, disques et services | **La console à retenir en premier**. Accepte `/computer:` pour un autre poste | W11 |
| `services.msc` | Services | Démarrer, arrêter, régler le mode de démarrage et le compte d'un service | PowerShell : `Get-Service`, `Set-Service` | W11 |
| `taskschd.msc` | Planificateur de tâches | Créer et contrôler les tâches planifiées | À regarder lors d'une recherche de persistance. PowerShell : `Get-ScheduledTask` | W11 |
| `eventvwr.msc` | Observateur d'événements | Lire les journaux Système, Application, Sécurité… | Le journal Sécurité demande l'élévation. PowerShell : `Get-WinEvent`. Voir [[Journaux_d_evenements_Windows]] | W11 |
| `perfmon.msc` | Analyseur de performances | Compteurs, ensembles de collecte, rapports | Pour un coup d'œil rapide, préférer `resmon.exe` | W11 |
| `devmgmt.msc` | Gestionnaire de périphériques | Pilotes, périphériques en erreur, désactivation | Sans droits d'administrateur, lecture seule | W11 |
| `diskmgmt.msc` | Gestion des disques | Partitions, lettres, extension de volume | Action destructrice possible : vérifier le numéro du disque. PowerShell : `Get-Disk`, `Get-Partition` | W11 |
| `fsmgmt.msc` | Dossiers partagés | Partages, sessions ouvertes, fichiers ouverts | Montre aussi les partages cachés (`C$`, `ADMIN$`). PowerShell : `Get-SmbShare`, `Get-SmbOpenFile` | W11 |
| `lusrmgr.msc` | Utilisateurs et groupes locaux | Comptes et groupes du poste | Absente de l'édition Famille (**À VÉRIFIER**) ; sans objet sur un contrôleur de domaine. PowerShell : `Get-LocalUser`. Voir [[Comptes_locaux_et_LAPS]] | W11 |
| `gpedit.msc` | Éditeur de stratégie de groupe locale | Régler les stratégies du poste seul | Absente de l'édition Famille (**À VÉRIFIER**). Dans un domaine, la GPO du domaine l'emporte | W11 |
| `secpol.msc` | Stratégie de sécurité locale | Mots de passe, verrouillage, audit, droits d'utilisateur | Extrait de `gpedit.msc`. Absente de l'édition Famille (**À VÉRIFIER**) | W11 |
| `rsop.msc` | Jeu de stratégie résultant | Voir les stratégies réellement appliquées | Pour un relevé plus complet : `gpresult /h rapport.html` | W11 |
| `certmgr.msc` | Certificats - Utilisateur actuel | Magasins de certificats **de l'utilisateur** | Ne pas confondre avec `certlm.msc` | W11 |
| `certlm.msc` | Certificats - Ordinateur local | Magasins de certificats **de la machine** | C'est ici que vont les certificats de RDP, d'IIS et des services. Voir [[Magasins_de_confiance_par_systeme]] | W11 |
| `tpm.msc` | Gestion de module de plateforme sécurisée | État et version de la puce TPM | Interface appelée à être remplacée [S8]. PowerShell : `Get-Tpm`. Voir [[BitLocker]] | W11 |
| `wf.msc` | Pare-feu Windows avec fonctions avancées de sécurité | Règles entrantes et sortantes, IPsec, journal | À préférer à `firewall.cpl` pour administrer. Voir [[Guide_Pare_feu_Windows]] | W11 |
| `printmanagement.msc` | Gestion de l'impression | Imprimantes, pilotes, ports, serveurs d'impression | PowerShell : `Get-Printer`, `Get-PrinterDriver` | W11 |
| `comexp.msc` | Services de composants | Applications COM+ et réglages DCOM | Aussi par `dcomcnfg.exe`. Modifier les droits DCOM avec prudence | W11 |
| `wmimgmt.msc` | Contrôle WMI | Droits d'accès et état du dépôt WMI | Utile quand un outil de supervision est refusé | W11 |
| `azman.msc` | Gestionnaire d'autorisations | Rôles d'applications anciennes | Rarement utilisé aujourd'hui | W11 |
| `virtmgmt.msc` | Gestionnaire Hyper-V | Machines virtuelles, commutateurs, points de contrôle | Seulement si les outils Hyper-V sont activés ; ils ne font pas partie de RSAT [S6] | W11 (option) |
| `devmoderunasuserconfig.msc` | (console interne) | Liée au mode développeur | Non destinée à l'administration courante | W11 |

### Tableau 2 - Consoles `.msc` d'administration de serveurs et du domaine

Absentes d'un poste ordinaire. Droits : « Au mieux », mais les **actions dépendent des droits délégués dans le domaine**.

| Fichier | Nom affiché | À quoi ça sert | Commentaire | Présence |
|---|---|---|---|---|
| `dsa.msc` | Utilisateurs et ordinateurs Active Directory | Comptes, groupes, OU, délégation | Activer *Affichage › Fonctionnalités avancées* pour voir l'onglet Objet [S10]. Voir [[Administrer_Active_Directory_en_PowerShell]] | RSAT [S5] [S10] |
| `dssite.msc` | Sites et services Active Directory | Sites, sous-réseaux, réplication | *Affichage › Afficher le nœud des services* donne accès aux objets de la PKI [S11] | RSAT [S5] [S10] |
| `domain.msc` | Domaines et approbations Active Directory | Relations d'approbation, suffixes UPN, niveau fonctionnel de la forêt | Permet de voir le maître d'attribution de noms de domaine [S12] | RSAT [S5] |
| `adsiedit.msc` | Modification ADSI | Modifier directement les attributs de l'annuaire | **Aucun garde-fou** : sauvegarder avant, réserver aux cas documentés | RSAT [S11] |
| `schmmgmt.msc` | Schéma Active Directory | Classes et attributs du schéma | Citée par Microsoft [S5], mais le composant doit d'abord être enregistré par `regsvr32 schmmgmt.dll`, puis ajouté dans `mmc` [S12]. Présence du fichier `.msc` d'origine : **À VÉRIFIER** | RSAT |
| `gpmc.msc` | Gestion des stratégies de groupe | Créer, lier, sauvegarder et analyser les GPO | PowerShell : module `GroupPolicy`. Voir [[GPO_de_securite]] | RSAT [S5] |
| `gpme.msc` | Éditeur de gestion des stratégies de groupe | Modifier le contenu d'une GPO | S'ouvre d'ordinaire depuis `gpmc.msc`, clic droit › Modifier. Nom de fichier **À VÉRIFIER** | RSAT |
| `dnsmgmt.msc` | Gestionnaire DNS | Zones, enregistrements, redirecteurs | PowerShell : module `DnsServer` | RSAT [S5] |
| `dhcpmgmt.msc` | DHCP | Étendues, baux, réservations, options | Nom cité dans le recueil, sans page officielle ouverte : **À VÉRIFIER**. PowerShell : module `DhcpServer` | RSAT |
| `certsrv.msc` | Autorité de certification | Émettre, refuser, révoquer, publier la CRL | S'ouvre sur l'autorité locale ; en choisir une autre si besoin | RSAT [S5] [S9] |
| `certtmpl.msc` | Console Modèles de certificats | Dupliquer et régler les modèles (durée, usages, droits d'inscription) | Le modèle doit ensuite être **publié dans `certsrv.msc`** [S9]. Voir [[Modeles_et_inscription_automatique_AD_CS]] | RSAT [S5] [S9] |
| `pkiview.msc` | PKI d'entreprise | État de santé : certificats d'AC, CDP, AIA, dates de CRL | Le premier réflexe quand une CRL est expirée ou injoignable | RSAT [S5] |
| `ocsp.msc` | Répondeur en ligne | Configurations de révocation OCSP | Cité dans le recueil. Nom de fichier **À VÉRIFIER** | RSAT |
| `adfs.msc` | Gestion AD FS | Fédération d'identités | Nom donné pour une ancienne version [S5] ; version actuelle **À VÉRIFIER** | Serveur |
| `nps.msc` | Serveur NPS | RADIUS : stratégies réseau, clients, journalisation | Remplace l'ancien `ias.msc` [S13] | Serveur [S13] |
| `rrasmgmt.msc` | Routage et accès distant | VPN, routage, NAT | Nom de fichier **À VÉRIFIER** | RSAT |
| `dfsmgmt.msc` | Gestion du système de fichiers distribués DFS | Espaces de noms et réplication DFS | A remplacé `dfsgui.msc` [S5] | RSAT [S5] |
| `fsrm.msc` | Gestionnaire de ressources du serveur de fichiers | Quotas, filtrage de fichiers, rapports | Nom de fichier **À VÉRIFIER** | RSAT |
| `cluadmin.msc` | Gestionnaire du cluster de basculement | Nœuds, rôles, disques partagés | PowerShell : module `FailoverClusters` | RSAT [S11] |
| `wbadmin.msc` | Sauvegarde Windows Server | Planifier et restaurer les sauvegardes | Détournée par des attaquants pour **effacer le catalogue** [S14] | Serveur [S14] |
| `wsus.msc` | Windows Server Update Services | Approuver les mises à jour | Nom de fichier cité par [S6] | RSAT [S6] |
| `tsgateway.msc` | Gestionnaire de passerelle des services Bureau à distance | Stratégies d'accès à la passerelle RDP | Voir [[Mettre_en_place_RDP_dans_Active_Directory]] | RSAT [S6] |
| `lsdiag.msc` | Diagnostic des licences Bureau à distance | Vérifier le mode de licence RDS | Le gestionnaire de licences, lui, est un programme : `licmgr.exe` [S6] | RSAT [S6] |

**Ajouter ces consoles à un poste** (Professionnel ou Entreprise, PowerShell en administrateur ; les outils sont des fonctionnalités facultatives depuis Windows 10 1809 [S6]) :

```powershell
# Voir ce qui est disponible et ce qui est déjà installé
Get-WindowsCapability -Online -Name 'Rsat*' | Select-Object Name, State

# Exemple : consoles de la PKI (certsrv.msc, certtmpl.msc, pkiview.msc)
Get-WindowsCapability -Online -Name 'Rsat.CertificateServices.Tools*' | Add-WindowsCapability -Online
```

| Consoles voulues | Nom à chercher |
|---|---|
| `dsa.msc`, `dssite.msc`, `domain.msc`, `adsiedit.msc` | `Rsat.ActiveDirectory.DS-LDS.Tools*` |
| `gpmc.msc` | `Rsat.GroupPolicy.Management.Tools*` |
| `dnsmgmt.msc` | `Rsat.Dns.Tools*` |
| `dhcpmgmt.msc` | `Rsat.DHCP.Tools*` |
| `certsrv.msc`, `certtmpl.msc`, `pkiview.msc` | `Rsat.CertificateServices.Tools*` |
| `dfsmgmt.msc`, `fsrm.msc` | `Rsat.FileServices.Tools*` |
| `cluadmin.msc` | `Rsat.FailoverCluster.Management.Tools*` |
| `wsus.msc` | `Rsat.WSUS.Tools*` |
| `tsgateway.msc`, `lsdiag.msc` | `Rsat.RemoteDesktop.Services.Tools*` |

Détail et dépannage : [[Guide_RSAT]].

### Tableau 3 - Éléments du Panneau de configuration `.cpl`

Droits : « Utilisateur » à l'ouverture ; les réglages de la machine demandent l'élévation.

| Fichier | Nom affiché | À quoi ça sert | Commentaire | Présence |
|---|---|---|---|---|
| `ncpa.cpl` | Connexions réseau | Cartes réseau : IP, DNS, activation | **Le plus utile au quotidien.** PowerShell : `Get-NetAdapter`, `Get-NetIPConfiguration` | W11 |
| `sysdm.cpl` | Propriétés système | Nom, domaine, matériel, avancé, protection, accès à distance | Chaque onglet a son `SystemProperties….exe` (tableau 5) | W11 |
| `appwiz.cpl` | Programmes et fonctionnalités | Désinstaller un logiciel | Ne montre pas les applications du Store | W11 |
| `firewall.cpl` | Pare-feu Windows Defender | Activer ou non par profil, applications autorisées | Vue simple ; pour les règles : `wf.msc` | W11 |
| `inetcpl.cpl` | Propriétés Internet | Zones de sécurité, proxy, certificats, TLS | Encore lu par des applications qui s'appuient sur les composants de Windows | W11 |
| `powercfg.cpl` | Options d'alimentation | Modes de gestion de l'alimentation | Ne pas confondre avec `powercfg.exe`, en ligne de commande | W11 |
| `timedate.cpl` | Date et heure | Heure, fuseau, horloges | Une heure fausse de plus de 5 minutes (réglage par défaut) empêche Kerberos | W11 |
| `intl.cpl` | Région | Formats, paramètres régionaux du système | *Administration › Copier les paramètres* pour l'écran d'accueil | W11 |
| `main.cpl` | Propriétés de la souris | Boutons, pointeurs | Clavier : `control keyboard` [S1] | W11 |
| `mmsys.cpl` | Son | Lecture, enregistrement, niveaux | Plus complet que la page Paramètres | W11 |
| `desk.cpl` | Affichage | Résolution, écrans | Renvoie vers Paramètres sur les versions récentes | W11 |
| `hdwwiz.cpl` | Gestionnaire de périphériques | Même console que `devmgmt.msc` | `hdwwiz.exe`, lui, ouvre l'assistant d'ajout de matériel | W11 |
| `bthprops.cpl` | Bluetooth | Périphériques Bluetooth | Renvoie vers Paramètres sur les versions récentes | W11 |
| `wscui.cpl` | Sécurité et maintenance | Alertes, état de la protection | Nom canonique : `Microsoft.ActionCenter` | W11 |
| `joy.cpl` | Contrôleurs de jeu | Tester une manette | | W11 |
| `telephon.cpl` | Téléphone et modem | Règles de numérotation | Hérité | W11 |
| `irprops.cpl` | Infrarouge | Port infrarouge | Hérité | W11 |
| `tabletpc.cpl` | Paramètres du Tablet PC | Calibrage, écran tactile | Sans intérêt sur un poste sans écran tactile | W11 |
| `access.cpl` | Options d'accessibilité | Ancien réglage | Cité par [S5], **absent de Windows 11**. Utiliser `control /name Microsoft.EaseOfAccessCenter` | Ancien |
| `sticpl.cpl` | Scanneurs et appareils photo | Ancien réglage | Cité par [S5], **absent de Windows 11** | Ancien |
| `password.cpl`, `findfast.cpl`, `mlcfg32.cpl`, `wgpocpl.cpl` | Mots de passe, FindFast, messagerie | Anciens réglages | Cités par [S5]. Absents du relevé. `mlcfg32.cpl` est lié à la messagerie Microsoft Exchange | Ancien |

### Tableau 4 - Commandes `control`

**Mots-clés courts** [S1] :

| Commande | Ouvre |
|---|---|
| `control` | Panneau de configuration |
| `control admintools` | Outils Windows (outils d'administration) |
| `control netconnections` | Connexions réseau (comme `ncpa.cpl`) |
| `control userpasswords` | Comptes d'utilisateurs |
| `control printers` | Imprimantes |
| `control folders` | Options de l'Explorateur de fichiers |
| `control schedtasks` | Planificateur de tâches |
| `control date/time` | Date et heure |
| `control international` | Région |
| `control keyboard` · `control mouse` | Clavier · Souris |
| `control desktop` · `control color` | Personnalisation · Couleurs |
| `control fonts` | Polices |
| `control telephony` | Téléphone et modem |

**Noms canoniques** (`control /name <nom>`), tous constatés sur Windows 11 :

| Nom canonique | Ouvre | Commentaire |
|---|---|---|
| `Microsoft.CredentialManager` | Gestionnaire d'identification | Mots de passe enregistrés (sites, partages, RDP). En commande : `cmdkey /list` |
| `Microsoft.NetworkAndSharingCenter` | Centre Réseau et partage | Profil réseau, paramètres de partage avancés |
| `Microsoft.ProgramsAndFeatures` | Programmes et fonctionnalités | Comme `appwiz.cpl` |
| `Microsoft.DefaultPrograms` | Programmes par défaut | |
| `Microsoft.WindowsFirewall` | Pare-feu Windows Defender | Comme `firewall.cpl` |
| `Microsoft.BitLockerDriveEncryption` | Chiffrement de lecteur BitLocker | Sauvegarder la clé de récupération. Voir [[BitLocker]] |
| `Microsoft.UserAccounts` | Comptes d'utilisateurs | |
| `Microsoft.System` | Système | Renvoie vers Paramètres |
| `Microsoft.ActionCenter` | Sécurité et maintenance | Comme `wscui.cpl` |
| `Microsoft.DeviceManager` | Gestionnaire de périphériques | Comme `devmgmt.msc` |
| `Microsoft.DevicesAndPrinters` | Périphériques et imprimantes | |
| `Microsoft.PowerOptions` | Options d'alimentation | Comme `powercfg.cpl` |
| `Microsoft.AdministrativeTools` | Outils Windows | |
| `Microsoft.Troubleshooting` | Résolution des problèmes | |
| `Microsoft.Recovery` | Récupération | Lecteur de récupération, restauration du système |
| `Microsoft.BackupAndRestore` | Sauvegarder et restaurer (Windows 7) | Solution d'image système **obsolète** [S8] |
| `Microsoft.FileHistory` | Historique des fichiers | |
| `Microsoft.StorageSpaces` | Espaces de stockage | |
| `Microsoft.IndexingOptions` | Options d'indexation | |
| `Microsoft.FolderOptions` | Options de l'Explorateur | Afficher les extensions et les fichiers cachés |
| `Microsoft.InternetOptions` | Options Internet | Comme `inetcpl.cpl` |
| `Microsoft.RemoteAppAndDesktopConnections` | Connexions RemoteApp et Bureau à distance | Abonnement à un flux RDS |
| `Microsoft.WorkFolders` | Dossiers de travail | |
| `Microsoft.SyncCenter` | Centre de synchronisation | Fichiers hors connexion |
| `Microsoft.AutoPlay` | Exécution automatique | À désactiver sur un poste durci |
| `Microsoft.DateAndTime` | Date et heure | Comme `timedate.cpl` |
| `Microsoft.RegionAndLanguage` | Région | Comme `intl.cpl` |
| `Microsoft.Sound` | Son | Comme `mmsys.cpl` |
| `Microsoft.Mouse` · `Microsoft.Keyboard` | Souris · Clavier | |
| `Microsoft.Fonts` · `Microsoft.ColorManagement` | Polices · Gestion des couleurs | |
| `Microsoft.Personalization` · `Microsoft.Taskbar` | Personnalisation · Barre des tâches | |
| `Microsoft.EaseOfAccessCenter` | Options d'ergonomie | |
| `Microsoft.TextToSpeech` · `Microsoft.PhoneAndModem` | Synthèse vocale · Téléphone et modem | |
| `Microsoft.MobilityCenter` | Centre de mobilité | Portables |
| `Microsoft.TabletPCSettings` · `Microsoft.PenAndTouch` | Tablet PC · Stylet et fonction tactile | |

### Tableau 5 - Programmes `.exe` à fenêtre

| Fichier | Nom affiché | À quoi ça sert / commentaire | Droits |
|---|---|---|---|
| **Système et diagnostic** | | | |
| `mmc.exe` | Console de gestion Microsoft | Console vide à composer soi-même | Au mieux |
| `control.exe` | Panneau de configuration | Voir tableau 4 | Utilisateur |
| `taskmgr.exe` | Gestionnaire des tâches | Aussi par `Ctrl + Maj + Échap` | Utilisateur |
| `resmon.exe` | Moniteur de ressources | Quel processus utilise le disque, le réseau ou un fichier | Utilisateur |
| `perfmon.exe` | Analyseur de performances | `perfmon /rel` : historique de fiabilité ; `perfmon /report` : rapport de diagnostic (options **À VÉRIFIER**) | Au mieux |
| `eventvwr.exe` | Observateur d'événements | Comme `eventvwr.msc` | Au mieux |
| `msinfo32.exe` | Informations système | Mode du BIOS, démarrage sécurisé, sécurité basée sur la virtualisation | Utilisateur |
| `msconfig.exe` | Configuration du système | Démarrage sans échec, démarrage sélectif. Penser à **décocher** ensuite | Admin |
| `dxdiag.exe` | Diagnostic DirectX | Carte graphique, pilotes | Utilisateur |
| `regedit.exe` | Éditeur du Registre | Exporter la clé avant toute modification | Au mieux |
| `winver.exe` | À propos de Windows | Version et numéro de build exacts | Utilisateur |
| `slui.exe` | Activation de Windows | État : `slmgr.vbs /xpr` | Utilisateur |
| `dcomcnfg.exe` | Services de composants | Comme `comexp.msc` [S5] | Admin |
| `verifier.exe` | Vérificateur de pilotes | ⚠️ **Peut provoquer des écrans bleus** : machine de test. L'interface `verifiergui.exe` est obsolète, la commande reste [S8] | Non déclaré |
| `mdsched.exe` | Diagnostic de mémoire Windows | Test de la RAM au redémarrage | Admin |
| `sigverif.exe` | Vérification des signatures de fichiers | Cherche les pilotes non signés | Utilisateur |
| `psr.exe` | Enregistreur d'actions | ⚠️ Obsolète [S8] : préférer l'Outil Capture d'écran | Utilisateur |
| `msdt.exe` | Diagnostic du support Microsoft | ⚠️ Obsolète [S8] | Utilisateur |
| **Propriétés système (un programme par onglet)** | | | |
| `systempropertiescomputername.exe` | Nom de l'ordinateur | Renommer, joindre un domaine | Admin |
| `systempropertieshardware.exe` | Matériel | | Admin |
| `systempropertiesadvanced.exe` | Paramètres système avancés | Variables d'environnement, profils, vidage mémoire | Admin |
| `systempropertiesprotection.exe` | Protection du système | Points de restauration | Admin |
| `systempropertiesremote.exe` | Utilisation à distance | Activer RDP et le NLA | Admin |
| `systempropertiesperformance.exe` | Options de performances | Effets visuels, mémoire virtuelle | Au mieux |
| `systempropertiesdataexecutionprevention.exe` | Prévention de l'exécution des données | Ne pas désactiver la protection DEP | Admin |
| **Comptes et sécurité** | | | |
| `netplwiz.exe` | Comptes d'utilisateurs (avancé) | Groupes d'un compte local. **Ne pas y activer l'ouverture de session automatique** | Admin |
| `useraccountcontrolsettings.exe` | Paramètres du contrôle de compte d'utilisateur | Niveau de l'UAC | Utilisateur |
| `credwiz.exe` | Sauvegarde des identifiants | Sauvegarder ou restaurer le Gestionnaire d'identification | Utilisateur |
| `rekeywiz.exe` | Chiffrement de fichiers EFS | Gérer et sauvegarder le certificat EFS | Utilisateur |
| `dpapimig.exe` | Migration des clés DPAPI | Après certains changements de compte | Utilisateur |
| `bitlockerwizard.exe` | Assistant BitLocker | `bitlockerwizardelev.exe` en est la version élevée | Utilisateur |
| `tpminit.exe` | Initialisation du TPM | | Au mieux |
| `mrt.exe` | Outil de suppression de logiciels malveillants | Analyse ponctuelle ; ne remplace pas l'antivirus | Utilisateur |
| **Disques, sauvegarde et récupération** | | | |
| `cleanmgr.exe` | Nettoyage de disque | | Utilisateur |
| `dfrgui.exe` | Optimiser les lecteurs | Défragmentation (disque dur) ou TRIM (SSD) | Au mieux |
| `rstrui.exe` | Restauration du système | Revenir à un point de restauration | Admin |
| `recoverydrive.exe` | Lecteur de récupération | Clé USB de dépannage ; **efface la clé** | Admin |
| `sdclt.exe` | Sauvegarder et restaurer (Windows 7) | ⚠️ Obsolète [S8] | Admin |
| `iscsicpl.exe` | Initiateur iSCSI | Connexion à une baie de stockage | Admin |
| **Réseau, partage et accès distant** | | | |
| `mstsc.exe` | Connexion Bureau à distance | `mstsc /v:SRV01`. Voir [[Mettre_en_place_RDP_dans_Active_Directory]] | Utilisateur |
| `msra.exe` | Assistance à distance | À désactiver si elle ne sert pas | Utilisateur |
| `shrpubw.exe` | Assistant de création de dossier partagé | Partager avec les droits voulus | Admin |
| `vmconnect.exe` | Connexion à un ordinateur virtuel | Avec les outils Hyper-V | Utilisateur |
| **Impression, périphériques, données** | | | |
| `printui.exe` | Interface d'impression | `printui /s /t2` : pilotes installés (option **À VÉRIFIER**) | Admin |
| `printbrmui.exe` | Migration d'imprimantes | Exporter et importer un serveur d'impression | Utilisateur |
| `hdwwiz.exe` | Ajout de matériel | Carte de bouclage, matériel ancien | Admin |
| `devicepairingwizard.exe` | Ajouter un périphérique | | Utilisateur |
| `fsquirt.exe` | Transfert de fichiers Bluetooth | | Utilisateur |
| `odbcad32.exe` | Sources de données ODBC | Deux versions du même nom : 64 bits dans `System32`, 32 bits dans `SysWOW64` | Au mieux |
| `wiaacmgr.exe` | Acquisition d'images | Scanneur | Utilisateur |
| **Logiciels et fonctionnalités** | | | |
| `optionalfeatures.exe` | Fonctionnalités de Windows | Activer Hyper-V, désactiver SMB 1.0 | Admin |
| `computerdefaults.exe` | Programmes par défaut | | Au mieux |
| `wusa.exe` | Programme d'installation des mises à jour | Installer un fichier `.msu` ; la désinstallation silencieuse est obsolète [S8] | Admin |
| `iexpress.exe` | Assistant IExpress | Crée des archives auto-extractibles ; ancien, parfois détourné | Utilisateur |
| `powershell_ise.exe` | Windows PowerShell ISE | Éditeur de scripts pour Windows PowerShell 5.1, lui-même annoncé obsolète [S8] | Utilisateur |
| **Affichage et accessibilité** | | | |
| `displayswitch.exe` | Projeter | Comme `Win + P` | Utilisateur |
| `presentationsettings.exe` | Paramètres de présentation | | Utilisateur |
| `mblctr.exe` | Centre de mobilité | Portables | Utilisateur |
| `colorcpl.exe` · `dccw.exe` · `cttune.exe` | Gestion des couleurs · Étalonnage · ClearType | | Utilisateur · Admin · Utilisateur |
| `charmap.exe` · `eudcedit.exe` | Table des caractères · Éditeur de caractères | | Utilisateur · Admin |
| `osk.exe` · `magnify.exe` · `narrator.exe` | Clavier visuel · Loupe · Narrateur | | Utilisateur |
| `utilman.exe` | Options d'ergonomie | ⚠️ Accessible depuis l'écran de connexion : son remplacement est une porte dérobée connue | Utilisateur |

**Outils de serveur**, absents du poste relevé : `servermanager.exe` (Gestionnaire de serveur [S5]), `sconfig` (menu de configuration, surtout sur [[Guide_Windows_Server_Core|Server Core]]), `dsac.exe` (Centre d'administration Active Directory), `licmgr.exe` (licences RDS [S6]), `ldp.exe` (client LDAP [S6]).

### Tableau 6 - Outils en ligne de commande

Présents sur Windows 11, sauf mention contraire. Les détails sont dans les fiches *Catalogue* liées plus bas.

| Thème | Fichiers | Commentaire |
|---|---|---|
| Informations système | `systeminfo`, `hostname`, `driverquery`, `whoami` | `whoami /all` : groupes et privilèges de la session |
| Réparation du système | `sfc`, `dism`, `chkdsk`, `reagentc` | Ordre habituel : `dism /online /cleanup-image /restorehealth`, puis `sfc /scannow` |
| Démarrage | `bcdedit`, `bcdboot` | Sauvegarder d'abord : `bcdedit /export` |
| Disques et volumes | `diskpart`, `fsutil`, `defrag`, `mountvol` | `diskpart` : la commande `clean` efface **sans confirmation** |
| Sauvegarde | `vssadmin`, `wbadmin` | Surveiller `vssadmin delete shadows` et `wbadmin delete` : gestes typiques d'un rançongiciel |
| Chiffrement | `manage-bde`, `cipher`, `tpmtool` | `manage-bde -status` |
| Services et tâches | `sc`, `schtasks`, `tasklist`, `taskkill` | Dans Windows PowerShell, écrire `sc.exe` : `sc` y est l'alias de `Set-Content` |
| Comptes et sessions | `net user`, `net localgroup`, `quser`, `qwinsta`, `logoff`, `cmdkey`, `runas` | `net` sans option d'aide : `net help` |
| Droits sur les fichiers | `icacls`, `takeown` | Sauvegarder les droits : `icacls dossier /save droits.txt /t` |
| Stratégies et audit | `gpupdate`, `gpresult`, `secedit`, `auditpol` | `auditpol /get /category:*` |
| Journaux | `wevtutil`, `wecutil` | `wevtutil cl` **efface** un journal : à surveiller |
| Certificats | `certutil`, `certreq` | `certutil -verify -urlfetch fichier.cer` contrôle la chaîne et la CRL |
| Réseau | `ipconfig`, `ping`, `tracert`, `pathping`, `nslookup`, `netstat`, `arp`, `route`, `nbtstat`, `getmac`, `netsh`, `pktmon`, `curl` | `telnet.exe` n'est pas installé, et il est obsolète [S8] : utiliser `Test-NetConnection` |
| Administration distante | `winrs`, `winrm.cmd`, `ssh` | `winrm` est un script, pas un `.exe` |
| Domaine | `nltest`, `klist`, `dsregcmd`, `w32tm` | `nltest /sc_query:exemple.local` ; `dsregcmd /status` |
| Domaine (RSAT ou serveur) | `dcdiag`, `repadmin`, `netdom`, `ntdsutil`, `dsquery`, `ldp` | Absents du poste relevé |
| Registre et DLL | `reg`, `regsvr32` | `regsvr32` exécute du code : n'enregistrer que des DLL connues |
| Performances | `typeperf`, `logman`, `relog` | Collecte de compteurs sans interface |
| Pilotes et énergie | `pnputil`, `powercfg` | `powercfg /batteryreport` |
| Arrêt | `shutdown` | `shutdown /r /t 0` ; `shutdown /a` annule |
| Activation | `slmgr.vbs`, `changepk` | `slmgr /dlv` |
| Retiré | `wmic` | Supprimé de Windows 11 24H2 et suivants [S8]. Utiliser `Get-CimInstance` |

### Tableau 7 - Pages de Paramètres `ms-settings:`

À taper dans `Win + R`. Microsoft déplace peu à peu les réglages du Panneau de configuration vers Paramètres. Noms tirés de [S7].

| Adresse | Page |
|---|---|
| `ms-settings:windowsupdate` | Windows Update |
| `ms-settings:windowsupdate-history` | Historique des mises à jour |
| `ms-settings:appsfeatures` | Applications installées |
| `ms-settings:optionalfeatures` | Fonctionnalités facultatives (c'est ici que s'ajoutent les RSAT) |
| `ms-settings:startupapps` | Applications au démarrage |
| `ms-settings:defaultapps` | Applications par défaut |
| `ms-settings:about` | Informations système, nom du PC |
| `ms-settings:activation` | Activation |
| `ms-settings:recovery` | Récupération |
| `ms-settings:troubleshoot` | Résolution des problèmes |
| `ms-settings:windowsdefender` | Sécurité Windows |
| `ms-settings:deviceencryption` | Chiffrement de l'appareil |
| `ms-settings:network-status` | Réseau et Internet |
| `ms-settings:network-ethernet` · `ms-settings:network-wifi` | Ethernet · Wi-Fi |
| `ms-settings:network-vpn` · `ms-settings:network-proxy` | VPN · Proxy |
| `ms-settings:remotedesktop` | Bureau à distance |
| `ms-settings:otherusers` | Autres utilisateurs |
| `ms-settings:signinoptions` | Options de connexion (code PIN, clé de sécurité) |
| `ms-settings:workplace` | Accès Professionnel ou Scolaire (domaine, Entra ID, MDM) |
| `ms-settings:storagesense` · `ms-settings:disksandvolumes` | Stockage · Disques et volumes |
| `ms-settings:printers` · `ms-settings:bluetooth` · `ms-settings:usb` | Imprimantes · Bluetooth · USB |
| `ms-settings:dateandtime` · `ms-settings:regionformatting` | Date et heure · Région |
| `ms-settings:powersleep` | Alimentation et veille |
| `ms-settings:developers` | Espace développeurs |
| `ms-settings:privacy` | Confidentialité |

### Tableau 8 - Dossiers spéciaux `shell:`

Noms constatés sur Windows 11.

| Commande | Ouvre | Commentaire |
|---|---|---|
| `shell:startup` | Démarrage de l'utilisateur | Ce qui s'y trouve se lance à l'ouverture de session : **à contrôler** lors d'une recherche de persistance |
| `shell:common startup` | Démarrage de tous les utilisateurs | Idem, pour toute la machine |
| `shell:programs` · `shell:common programs` | Menu Démarrer (utilisateur · tous) | |
| `shell:appsfolder` | Toutes les applications | Y compris celles du Store |
| `shell:administrative tools` · `shell:common administrative tools` | Outils d'administration | Y déposer ses propres consoles `.msc` |
| `shell:appdata` · `shell:local appdata` · `shell:localappdatalow` | Données d'applications de l'utilisateur | |
| `shell:common appdata` | `C:\ProgramData` | |
| `shell:sendto` | Menu *Envoyer vers* | |
| `shell:connectionsfolder` | Connexions réseau | Comme `ncpa.cpl` |
| `shell:printersfolder` | Imprimantes | |
| `shell:controlpanelfolder` | Tous les éléments du Panneau de configuration | |
| `shell:changeremoveprogramsfolder` | Programmes et fonctionnalités | Comme `appwiz.cpl` |
| `shell:fonts` | Polices | |

### Par où commencer : « je veux… »

| Je veux… | Taper |
|---|---|
| Changer l'adresse IP | `ncpa.cpl` |
| Joindre un domaine ou renommer le poste | `systempropertiescomputername.exe` (ou `sysdm.cpl`) |
| Voir un certificat de la machine | `certlm.msc` |
| Créer un modèle de certificat | `certtmpl.msc`, puis publier dans `certsrv.msc` |
| Contrôler les CRL de l'entreprise | `pkiview.msc` |
| Créer un utilisateur du domaine | `dsa.msc` |
| Créer un utilisateur local | `lusrmgr.msc` |
| Modifier une GPO du domaine | `gpmc.msc` |
| Ajouter une règle de pare-feu | `wf.msc` |
| Savoir pourquoi le PC a redémarré | `eventvwr.msc` |
| Voir qui a ouvert un fichier partagé | `fsmgmt.msc` |
| Agrandir une partition | `diskmgmt.msc` |
| Voir les mots de passe enregistrés | `control /name Microsoft.CredentialManager` |
| Activer Hyper-V | `optionalfeatures.exe` |
| Connaître la version exacte de Windows | `winver.exe` |

### Dépannage

| Symptôme | Cause probable | Que faire |
|---|---|---|
| « Windows ne trouve pas `certtmpl.msc` » | Rôle ou RSAT absent | Installer la fonctionnalité RSAT correspondante (tableau 2) |
| « Windows ne trouve pas `gpedit.msc` » | Édition Famille (**À VÉRIFIER**) | Vérifier l'édition avec `winver` ; ne pas utiliser les scripts trouvés en ligne qui « ajoutent » la console |
| « MMC n'a pas pu créer le composant logiciel enfichable » | DLL absente, ou `.msc` copié d'une autre machine | Installer l'outil par la voie officielle |
| La console s'ouvre, mais tout est grisé | Console non élevée, ou droits insuffisants dans le domaine | Relancer en administrateur ; vérifier la délégation |
| `compmgmt.msc /computer:` échoue | Pare-feu, service arrêté ou droits sur la cible | Ouvrir les groupes de règles d'administration distante depuis les seuls postes d'administration |
| « Cette opération a été annulée en raison de restrictions » | GPO qui masque l'élément | `gpresult /h rapport.html` |

## Risques et attaques

| Risque | Ce qui se passe | Référence |
|---|---|---|
| **Fichier `.msc` piégé** | Un `.msc` reçu par courriel ou téléchargé est ouvert par `mmc.exe`, programme signé par Microsoft, et lui fait exécuter du code | MITRE T1218.014 [S14] |
| **Fichier `.cpl` piégé** | Un `.cpl` est une DLL : un double-clic exécute son contenu | MITRE T1218.002 [S15] |
| **Persistance par le Panneau de configuration** | Une DLL est déclarée dans `HKCU\Software\Microsoft\Windows\CurrentVersion\Control Panel\Cpls`, sans droits d'administrateur | [S15] |
| **Destruction des sauvegardes** | `mmc.exe` lancé avec `wbadmin.msc delete catalog -quiet` | [S14] |
| **Déplacement latéral** | `mmc.exe compmgmt.msc /computer:` vers une autre machine, observé avec le rançongiciel Medusa | [S14] |
| **Erreur d'administration** | Mauvais disque dans `diskmgmt.msc`, mauvais attribut dans `adsiedit.msc` | Avis |
| **Identifiants exposés** | Console du domaine lancée avec un compte puissant depuis un poste bureautique | Voir [[Modele_d_administration_en_niveaux]] |

**Signes à surveiller** (avis, d'après [S14] et [S15]) : un `.msc` ou un `.cpl` ouvert **hors de `C:\Windows\System32`** ; `mmc.exe` qui lance `cmd.exe` ou `powershell.exe` ; `mmc.exe` qui se connecte à Internet ; `rundll32.exe` qui charge un `.cpl` depuis *Téléchargements* ou `AppData`.

## Protections et exigences

| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| N'ouvrir que les `.msc` et `.cpl` de Windows ; bloquer ces extensions en pièce jointe | Essentiel | Avis | Déduit de [S14] et [S15] |
| Administrer avec un compte dédié, distinct du compte bureautique | Essentiel | Avis | [[Modele_d_administration_en_niveaux]] |
| Installer les RSAT **seulement** sur les postes d'administration | Essentiel | Avis | Moindre fonctionnalité |
| Bloquer `mmc.exe` là où il n'est pas nécessaire (contrôle des applications) | Renforcé | Recommandation | MITRE M1038 et M1042 [S14] |
| Bloquer les `.cpl` inconnus (AppLocker, App Control) et protéger les emplacements où ils se déposent | Renforcé | Recommandation | MITRE M1038 et M1022 [S15] |
| Limiter les éléments visibles du Panneau de configuration par GPO | Renforcé | Avis (réglage documenté) | [S2] |
| Limiter les composants enfichables autorisés et interdire le mode auteur par GPO | Renforcé | Avis (réglage constaté) | Modèle `MMC.admx` de Windows 11 |

**Où sont ces GPO** (libellés lus dans les modèles d'administration de Windows 11, sous *Configuration utilisateur › Modèles d'administration*) :

| Emplacement | Paramètre | Effet |
|---|---|---|
| Panneau de configuration | *Masquer les éléments du Panneau de configuration spécifiés* | Masque les éléments listés, par nom canonique |
| Panneau de configuration | *N'afficher que les éléments du Panneau de configuration spécifiés* | Tout le reste disparaît |
| Panneau de configuration | *Interdire l'accès au Panneau de configuration et à l'application Paramètres du PC* | Blocage complet, pour une borne ou un kiosque |
| Panneau de configuration | *Visibilité de la page des paramètres* | Masque des pages `ms-settings:` |
| Composants Windows › Console de gestion Microsoft | *Interdire à l'utilisateur de basculer en mode auteur* | Consoles utilisables, non modifiables |
| Composants Windows › Console de gestion Microsoft | *Restreindre les utilisateurs à l'utilisation de la liste des composants logiciels enfichables explicitement autorisés* | Seuls les composants autorisés s'ouvrent |

> **Masquer n'est pas protéger.** Une console cachée peut être remplacée par PowerShell ou par un outil équivalent. La vraie limite, ce sont les **droits du compte** ; le masquage réduit les erreurs, pas les attaques.

## Exercice pratique en lab isolé

Ces trois exercices **lisent seulement** : ils ne modifient rien.

### Exercice 1 - Quelles consoles sont présentes sur ma machine ?

```powershell
$attendues = [ordered]@{
  'Poste'          = 'compmgmt','services','taskschd','eventvwr','devmgmt','diskmgmt','fsmgmt','lusrmgr','gpedit','secpol','certmgr','certlm','wf','tpm'
  'Annuaire (RSAT)' = 'dsa','dssite','domain','adsiedit','gpmc'
  'Reseau (RSAT)'  = 'dnsmgmt','dhcpmgmt'
  'PKI (RSAT)'     = 'certsrv','certtmpl','pkiview'
}
foreach ($famille in $attendues.Keys) {
  foreach ($nom in $attendues[$famille]) {
    [pscustomobject]@{
      Famille = $famille
      Console = "$nom.msc"
      Present = Test-Path "$env:SystemRoot\System32\$nom.msc"
    }
  }
}
```

À observer : les familles RSAT à `False` sur un poste ordinaire, à `True` sur un poste d'administration.

### Exercice 2 - Les fichiers sont-ils signés ?

```powershell
Get-ChildItem "$env:SystemRoot\System32\*" -Include *.msc, *.cpl |
  Get-AuthenticodeSignature |
  Group-Object { [IO.Path]::GetExtension($_.Path) }, Status |
  Select-Object Name, Count
```

À observer : toutes les signatures doivent être `Valid`. Un fichier `NotSigned` ou `HashMismatch` est à examiner.

### Exercice 3 - Y a-t-il des consoles à un endroit inhabituel ?

```powershell
# 1. Des .msc ou .cpl dans les dossiers où arrivent les téléchargements
Get-ChildItem "$env:USERPROFILE\Downloads", "$env:USERPROFILE\Desktop", $env:TEMP -Include *.msc, *.cpl -Recurse -File -ErrorAction SilentlyContinue |
  Select-Object FullName, CreationTime

# 2. La clé de persistance décrite par MITRE : absente sur un poste sain, en général
Test-Path 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Control Panel\Cpls'
```

**Résultats obtenus** le 2027-01-02, sur un Windows 11 Professionnel sans RSAT :

| Exercice | Résultat |
|---|---|
| 1 | Les 14 consoles de la famille *Poste* sont présentes ; les 10 consoles RSAT sont absentes |
| 2 | 18 `.cpl` et 22 `.msc`, tous `Valid` |
| 3 | Aucun fichier trouvé, clé absente (`False`) |

Non essayé : l'ouverture des consoles de serveur (tableau 2), faute de Windows Server et de RSAT sur ce poste.

## Fiches liées
- Administrer : [[Guide_RSAT]] · [[Guide_PowerShell]] · [[Guide_Windows_Server_Core]] · [[Guide_Sysinternals]] · [[Administrer_Active_Directory_en_PowerShell]]
- Commandes : [[Catalogue_Systeme_et_processus]] · [[Catalogue_Services_taches_journaux]] · [[Catalogue_Comptes_et_sessions]] · [[Catalogue_Fichiers_disques_droits]] · [[Catalogue_Reseau_et_diagnostic]]
- Sécurité : [[Durcissement_d_un_poste_Windows]] · [[Comptes_locaux_et_LAPS]] · [[GPO_de_securite]] · [[Modele_d_administration_en_niveaux]] · [[Guide_Pare_feu_Windows]]
- Certificats : [[Magasins_de_confiance_par_systeme]] · [[Modeles_et_inscription_automatique_AD_CS]]

## Sources
- [S1] *Executing Control Panel Items*, Microsoft, page, 2025-03-11 — https://learn.microsoft.com/en-us/windows/win32/shell/executing-control-panel-items
- [S2] *Canonical Names of Control Panel Items*, Microsoft, page, 2025-04-15 — https://learn.microsoft.com/en-us/windows/win32/shell/controlpanel-canonical-names
- [S3] *Windows Tools*, Microsoft, page, 2026-09-06 — https://learn.microsoft.com/en-us/windows/client-management/client-tools/administrative-tools-in-windows
- [S4] *mmc*, Microsoft, page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/mmc
- [S5] *Throw Away Your Mouse! A List of Windows Snap-ins and Applets*, Microsoft (Ask the Directory Services Team), version 3.0, 2024-07-25 (première parution en 2008) — https://techcommunity.microsoft.com/blog/askds/throw-away-your-mouse-a-list-of-windows-snap-ins-and-applets/395183
- [S6] *Remote Server Administration Tools*, Microsoft, page, 2026-02-24 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/system-management-components/remote-server-administration-tools
- [S7] *Launch Windows Settings*, Microsoft, page, 2026-11-02 — https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings
- [S8] *Deprecated features in the Windows client*, Microsoft, page, 2026-12-14 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S9] *STEP 2 Configure APP1*, Microsoft, page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-access/directaccess/tlg-otp-securid/step-2-configure-app1
- [S10] *Clean up AD DS server metadata*, Microsoft, page, 2025-12-01 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/deploy/ad-ds-metadata-cleanup
- [S11] *Migrate a Certification Authority in Windows Server*, Microsoft, page, 2026-05-21 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/migrate-certification-authority
- [S12] *Find servers that hold FSMO roles*, Microsoft, page, 2026-02-18 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/active-directory/find-servers-holding-fsmo-role
- [S13] *Internet Authentication Service and Network Policy Server*, Microsoft, page, 2025-03-12 — https://learn.microsoft.com/en-us/windows/win32/nps/internet-authentication-service-vs-network-policy-server
- [S14] *System Binary Proxy Execution - MMC (T1218.014)*, MITRE, version 3.0, 2026-05-12 — https://attack.mitre.org/techniques/T1218/014/
- [S15] *System Binary Proxy Execution - Control Panel (T1218.002)*, MITRE, version 3.0, 2026-11-04 — https://attack.mitre.org/techniques/T1218/002/
