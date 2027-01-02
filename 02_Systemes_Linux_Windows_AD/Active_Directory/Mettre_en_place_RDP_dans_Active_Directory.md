---
id: SAV-02-020
titre: Mettre en place RDP dans Active Directory - quatre niveaux de sécurité
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Active_Directory
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.2
date_verification: 2027-01-02
sources:
  - titre: "Enable Remote Desktop on your PC"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remotepc/remote-desktop-allow-access
  - titre: "Set-GPRegistryValue (GroupPolicy)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/grouppolicy/set-gpregistryvalue
  - titre: "New-NetFirewallRule (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netfirewallrule
  - titre: "Windows Firewall Rules"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules
  - titre: "Remote Desktop Services enrolling for TLS certificate from an Enterprise CA"
    organisme: Microsoft (Ask the Directory Services Team)
    version: "article"
    date: 2024-08-19
    url: https://techcommunity.microsoft.com/blog/askds/remote-desktop-services-enrolling-for-tls-certificate-from-an-enterprise-ca/4137437
  - titre: "Remote Credential Guard"
    organisme: Microsoft
    version: "page"
    date: 2026-11-17
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/remote-credential-guard
  - titre: "Account lockout threshold"
    organisme: Microsoft
    version: "page"
    date: 2026-12-23
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/account-lockout-threshold
  - titre: "Deny log on through Remote Desktop Services"
    organisme: Microsoft
    version: "page"
    date: 2026-12-23
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/deny-log-on-through-remote-desktop-services
  - titre: "Remote Services - Remote Desktop Protocol (T1021.001)"
    organisme: MITRE ATT&CK
    version: "1.4"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1021/001/
  - titre: "New-NetIPsecRule (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2026-06-24
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecrule
  - titre: "Guidance about how to configure protected accounts"
    organisme: Microsoft
    version: "page"
    date: 2025-09-23
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/how-to-configure-protected-accounts
  - titre: "Virtual Smart Card Overview"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/virtual-smart-cards/virtual-smart-card-overview
  - titre: "Get Started with Virtual Smart Cards - Walkthrough Guide"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/virtual-smart-cards/virtual-smart-card-get-started
  - titre: "Certificate Requirements and Enumeration"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/smart-cards/smart-card-certificate-requirements-and-enumeration
  - titre: "Interactive logon - Require Windows Hello for Business or smart card"
    organisme: Microsoft
    version: "page"
    date: 2026-12-23
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/interactive-logon-require-smart-card
  - titre: "Set-ADUser (ActiveDirectory)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/set-aduser
  - titre: "Remote Desktop sign-in with Windows Hello for Business"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/rdp-sign-in
  - titre: "Configure single sign-on (SSO) for Microsoft Entra joined devices"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/hello-hybrid-aadj-sso
  - titre: "Add-CACrlDistributionPoint (ADCSAdministration)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/adcsadministration/add-cacrldistributionpoint
  - titre: "Add-DnsClientNrptRule (DnsClient)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/dnsclient/add-dnsclientnrptrule
  - titre: "Remote Desktop Services roles"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-roles
  - titre: "Deploy your Remote Desktop environment"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-deploy-infrastructure
  - titre: "License Remote Desktop Services with Client Access Licenses (CALs)"
    organisme: Microsoft
    version: "page"
    date: 2026-04-02
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-client-access-license
  - titre: "New-RDSessionDeployment (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/new-rdsessiondeployment
  - titre: "Add-RDServer (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/add-rdserver
  - titre: "Set-RDLicenseConfiguration (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rdlicenseconfiguration
  - titre: "Use certificates in Remote Desktop Services"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remote-desktop-services-certificates
  - titre: "Set-RDCertificate (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2026-09-23
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rdcertificate
  - titre: "Set-RDSessionCollectionConfiguration (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rdsessioncollectionconfiguration
  - titre: "New-RDSessionCollection (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/new-rdsessioncollection
  - titre: "Remote Desktop Services - Access from anywhere"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-plan-access-from-anywhere
  - titre: "Set-RDDeploymentGatewayConfiguration (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rddeploymentgatewayconfiguration
  - titre: "Win32_TSGatewayConnectionAuthorizationPolicy class"
    organisme: Microsoft
    version: "page"
    date: 2020-12-11
    url: https://learn.microsoft.com/en-us/windows/win32/termserv/win32-tsgatewayconnectionauthorizationpolicy
  - titre: "Create method of the Win32_TSGatewayResourceAuthorizationPolicy class"
    organisme: Microsoft
    version: "page"
    date: 2020-12-11
    url: https://learn.microsoft.com/en-us/windows/win32/termserv/create-win32-tsgatewayresourceauthorizationpolicy
  - titre: "Plan Multifactor Authentication for Remote Desktop Services"
    organisme: Microsoft
    version: "page"
    date: 2026-02-16
    url: https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-plan-mfa
  - titre: "New-RDRemoteApp (RemoteDesktop)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/remotedesktop/new-rdremoteapp
  - titre: "New-NetIPsecAuthProposal (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecauthproposal
  - titre: "New-NetIPsecPhase1AuthSet (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecphase1authset
  - titre: "Securing End-to-End IPsec Connections by Using IKEv2 in Windows Server 2012"
    organisme: Microsoft
    version: "page"
    date: 2021-11-12
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/securing-end-to-end-ipsec-connections-by-using-ikev2
  - titre: "Planning Certificate-based Authentication"
    organisme: Microsoft
    version: "page"
    date: 2021-11-12
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/jj721513(v=ws.11)
  - titre: "Manage Windows Firewall With the Command Line"
    organisme: Microsoft
    version: "page"
    date: 2026-10-08
    url: https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-with-command-line
  - titre: "Set-NetFirewallSetting (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/set-netfirewallsetting
  - titre: "New-NetIPsecMainModeRule (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecmainmoderule
  - titre: "New-NetIPsecQuickModeCryptoProposal (NetSecurity)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecquickmodecryptoproposal
  - titre: "certreq"
    organisme: Microsoft
    version: "page"
    date: 2026-01-02
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certreq_1
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Mettre en place RDP dans Active Directory : quatre niveaux de sécurité

## L'essentiel en 3 lignes
- Le même Bureau à distance se monte de quatre façons : **à la main**, **par GPO**, **par GPO avec certificat**, puis **durci** (poste imposé, identifiants protégés, carte à puce). Chaque étape garde les acquis de la précédente.
- Le **certificat prouve l'identité de la machine**, pas celle de l'utilisateur : à l'étape 3, un **mot de passe volé fonctionne toujours**.
- L'étape 4 répond à ce point : on limite **d'où** l'on se connecte, on n'envoie plus ses identifiants, et la **carte à puce** remplace le mot de passe.

## Fonctionnement

### Les quatre étapes comparées

| Protection | Étape 1 : manuel | Étape 2 : GPO | Étape 3 : GPO + certificat | Étape 4A : durci | Étape 4B : + carte à puce |
|---|---|---|---|---|---|
| Connexion chiffrée | ✅ | ✅ | ✅ | ✅ | ✅ |
| Réglages imposés et identiques partout | ❌ | ✅ | ✅ | ✅ | ✅ |
| Identité de `Process` prouvée par votre autorité | ❌ | ❌ | ✅ | ✅ | ✅ |
| Connexion limitée à un poste précis | ❌ | ❌ | ❌ | ✅ | ✅ |
| Identifiants non déposés sur `Process` | ❌ | ❌ | ❌ | ✅ | ✅ |
| Identité de l'utilisateur renforcée (deux facteurs) | ❌ | ❌ | ❌ | ❌ | ✅ |

| Étape | Ce qu'elle ajoute | Ce qui reste faible | Usage conseillé (avis) |
|---|---|---|---|
| 1. RDP manuel | La connexion fonctionne | Réglages faits à la main, identité de `Process` non prouvée par IP | Apprendre, dépanner en labo |
| 2. GPO | Réglages imposés et centralisés | Certificat autosigné | Minimum pour un parc |
| 3. GPO et certificat | `Process` prouve son identité | Un mot de passe volé fonctionne encore | Cible normale en entreprise |
| 4A. Durcissement | Moins d'accès, identifiants mieux protégés | Pas de second facteur | Serveurs |
| 4B. Carte à puce | Il faut la carte **et** son code | Un attaquant déjà présent sur le poste peut agir pendant la session | Administration, serveurs sensibles |

**Deux compléments**, qui ne sont pas des niveaux de plus :

| Complément | Il répond à | À lire après |
|---|---|---|
| **Étape 5 : RDS** | « Plusieurs utilisateurs doivent travailler sur un serveur, par un seul point d'entrée » | L'étape 3 |
| **Option : IPsec avec certificat** | « Imposer un poste précis, alors qu'il n'est **pas** dans le domaine » | Les points 3.5 et 4.1 |

### Les notions à connaître

- **RDP** (*Remote Desktop Protocol*) : protocole du Bureau à distance, port **3389** en TCP et UDP ([[RDP_fonctionnement]]).
- **Hôte et client** : l'hôte **reçoit** la connexion (`Process`), le client la **lance** avec `mstsc` (`VM-Tiny`). L'hôte doit être un Windows Professionnel, Entreprise, Éducation ou Server ; l'édition Famille ne peut être que client [S1].
- **GPO** (*Group Policy Object*) : ensemble de réglages stocké dans l'AD et appliqué aux machines d'une OU ([[GPO_de_securite]]).
- **OU** (*unité d'organisation*) : dossier de l'annuaire auquel on lie une GPO.
- **NLA** (*Network Level Authentication*) : l'utilisateur s'authentifie **avant** l'ouverture de la session [S1]. Sans elle, n'importe qui obtient l'écran de connexion.
- **Certificat autosigné** : signé par la machine elle-même. Il **chiffre**, mais ne prouve rien : un attaquant peut fabriquer le même.
- **Certificat d'autorité** : signé par votre AC, que les postes approuvent déjà. Lui **prouve** le nom de la machine.
- **Remote Credential Guard** : mode où les demandes Kerberos sont renvoyées au poste de départ ; les identifiants ne vont jamais sur la machine distante [S6].

**Deux questions à ne pas confondre** :

```mermaid
flowchart LR
    U["Utilisateur<br/>sur VM-Tiny"] -->|"Qui es-tu ?<br/>mot de passe ou carte à puce"| P["Process"]
    P -->|"Suis-je bien Process ?<br/>Kerberos ou certificat"| U
```

Le certificat de l'étape 3 ne répond qu'à la flèche du bas. La carte à puce de l'étape 4B répond à celle du haut.

**Pourquoi se connecter par nom ?** Par **nom**, le client demande un ticket Kerberos pour `Process` : seul le vrai `Process` peut l'utiliser, la machine est donc déjà vérifiée. Par **adresse IP**, Kerberos n'est normalement pas employé : il ne reste que le certificat, d'où l'avertissement ([[Kerberos_et_NTLM]]).

### Le labo et les paramètres

| Machine | Rôle | Adresse |
|---|---|---|
| `VM-AD` | Contrôleur du domaine `exemple.local`, DNS, autorité `Lab-Issuing-CA-G1` | `10.60.0.10` |
| `Process` | Reçoit la connexion RDP (Windows Pro, Entreprise ou Server) | `10.60.0.20` |
| `VM-Tiny` | Se connecte à `Process` | `10.60.0.30` |

Toutes les commandes se tapent dans **Windows PowerShell 5.1 en administrateur**. Collez d'abord ce bloc dans **chaque** console ouverte ; seules ces valeurs changent d'un domaine à l'autre.

```powershell
$Domaine = "exemple.local"             # nom DNS du domaine
$NetBIOS = "EXEMPLE"                   # nom court du domaine
$DN      = "DC=exemple,DC=local"       # nom LDAP du domaine
$Hote    = "Process.exemple.local"     # machine qui reçoit le RDP
$IPHote  = "10.60.0.20"
$Reseau  = "10.60.0.0/24"
$IPPoste = "10.60.0.30"                # VM-Tiny, seul poste autorisé à l'étape 4
```

> **Avant chaque étape** : prenez un point de contrôle des trois VM, et gardez la **console Hyper-V** de `Process` ouverte. Elle fonctionne même si le RDP est coupé. Un point de contrôle de contrôleur de domaine est une facilité de labo, **pas une sauvegarde** de production.

---

### Étape 1 : RDP manuel

**But** : comprendre les trois verrous du RDP (service, pare-feu, autorisation) en les ouvrant un par un.

#### 1.1 Créer un compte de test (`VM-AD`)

```powershell
New-ADUser -Name "rdp-test" -SamAccountName "rdp-test" -UserPrincipalName "rdp-test@$Domaine" `
  -AccountPassword (Read-Host "Mot de passe" -AsSecureString) -Enabled $true
```

C'est un utilisateur **ordinaire** : on évite d'utiliser l'administrateur du domaine pour se connecter à distance, car son mot de passe ouvrirait tout le domaine.

Si le mot de passe est refusé car trop simple, le compte est parfois créé mais **désactivé**. Dans ce cas :

```powershell
Set-ADAccountPassword rdp-test -Reset -NewPassword (Read-Host "Mot de passe" -AsSecureString)
Enable-ADAccount rdp-test
```

#### 1.2 Activer le RDP (`Process`)

```powershell
Set-ItemProperty "HKLM:\System\CurrentControlSet\Control\Terminal Server" -Name fDenyTSConnections -Value 0
Enable-NetFirewallRule -Group "@FirewallAPI.dll,-28752"
Add-LocalGroupMember -SID "S-1-5-32-555" -Member "$NetBIOS\rdp-test"
```

| Ligne | Rôle |
|---|---|
| 1 | Accepte les connexions RDP (`fDeny… = 0` : « ne pas refuser ») |
| 2 | Ouvre le port 3389 dans le pare-feu |
| 3 | Autorise `rdp-test` à se connecter |

**Pourquoi ces codes ?** `@FirewallAPI.dll,-28752` désigne le groupe de règles « Bureau à distance » et `S-1-5-32-555` le groupe « Utilisateurs du Bureau à distance », **quelle que soit la langue** de Windows. Ce groupe de règles contient trois règles : TCP, UDP et contrôle à distance (*Shadow*).

Vérifiez :

```powershell
Get-NetTCPConnection -LocalPort 3389 -State Listen    # une ligne = le service écoute
Get-LocalGroupMember -SID "S-1-5-32-555"              # rdp-test doit apparaître
```

#### 1.3 Tester et se connecter (`VM-Tiny`)

```powershell
Test-NetConnection $Hote -Port 3389     # TcpTestSucceeded : True
mstsc /v:$Hote
```

Connectez-vous avec `EXEMPLE\rdp-test`.

#### 1.4 Observer la différence entre nom et adresse

Fermez la session, puis reconnectez-vous par l'adresse IP :

```powershell
mstsc /v:$IPHote
```

- **Par nom** : Kerberos vérifie déjà la machine.
- **Par IP** : un avertissement signale un certificat autosigné. Cliquez sur **Afficher le certificat** avant d'accepter et regardez **Délivré par** : ce devrait être `Process.exemple.local`, donc un certificat que la machine s'est signé elle-même.

> Ne cochez pas « Ne plus me demander » : vous ne verriez plus l'avertissement aux étapes suivantes.

#### Si ça bloque

| Message | Solution |
|---|---|
| `TcpTestSucceeded : False` | Refaire le point 1.2 |
| « Le compte n'est pas autorisé à se connecter à distance » | Refaire la ligne 3, puis rouvrir la connexion |
| Identifiants refusés | Écrire `EXEMPLE\rdp-test`, et vérifier que le compte est activé |

**Limite de l'étape 1** : sur 50 machines, il faut tout refaire 50 fois, et rien n'empêche quelqu'un de modifier un réglage.

---

### Étape 2 : RDP par GPO, sans certificat

**But** : ne plus rien régler à la main sur `Process`.

#### 2.1 Annuler les réglages manuels (`Process`)

```powershell
Set-ItemProperty "HKLM:\System\CurrentControlSet\Control\Terminal Server" -Name fDenyTSConnections -Value 1
Disable-NetFirewallRule -Group "@FirewallAPI.dll,-28752"
Remove-LocalGroupMember -SID "S-1-5-32-555" -Member "$NetBIOS\rdp-test"
```

Vérifiez depuis `VM-Tiny` que la connexion est bien refusée. **Ne sautez pas ce point** : les règles de pare-feu locales s'ajoutent par défaut à celles des GPO, une règle oubliée ici laisserait donc un passage ouvert à l'étape 4.
![Capture d'écran 2027-01-02 072604](data:image/png;base64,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HnCJ0XXoTAKoGjkSKXWVqHx3C7YcGoExI1owIi0Dl48Q44xEWloK6iorg5PShSaEE8Ua93JcPqIZb1TKk8htsYzC+KYW/XxiBM5v3Ym6lvHImqK+D34kLM1b0DjqJtwZzId232I+tJ9HIm1UaN+HxmZiTHACOTm/Na8qE8jVtSBz7rfxNSVPI85vRd2WJozPmoLLR8ifa949EPyMnW/Ct1pOt+7AGNz67QxhMrdm7NzyCWrrlLrY0gzr3O/Dfrm63ai+EGO9iuHiK3f09DQMzx91Ms13UTtSe3yM9nE5Ls8YhYOvvoo3lPWRk/6Jx9PsOIlhtZ9HGOxrJCzN7+Kdd/XKneC+DkU5F+KtP8PwJnkwKa/+sbhGf72lxrwsSOTc0qSg+70ximd0vowwuaaY1ZF47A3qQPd6R0RERETJsEX93WWyAOhzkzL++c9/xpw5c3QnYFQnavzb3/6WtHxbJEmSxJVaC667Bnemj8XhQwfx8fEuw7/TLr8UhW9sFqMTERERERER0QAUtUEhz3olhp93HqTWFrTDYvj3BReOwKqPtovRiYiIiIiIiGgAitqgYKTp5FmMvEjsc05EREREREREg0HCDQpERERERERENHhFfcsDEREREREREZGIDQpEREREREREFDc2KBARERERERFR3NigQERERERERERxY4MCEREREREREcWNDQpEREREREREFDc2KBARERERERFR3NigQERERERERERxY4MCEREREREREcWNDQpEREREREREFDc2KBARERERERFR3NigQERERERERERxY4MCEREREREREcUtxgYFP1wWCyyaJcsbAAJeZFmy4A2I4bX8cBmFiSl+z/G7LLC4/OLq2JzjvIsMy+J3yccsy4uA+DmmMpgcvz5Fe466oFMTRERERERElEQWSZIkcWUkP1yWImQ0VKHAKm6Lpjtxe1DAi6z8OmSiFhklseStj5YDZmXxw2XJASokFDv0PseiD5dby++F11aAAqvcuFKU0YCqPp1hIiIiIiKi/i3GHgoDT6C8FMgrRGEeUFre5x+/mzIvix0ZNrPPA4RDbkwAAFuGXdxKRERERERESdbNBgWxO3wA3qzQsIiwHvgNXmRph0sAkfEDoTChbutyGJcrK4ld2QMoLwXycq2w5uYBpeXycADN9vByyE/2faiG26YOLTDLu7bsSjivMtQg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)

#### 2.2 Préparer l'AD (`VM-AD`)

Une OU par rôle, et un groupe pour les accès :

```powershell
New-ADOrganizationalUnit -Name "Serveurs-RDP" -Path $DN
New-ADOrganizationalUnit -Name "Postes-RDP" -Path $DN
Get-ADComputer Process | Move-ADObject -TargetPath "OU=Serveurs-RDP,$DN"
Get-ADComputer VM-Tiny | Move-ADObject -TargetPath "OU=Postes-RDP,$DN"

New-ADGroup -Name "GG-RDP-Process" -GroupScope Global -Path "OU=Serveurs-RDP,$DN"
Add-ADGroupMember "GG-RDP-Process" -Members "rdp-test"
```

Donner ou retirer un accès revient ensuite à modifier ce groupe. Relisez-le régulièrement : MITRE recommande de contrôler qui peut se connecter en RDP [S9].

#### 2.3 Créer la GPO (`VM-AD`)

```powershell
New-GPO -Name "RDP-Process" | New-GPLink -Target "OU=Serveurs-RDP,$DN"

$cle = "HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName fDenyTSConnections -Type DWord -Value 0
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName UserAuthentication -Type DWord -Value 1
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName SecurityLayer -Type DWord -Value 2
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName MinEncryptionLevel -Type DWord -Value 3

New-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP TCP" -Direction Inbound `
  -Protocol TCP -LocalPort 3389 -Profile Domain -RemoteAddress $Reseau -Action Allow
New-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP UDP" -Direction Inbound `
  -Protocol UDP -LocalPort 3389 -Profile Domain -RemoteAddress $Reseau -Action Allow
```

`Set-GPRegistryValue` écrit un réglage de registre **dans la GPO** [S2] ; `-PolicyStore domaine\GPO` y range la règle de pare-feu [S3].

| Réglage | Nom dans l'éditeur de GPO | Effet |
|---|---|---|
| `fDenyTSConnections = 0` | Autoriser les utilisateurs à se connecter à distance à l'aide des services Bureau à distance | Autorise le RDP |
| `UserAuthentication = 1` | Requérir l'authentification utilisateur […] au niveau du réseau | Impose la NLA |
| `SecurityLayer = 2` | Nécessite l'utilisation d'une couche de sécurité spécifique […] (RDP) : **SSL** | Impose TLS |
| `MinEncryptionLevel = 3` | Définir le niveau de chiffrement de la connexion client : **Niveau élevé** | Chiffrement élevé, **seulement** pour l'ancien chiffrement RDP natif |

Ces réglages sont sous *Configuration ordinateur* > *Stratégies* > *Modèles d'administration* > *Composants Windows* > *Services Bureau à distance* > *Hôte de la session Bureau à distance*.

![Capture d'écran 2027-01-02 073539](data:image/png;base64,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cnZ9h825xhJP/4hoSjrz+HIsMC9DPtyKn+Vm4bMxjhER0cTAQBMREU15c757CIdKDmC5sXG1ulfRw0vnoeyxLXh5rZq+vPl2HNq5DMAylG/qRbme/9FedTkb5qGs9SlAy6/W4zRbSMiffwC3dYq/riT2AdZtWZWduw4/3ARt+doteKakFmVz7crZ9H2u3blamJuJG3o2Y/ns+3FErM+qf0Q0Jc357iHUY7X2WnMdFqwF6rVfrnQ6Bqj73YVfq6+LDEoREVFKkGRZViISJMl8l4howvvBDi/uW3e3cb+5uRnd3d3Yvn27kXb+/HlkZWUZ9600Njaiu7sbu3fvFg9FqKioQF1dnZg8aXR0dCA/P19MThnHjh3DB2d+RkwmIiIiIpoUBs+/iry8PDHZcOnSJZw8eVJMjtv8+fMBADNmzBAPGfr7+zFz5kwxGYODg5zRREREREREREREycFAExERERERERERJQUDTURERERERERElBQMNBERERERERERUVIw0EREREREREREREnBQBMRERERERERESUFA01ERERERERERJQUDDQREREREREREVFSMNBERERERERERERJwUATERERERERERElBQNNREREAM48vhwLZl9n3B46DOD0Hqws2oMzYuZUNhH7bCWZ53H4fiyYvRwNp8UDSRZvO8k8N7NE6k0k70hZtRHvGMViVTcRERGlBAaaiIhoyjvz+HIsb74dh85eQN/ZC+g7+xSw9jo89IKYMwanD79Ox1LNROprTKfQ8GgvHuw8hLK54rEE6eNiOT5JbOdKsjwXjdOxEUmBMUr6OREREZGIgSYiIpriTuFwM/DgY+swx0hbhofPXsDDt0RkjG3uOvy81VyPidOxVDOR+hrTPJS1Jimw4TguSWznSnI8p2SboGNERERECWGgiYiIprbTz+IZ3I6lDh9+D28QltRBmxlhLLW7H0f0NG22hHkp3srHTzkfs0mLbCO83OiIqT9G21ZsykccL9qDBvH8zDN3zOXM923qjuybzRJE8b45XS+bvxnHrdKtziPB8QM68FC8fTy9ByuL7sdDRVr+oofxw3s343jPZizX89u2Y2Jzbk7jFfW42J2nBct6rZjOO7LuDjQk8Twty0aM7f04EpEn+poy6hGeO5bnajmGp0Z2TkRERJQQBpqIiIic9GyGv1BbUte5BS8/ugdnoH5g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mnwSqrNNdfpcaD1jkz9efheaYC4vozagLdmK9xyEOtxFMvJ6JDWwEU/f4m3HSoz6Cx4IAU0u+CGhtQmoeUC2H0v/KPoijqNbQZ6QxVGejCK3w+PsV7Awz4XijOnwtMroCgRRYJt3FOdBRERENMUw0ERERBOAC5XZ5pkmocSCDrbUjbyNmSqBYVTNEfMky1idg2iM23HLKIULre0uNEEL5gDWY+ke477EzapvCqq61PubTkwLL0+0zJsq50FERESU+hhoIiKiCULBAj2o4ZfUGSVuBbk+baaPOT0ebhmleS40R+zXpAcbRsEtoxRpeMSoyIVKY68fi3OwItThb3XBl5vIr+9ZtDOasYqgoKgUqC5OA0plbSN0p7EcYV+sxgBxljWz65s/vL9UQe0wavIk9MEmLzDy8yAiIiKaYhhoIiKiCUDGAzUSivWlS8X6ny8hfaukzjRxK8jVN+mOrMhEQVVXECjWl0O5UNpr3mtJEFediK43Ix1oGUaV2+YcLOtVULU3hB6tjuwmGb218e5RZNOOmK6P1Qi4i2TkQUFpkaKl2I3laPoijgG0PPGUNbPpmzuEvTXQlslNQ1NpUJvlZJFXbDOh8yAiIiKaWiRZlvV3iREkSfv1FSKiCe4HO7y4b93dxv3m5mZ0d3dj+/btRtr58+eRlZVl3LfS2NiI7u5u7N69WzwUoaKiAnV1dWLypNHR0YH8/HwxmYiIiIiIxlBnZyf2798f87PGpUuXcPLkSTE5bvPnzwcAzJgxQzxk6O/vx8yZM8VkDA4OckYTERERERERERElBwNNRERERERERESUFAw0ERERERERERFRUjDQREREREREREREScFAExERERERERERJQUDTURERERERERElBQMNBERERERERERUVIw0EREREREREREREnBQBMRERERERERESUFA01ERERERERERJQUDDQREREREREREVFSSLIsK2IiAEiSJCYREU1IP9jhxX3r7jbuNzc3o7u7G9u3bzfSzp8/j6ysLOO+lcbGRnR3d2P37t3ioQgVFRWoq6sTkyeNjo4OMYmIiIiIiK6A/fv3x/yscenSJZw8eVJMjtv8+fMBADNmzBAPGfr7+zFz5kwxGYODgww0EdHkx0ATERERERFNBvF81hjvQBOXzhERERERERERUVJwRhMRTXrjMaPpW9/6lphMREREREQ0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)

> **À savoir sur `MinEncryptionLevel`** : l'aide de Windows précise que ce réglage ne s'applique **pas** au chiffrement SSL/TLS. Avec `SecurityLayer = 2`, c'est donc TLS qui protège la connexion, et cette ligne n'est qu'un filet de sécurité.

#### 2.4 Autoriser le groupe (`VM-AD`)

`gpmc.msc` : clic droit sur la GPO `RDP-Process` > *Modifier*, puis :

1. *Configuration ordinateur* > *Préférences* > *Paramètres du Panneau de configuration* > *Utilisateurs et groupes locaux*.
2. Clic droit > *Nouveau* > *Groupe local*. Action : **Mettre à jour** (elle ajoute sans vider le groupe).
3. Nom du groupe : **Utilisateurs du Bureau à distance (intégré)**.
4. *Ajouter* > `EXEMPLE\GG-RDP-Process`.

#### 2.5 Appliquer et vérifier (`Process`)

```powershell
gpupdate /force
gpresult /r /scope computer                  # RDP-Process doit être dans les GPO appliquées
Get-LocalGroupMember -SID "S-1-5-32-555"     # GG-RDP-Process doit apparaître
```

Si la GPO n'apparaît pas, redémarrez `Process` : il vient de changer d'OU. Connectez-vous ensuite depuis `VM-Tiny`, par nom puis par IP.

**À observer** : la connexion marche sans réglage manuel, mais l'avertissement par IP est toujours là. La GPO impose des règles, elle ne prouve pas l'identité de la machine.

---

### Étape 3 : RDP par GPO, avec certificat

**But** : `Process` présente un certificat signé par `Lab-Issuing-CA-G1`, et `VM-Tiny` refuse toute machine qui ne prouve pas son identité.

```mermaid
sequenceDiagram
    participant A as VM-AD (AC)
    participant P as Process
    participant T as VM-Tiny
    A->>P: GPO - utilise le modèle Lab-RDP
    P->>P: Crée sa paire de clés
    P->>A: Demande de certificat (clé publique)
    A->>P: Certificat signé
    T->>P: Connexion à Process.exemple.local
    P->>T: Certificat
    Note over T: Autorité connue ? Nom exact ? Non révoqué ?
    T->>P: Oui aux trois - la session s'ouvre
```

> 🔒 **Qui reçoit quoi ?** La **clé privée** naît sur `Process` et n'en sort jamais. L'AC ne reçoit que la clé publique, les postes que le **`.cer` de la racine**. Aucun PFX n'est nécessaire. Voir [[Formats_de_certificats_et_conversions]], « Que partager, et avec qui ? ».

#### 3.1 Créer le modèle de certificat (`VM-AD`)

`certtmpl.msc` : clic droit sur le modèle **Ordinateur** > *Dupliquer le modèle*.

| Onglet | Réglage |
|---|---|
| Général | Nom complet **et** nom du modèle : `Lab-RDP` (identiques). Validité : 1 an |
| Traitement de la demande | Ne **pas** autoriser l'exportation de la clé privée |
| Chiffrement | RSA **3072** bits au moins ([[Tailles_de_cles_et_algorithmes]]) |
| Nom du sujet | *Construire à partir de ces informations Active Directory* ; format : *Nom commun* ; cocher *Nom DNS* |
| Extensions | *Stratégies d'application* > *Modifier* : retirer les deux existantes, puis *Ajouter* > *Nouveau* : nom `Authentification Bureau à distance`, identificateur `1.3.6.1.4.1.311.54.1.2` [S5] |
| Sécurité | *Ajouter* > *Types d'objets* > cocher *Ordinateurs* > `PROCESS` : **Lecture** et **Inscrire**. Retirer **Inscrire** à *Ordinateurs du domaine*. **Jamais** *Inscription automatique* |

- **L'identificateur** (OID) limite le certificat au RDP : il ne peut pas servir à autre chose.
- **Pourquoi deux noms identiques ?** La GPO attend le **nom du modèle**. Avec le nom complet, un nouveau certificat est demandé à chaque actualisation de la GPO [S5].
- **Pourquoi pas d'inscription automatique ?** Elle archive l'ancien certificat au renouvellement, ce qui peut casser les connexions RDP. C'est le service *Configuration des services Bureau à distance* (`SessionEnv`) qui demande et renouvelle [S5].
- **En entreprise**, donnez le droit *Inscrire* à un **groupe** de serveurs plutôt qu'à chaque machine ; un serveur ajouté au groupe doit redémarrer.

**Publier le modèle** : `certsrv.msc` > clic droit sur *Modèles de certificats* > *Nouveau* > *Modèle de certificat à délivrer* > `Lab-RDP`.

#### 3.2 Demander le certificat par GPO (`VM-AD`)

```powershell
$cle = "HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName CertTemplateName -Type String -Value "Lab-RDP"
```

Équivalent graphique : *Configuration ordinateur* > *Stratégies* > *Modèles d'administration* > *Composants Windows* > *Services Bureau à distance* > *Hôte de la session Bureau à distance* > *Sécurité* > **Modèle de certificat d'authentification serveur**.

#### 3.3 Exiger la preuve d'identité côté client

**`VM-AD`** :

```powershell
New-GPO -Name "RDP-Client" | New-GPLink -Target "OU=Postes-RDP,$DN"
$cle = "HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
Set-GPRegistryValue -Name "RDP-Client" -Key $cle -ValueName AuthenticationLevel -Type DWord -Value 1
```

C'est la stratégie **Configurer l'authentification du serveur pour le client** (*Client Connexion Bureau à distance*). Attention, les valeurs ne sont pas dans l'ordre de sévérité :

| Valeur | Effet si la machine ne prouve pas son identité |
|---|---|
| `0` | ❌ Se connecte quand même |
| `2` | ⚠️ Avertit, l'utilisateur choisit |
| **`1`** | ✅ **Refuse la connexion** |

**La liste de révocation (CRL).** Le client vérifie aussi que le certificat n'a pas été annulé. Avec une racine hors ligne, sa CRL doit être **publiée** à un endroit que les postes joignent. Sur `VM-AD`, avec un compte *Administrateurs de l'entreprise* :

```powershell
certutil -dspublish -f racine.crl     # CRL de la racine -> Active Directory
```

Publiez-la aussi à l'adresse HTTP (CDP) inscrite dans le certificat de l'AC d'émission : procédure complète dans [[Racine_OpenSSL_hors_ligne_et_AD_CS]], explications dans [[Revocation_CRL_et_OCSP]]. Un client ne consulte que les adresses **écrites dans le certificat**.

**`VM-Tiny`** :

```powershell
gpupdate /force
Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -like "*Lab-Root*"
```

La dernière commande doit afficher `Lab-Root-CA-G1` : la racine a été distribuée par l'AD.

> **Palliatif de labo**, si aucun point de publication n'est joignable : copier `racine.crl` depuis le coffre et l'importer sur `VM-Tiny` avec `certutil -addstore -f CA racine.crl`. Cela ne règle que **ce** poste, et à refaire à chaque nouvelle CRL : ce n'est pas une méthode de distribution.

#### 3.4 Appliquer et vérifier

**`Process`**, depuis la **console Hyper-V**, car les sessions RDP sont coupées :

```powershell
gpupdate /force
Restart-Service SessionEnv -Force     # service qui demande le certificat
Restart-Service TermService -Force    # coupe les sessions RDP
Get-ChildItem Cert:\LocalMachine\My | Format-List Subject, Issuer, Thumbprint, NotAfter
Get-CimInstance -Namespace root\cimv2\TerminalServices -ClassName Win32_TSGeneralSetting |
  Select-Object SSLCertificateSHA1Hash
```

`SSLCertificateSHA1Hash` doit être égal au `Thumbprint` du certificat émis par `Lab-Issuing-CA-G1`. Sinon, attendez quelques minutes ou redémarrez, puis cherchez un refus dans *Demandes ayant échoué* de `certsrv.msc`.

**`VM-Tiny`** :

**Légende** : ✅ doit passer · ⛔ doit être refusé · ⚠️ alerte attendue

| Test | Résultat attendu |
|---|---|
| `mstsc /v:Process.exemple.local` | ✅ Connexion sans avertissement |
| `mstsc /v:10.60.0.20` | ⛔ **Refusée** : le certificat contient le nom, pas l'adresse IP |

Une fois connecté en plein écran, le cadenas de la barre du haut indique comment la machine a été authentifiée.

**Limite de l'étape 3** : le certificat empêche une fausse machine de se faire passer pour `Process`. En revanche, un mot de passe volé fonctionne toujours, et depuis n'importe quel poste du réseau.

#### 3.5 Se connecter depuis un poste hors domaine (prestataire)

Un prestataire, un poste personnel ou une machine de labo non jointe peut se connecter à `Process`. Mais ce poste affiche une alerte que `VM-Tiny` n'affiche pas, alors que le certificat est **le même**.

##### Pourquoi ? Le domaine faisait le travail à sa place

**Légende** : ✅ oui · ⚠️ avec une réserve · ❌ non

| Ce qu'il faut pour vérifier `Process` | Poste dans le domaine | Poste hors domaine |
|---|---|---|
| **Connaître la racine** `Lab-Root-CA-G1` | ✅ Oui, l'AD la distribue | ❌ Non, il faut l'installer |
| **Lire la liste de révocation** publiée dans l'AD (`ldap://`) | ✅ Oui, il est authentifié auprès de l'AD | ❌ Non [S18] |
| **Trouver `Process` par son nom** | ✅ Oui, son DNS est `VM-AD` | ❌ Non, son DNS est celui de sa box ou de son entreprise |
| **Kerberos vérifie le serveur** | ✅ Oui, en se connectant par nom | ⚠️ Non, en général : la connexion se rabat sur NTLM |
| **Recevoir vos GPO** (refus strict du point 3.3) | ✅ Oui | ⚠️ Non : par défaut, il avertit et **laisse l'utilisateur choisir** |

Dans le domaine, `Process` est vérifié **deux fois** : par Kerberos et par le certificat. Hors domaine, **il ne reste que le certificat**. S'il n'est pas vérifiable, plus rien ne prouve que vous parlez au vrai `Process`.

> **Comme un passeport** : il ne prouve rien à quelqu'un qui ne reconnaît pas le pays qui l'a délivré. Installer la racine, c'est reconnaître le pays. Lire la CRL, c'est vérifier que ce passeport n'a pas été déclaré volé. Comparer le nom, c'est regarder la photo.

**Le danger de cliquer « Oui »** : une fausse machine peut présenter un certificat autosigné au nom de `Process`. L'alerte est alors **la même** que celle du vrai `Process` sans racine installée : l'utilisateur ne peut pas les distinguer. S'il accepte, il donne son mot de passe à l'attaquant. Un prestataire habitué à cliquer « Oui » n'est donc plus protégé du tout.

##### Ce que le poste vérifie, dans l'ordre

```mermaid
flowchart TD
    A["Process présente son certificat"] --> B{"La chaîne remonte-t-elle<br/>à une racine connue ?"}
    B -->|Non| X1["Alerte : autorité<br/>non approuvée"]
    B -->|Oui| C{"Le nom tapé est-il<br/>dans le certificat ?"}
    C -->|Non| X2["Alerte : nom différent"]
    C -->|Oui| D{"Les listes de révocation<br/>sont-elles lisibles ?"}
    D -->|Non| X3["Alerte : révocation<br/>impossible à vérifier"]
    D -->|Oui| E["Connexion sans alerte"]
```

Chaque alerte a donc **sa** cause et **sa** correction : installer la racine ne règle ni le nom, ni la révocation.

##### Qui envoie quoi ?

| Fichier | Contenu | Au prestataire ? |
|---|---|---|
| `Lab-Root-CA-G1.cer` | Certificat **public** de la racine | ✅ Oui |
| `Lab-Issuing-CA-G1.cer` | Certificat **public** de l'AC d'émission | ✅ Oui |
| `racine.crl`, `emission.crl` | Listes de révocation, **publiques** | ✅ Oui, si elles ne sont pas publiées en HTTP |
| Empreinte de la racine | Suite de chiffres à comparer | ✅ Oui, **par un autre canal** (téléphone) |
| `.pfx`, `.p12`, `.key` | Contient une **clé privée** | ❌ **Jamais** |

##### Étape A : publier les CRL en HTTP (`VM-AD`, une seule fois)

**Pourquoi le LDAP ne marche pas.** Il faut s'authentifier pour lire l'AD, mais la vérification du certificat a lieu **avant** l'authentification : c'est un cercle vicieux. Microsoft décrit ce cas et conseille un serveur web en **HTTP, pas en HTTPS** [S18].

> **HTTP sans chiffrement, est-ce grave ?** Non : la CRL est publique et **signée par l'AC**. Une CRL modifiée en route est rejetée. Et avec HTTPS, il faudrait vérifier le certificat du serveur web, donc lire une CRL, pour pouvoir lire la CRL.

**Il y a deux listes, pas une**, car la chaîne compte deux certificats à contrôler :

| Certificat contrôlé | Signé par | CRL à lire | Renouvellement |
|---|---|---|---|
| `Lab-Issuing-CA-G1` | La racine | **`racine.crl`** | À la main, rare (racine hors ligne) |
| `Process` | `Lab-Issuing-CA-G1` | **CRL de l'AC d'émission** | Automatique, fréquent (1 semaine par défaut) |

Ne fournir que `racine.crl` laisse donc l'alerte en place : il manque la liste qui concerne `Process`.

```powershell
# 1. Le serveur web et son dossier (en entreprise : un serveur dédié, pas le contrôleur de domaine)
Install-WindowsFeature Web-Server -IncludeManagementTools
New-Item C:\pki -ItemType Directory
New-WebVirtualDirectory -Site "Default Web Site" -Name pki -PhysicalPath C:\pki
# Le nom d'une CRL delta contient un « + », que IIS refuse par défaut
& "$env:windir\system32\inetsrv\appcmd.exe" set config "Default Web Site/pki" `
  -section:system.webServer/security/requestFiltering -allowDoubleEscaping:true

# 2. Un nom stable, indépendant du serveur
Add-DnsServerResourceRecordA -ZoneName $Domaine -Name "pki" -IPv4Address "10.60.0.10"

# 3. L'AC d'émission écrit ses CRL dans ce dossier...
$fichier = "<CAName><CRLNameSuffix><DeltaCRLAllowed>.crl"
Add-CACrlDistributionPoint -Uri "C:\pki\$fichier" -PublishToServer -PublishDeltaToServer -Force
# ... et inscrit l'adresse HTTP dans les FUTURS certificats
Add-CACrlDistributionPoint -Uri "http://pki.$Domaine/pki/$fichier" -AddToCertificateCdp -AddToFreshestCrl -Force
Restart-Service certsvc
certutil -crl                                  # publie tout de suite
Get-ChildItem C:\pki                           # le fichier de l'AC d'émission doit apparaître

# 4. La CRL de la racine, à recopier à chaque renouvellement
Copy-Item C:\Temp\racine.crl C:\pki\
```

- **Le nom de `racine.crl` doit être celui écrit dans le certificat de `Lab-Issuing-CA-G1`**. Pour le lire : `certutil -dump Lab-Issuing-CA-G1.cer`, rubrique *Points de distribution de la liste de révocation des certificats*. Si aucune adresse HTTP n'y figure, seule une nouvelle signature par la racine peut l'ajouter ([[Racine_OpenSSL_hors_ligne_et_AD_CS]]).
- **L'adresse est figée à l'émission** : elle ne concerne que les nouveaux certificats [S19]. Le certificat actuel de `Process` doit donc être **réémis**.
- **Ordre des adresses** : Microsoft conseille de placer l'adresse HTTP en premier [S18]. L'ordre se voit dans `certsrv.msc` > *Propriétés* > *Extensions*.

**Réémettre le certificat** (`Process`, depuis la console Hyper-V) :

```powershell
# Afficher d'abord : il ne doit y avoir QUE le certificat RDP dans la liste
$rdp = Get-ChildItem Cert:\LocalMachine\My |
  Where-Object { $_.EnhancedKeyUsageList.ObjectId -contains "1.3.6.1.4.1.311.54.1.2" }
$rdp | Format-List Subject, Issuer, Thumbprint, NotAfter

$rdp | Remove-Item                             # supprime l'ancien
gpupdate /force
Restart-Service SessionEnv -Force              # en redemande un
Restart-Service TermService -Force             # coupe les sessions RDP
```

Refaites ensuite la vérification du point 3.4, puis exportez le nouveau certificat, **sans clé privée**, pour le test de l'étape D :

```powershell
$rdp = Get-ChildItem Cert:\LocalMachine\My |
  Where-Object { $_.EnhancedKeyUsageList.ObjectId -contains "1.3.6.1.4.1.311.54.1.2" }
Export-Certificate -Cert $rdp -FilePath C:\Temp\process.cer
```

##### Étape B : ouvrir le chemin et le compte (`VM-AD`)

Le pare-feu du point 2.3 n'accepte que `10.60.0.0/24`. Un prestataire qui arrive par VPN a une autre adresse : ajoutez **la sienne**, pas tout le réseau du VPN.

```powershell
$IPPresta = "10.60.0.40"                       # adresse du poste externe, vue par Process
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP TCP" -RemoteAddress $Reseau, $IPPresta
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP UDP" -RemoteAddress $Reseau, $IPPresta

# Un compte nominatif, qui s'éteint tout seul
New-ADUser -Name "presta-dupont" -SamAccountName "presta-dupont" -UserPrincipalName "presta-dupont@$Domaine" `
  -AccountPassword (Read-Host "Mot de passe" -AsSecureString) -Enabled $true
Set-ADAccountExpiration -Identity "presta-dupont" -DateTime "2027-03-31"
Add-ADGroupMember "GG-RDP-Process" -Members "presta-dupont"
```

Ce poste doit joindre `Process` en **3389**, le DNS de `VM-AD` en **53** et le serveur web des CRL en **80**. Rien d'autre n'est nécessaire.

##### Étape C : préparer le poste externe

**1. Comparer l'empreinte, avant d'installer.** Approuver une racine, c'est accepter **tout** ce qu'elle signera. Une fausse racine serait pire que pas de racine.

```powershell
certutil -dump C:\Temp\Lab-Root-CA-G1.cer      # lire « Hach. cert. (sha1) », comparer par téléphone
```

**2. Installer les deux certificats**, en administrateur :

```powershell
certutil -addstore -f Root C:\Temp\Lab-Root-CA-G1.cer
certutil -addstore -f CA   C:\Temp\Lab-Issuing-CA-G1.cer
```

| Magasin | Rôle |
|---|---|
| `Root` | Autorités racines **de confiance** : c'est lui qui fait accepter la chaîne |
| `CA` | Autorités **intermédiaires** : aide à reconstituer la chaîne, sans donner la confiance |

Mettre l'AC d'émission dans `Root` « pour que ça marche » est une erreur : la racine ne pourrait plus la révoquer utilement, puisque le poste lui ferait confiance directement.

**3. Résoudre le nom.** N'envoyez vers `VM-AD` que les noms de votre domaine, sans toucher au reste du DNS du prestataire [S20]. Toujours en administrateur :

```powershell
Add-DnsClientNrptRule -Namespace ".exemple.local" -NameServers "10.60.0.10"
Resolve-DnsName Process.exemple.local          # doit répondre 10.60.0.20
Resolve-DnsName pki.exemple.local              # doit répondre 10.60.0.10
```

En labo, mettre `10.60.0.10` comme DNS de la carte réseau suffit aussi.

##### Étape D : vérifier, puis se connecter

Le test qui dit tout, **avant** d'ouvrir le RDP, avec le `process.cer` de l'étape A :

```powershell
certutil -verify -urlfetch C:\Temp\process.cer
```

| À lire | Bon résultat | Sinon |
|---|---|---|
| Chaîne | Elle remonte à `Lab-Root-CA-G1`, approuvée | Étape C, point 2 |
| Adresses `http://…` des CRL | Vérifiées | Étape A, pare-feu, DNS |
| Adresses `ldap://…` | **Échec normal** hors domaine | Sans gravité si l'adresse HTTP répond |
| Conclusion | La vérification de révocation a réussi | Lire quelle CRL manque : racine ou émission ? |

Le poste ne reçoit pas votre GPO « client strict ». Donnez donc au prestataire un fichier `Process.rdp` qui **refuse** en cas de doute :

```text
full address:s:Process.exemple.local
username:s:EXEMPLE\presta-dupont
authentication level:i:1
```

`authentication level:i:1` a le même effet que la valeur `1` du point 3.3. Le prestataire peut toutefois modifier ce fichier : c'est une aide, **pas** une barrière.

**Résultat attendu** :

**Légende** : ✅ connexion propre · ⚠️ alerte ou refus

| Test, depuis le poste externe | Résultat |
|---|---|
| Avant l'étape C, par nom | ⚠️ Alerte : autorité non approuvée |
| Racine installée, CRL illisible | ⚠️ Alerte : révocation impossible à vérifier |
| Étapes A à D faites, par nom | ✅ **Aucune alerte** |
| Étapes A à D faites, par IP | ⚠️ Alerte ou refus : le certificat contient le nom |

> **Palliatif de labo, sans serveur web.** Récupérez aussi la CRL de l'AC d'émission sur `VM-AD`, puis importez les **deux** listes sur le poste externe :
> ```powershell
> certutil -getcrl C:\Temp\emission.crl         # sur VM-AD
> certutil -addstore -f CA C:\Temp\racine.crl   # sur le poste externe
> certutil -addstore -f CA C:\Temp\emission.crl # sur le poste externe
> ```
> Cela tient jusqu'à l'expiration de `emission.crl`, soit environ **une semaine** avec les réglages par défaut. L'alerte revient ensuite. Ce n'est pas une méthode d'entreprise.

##### À la fin de la mission

```powershell
# Sur VM-AD
Disable-ADAccount "presta-dupont"
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP TCP" -RemoteAddress $Reseau
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP UDP" -RemoteAddress $Reseau

# Sur le poste externe (remplacer par l'empreinte de chaque certificat)
certutil -delstore Root "EMPREINTE_DE_LA_RACINE"
certutil -delstore CA "EMPREINTE_DE_L_AC_D_EMISSION"
Get-DnsClientNrptRule | Where-Object Namespace -eq ".exemple.local" | Remove-DnsClientNrptRule
```

##### Ce que cela ne règle pas

- Le certificat prouve l'identité de **`Process`**, pas celle du prestataire, ni la santé de son poste. Un poste externe infecté reste infecté.
- **Les protections de l'étape 4A lui vont mal** : IPsec par Kerberos (4.1 B) demande un poste membre du domaine, et *Remote Credential Guard* (4.5) exige Kerberos, sans repli NTLM [S6]. Si vous activez 4.1 B, le prestataire est **bloqué** ; l'**option IPsec avec certificat**, après l'étape 5, lève ce blocage. Le point 4.1 A remplace aussi la liste d'adresses : ajoutez-y `$IPPresta`, sinon il perd l'accès.
- **En entreprise**, on n'ouvre donc pas `Process` directement à un poste externe. Il passe par un VPN avec second facteur, puis par un [[Bastion_d_administration]] : c'est le bastion, membre du domaine, qui se connecte à `Process`, et la session est enregistrée. À défaut, la passerelle RDS (point 5.6) évite déjà de lui ouvrir le réseau.

Autre présentation de ce cas, avec le VPN et l'export depuis l'AC : [[Certificats_RDP_et_802_1X_avec_AD_CS]]. Détail des listes de révocation : [[Revocation_CRL_et_OCSP]].

---

### Étape 4A : durcir, sans matériel

#### 4.1 N'autoriser que `VM-Tiny`

Trois façons de dire « seulement ce poste », de la plus simple à la plus solide :

| Méthode | Ce qui est vérifié | Contournement | Difficulté |
|---|---|---|---|
| **A. Pare-feu par adresse** | L'adresse IP | Prendre l'adresse de `VM-Tiny` quand il est éteint | Faible |
| **B. Pare-feu + IPsec** | Le **compte d'ordinateur**, par Kerberos | Compromettre `VM-Tiny` | Moyenne |
| **C. Stratégie d'authentification AD** | Le poste d'où le compte demande son ticket | Compromettre `VM-Tiny` | Élevée |

**A. Par adresse (`VM-AD`)** : à faire dans tous les cas.

```powershell
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP TCP" -RemoteAddress $IPPoste
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP UDP" -RemoteAddress $IPPoste
```

**Test** : après `gpupdate /force` sur `Process`, `Test-NetConnection Process.exemple.local -Port 3389` doit répondre `True` depuis `VM-Tiny` et `False` depuis `VM-AD`. Si `VM-AD` passe encore, une règle locale de l'étape 1 est restée active (point 2.1).

Pour qu'aucune règle locale ne puisse rouvrir le port, désactivez la **fusion des règles locales** dans la GPO (propriétés du pare-feu, profil *Domaine*). Toutes les ouvertures nécessaires doivent alors venir des GPO [S4] : inventoriez-les avant.

**B. Par identité de machine, avec IPsec (`VM-AD`)** : les deux machines se prouvent leur identité avant le RDP. La règle de pare-feu exige ensuite un ordinateur membre d'un groupe [S3][S10].

```powershell
New-ADGroup -Name "GG-Postes-RDP" -GroupScope Global -Path "OU=Postes-RDP,$DN"
Add-ADGroupMember "GG-Postes-RDP" -Members (Get-ADComputer VM-Tiny)      # puis redémarrer VM-Tiny
$sid = (Get-ADGroup "GG-Postes-RDP").SID.Value

# Négociation IPsec limitée à ces deux machines, des deux côtés
New-NetIPsecRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "IPsec RDP" `
  -InboundSecurity Request -OutboundSecurity Request -RemoteAddress $IPPoste
New-NetIPsecRule -PolicyStore "$Domaine\RDP-Client" -DisplayName "IPsec RDP" `
  -InboundSecurity Request -OutboundSecurity Request -RemoteAddress $IPHote

# Le port 3389 n'accepte plus qu'un ordinateur authentifié du groupe
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP TCP" `
  -Authentication Required -RemoteMachine "D:(A;;CC;;;$sid)"
Set-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP UDP" `
  -Authentication Required -RemoteMachine "D:(A;;CC;;;$sid)"
```

`Request` demande l'authentification sans couper le reste du trafic si elle échoue ; c'est la **règle de pare-feu**, avec `Required`, qui bloque. Testez depuis la console Hyper-V : en cas d'échec d'IPsec, le RDP est fermé à tous.

Pour un poste **hors domaine**, sans compte ni Kerberos : voir l'*option IPsec avec certificat*, après l'étape 5.

**C. Par stratégie d'authentification** : le contrôleur de domaine refuse le ticket du compte s'il est demandé depuis un autre poste. Le mot de passe volé devient inutilisable **ailleurs que sur `VM-Tiny`**, pour tous les services Kerberos et pas seulement le RDP. Prérequis : niveau fonctionnel de domaine **Windows Server 2012 R2** et blindage Kerberos [S11].

1. GPO des contrôleurs de domaine : *Modèles d'administration* > *Système* > *KDC* > **Prise en charge du contrôleur de domaine Kerberos pour les revendications, l'authentification composée et le blindage Kerberos** : activé, *Toujours fournir des revendications*.
2. GPO des postes et serveurs : *Système* > *Kerberos* > **Prise en charge du client Kerberos pour les revendications, l'authentification composée et le blindage Kerberos** : activé.
3. `dsac.exe` (Centre d'administration Active Directory) > *Authentification* > *Stratégies d'authentification* > *Nouveau* : commencer en mode **audit seulement**.
4. Dans la partie *Utilisateur*, modifier la condition : membre de **n'importe lequel** de ces objets > *Types d'objets* > *Ordinateurs* > `VM-Tiny`.
5. Ouvrir le compte `rdp-test` > *Stratégie* > lui affecter cette stratégie.
6. Lire le journal *Microsoft\Windows\Authentication* du contrôleur de domaine, puis passer en mode appliqué.

> Avec un RDP **ordinaire**, `Process` ouvre lui-même la session à partir des identifiants reçus : il peut alors être refusé à son tour, puisqu'il n'est pas dans la liste. Combinez cette méthode avec *Remote Credential Guard* (point 4.5), ou ajoutez `Process` à la condition.

#### 4.2 Interdire le RDP aux administrateurs du domaine

GPO `RDP-Process` > *Configuration ordinateur* > *Stratégies* > *Paramètres Windows* > *Paramètres de sécurité* > *Stratégies locales* > *Attribution des droits utilisateur* > **Interdire l'ouverture de session par les services Bureau à distance** : ajouter `EXEMPLE\Admins du domaine`.

Ce refus **l'emporte** sur toute autorisation [S8]. Leur mot de passe n'est ainsi jamais exposé sur `Process`. L'administration passe par la console Hyper-V ou par un compte dédié au niveau de la machine ([[Modele_d_administration_en_niveaux]]).

#### 4.3 Bloquer les essais de mots de passe

GPO `Default Domain Policy` > *Configuration ordinateur* > *Stratégies* > *Paramètres Windows* > *Paramètres de sécurité* > *Stratégies de comptes* > *Stratégie de verrouillage du compte* :

| Réglage | Valeur |
|---|---|
| Seuil de verrouillage | 10 tentatives (valeur des bases de sécurité de Microsoft [S7]) |
| Durée de verrouillage | 15 minutes (avis) |
| Réinitialiser le compteur après | 15 minutes (avis) |

- Par défaut, le seuil vaut **0** : aucun verrouillage [S7].
- Ce réglage concerne **tout le domaine**. Débloquer un compte : `Unlock-ADAccount rdp-test`.
- **Revers** : un attaquant peut verrouiller volontairement des comptes dont il connaît le nom [S7]. C'est une raison de plus pour fermer le port aux autres postes (4.1).
- **Limite** : un seul mot de passe essayé sur beaucoup de comptes (*pulvérisation*) passe sous le seuil ([[Mots_de_passe_et_phrases_de_passe]]).

#### 4.4 Limiter la session (`VM-AD`)

```powershell
$cle = "HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName MaxIdleTime -Type DWord -Value 900000
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName MaxDisconnectionTime -Type DWord -Value 3600000
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName fDisableCdm -Type DWord -Value 1
Set-GPRegistryValue -Name "RDP-Process" -Key $cle -ValueName fDisableClip -Type DWord -Value 1   # facultatif
```

| Réglage | Effet |
|---|---|
| `MaxIdleTime = 900000` (ms) | Session inactive **déconnectée** après 15 minutes, avec un avertissement 2 minutes avant |
| `MaxDisconnectionTime = 3600000` (ms) | Session déconnectée **fermée** après 1 heure |
| `fDisableCdm = 1` | Les disques de `VM-Tiny` ne sont plus accessibles depuis `Process`, et la copie de fichiers par le presse-papiers est bloquée |
| `fDisableClip = 1` | Plus aucun copier-coller, texte compris |

**Pourquoi la deuxième ligne ?** « Déconnectée » ne veut pas dire « fermée » : par défaut, une session déconnectée reste ouverte **sans limite de durée**, et un attaquant qui a pris `Process` peut la reprendre ([[RDP_securite]]). MITRE recommande de limiter les deux durées [S9].

#### 4.5 Ne plus envoyer ses identifiants : Remote Credential Guard

En RDP ordinaire, les identifiants sont **envoyés à la machine distante et conservés par elle** [S6]. Avec ce mode, ils restent sur `VM-Tiny`.

**`VM-AD`** : autoriser le mode sur `Process`, puis l'imposer sur `VM-Tiny`.

```powershell
$deleg = "HKLM\SOFTWARE\Policies\Microsoft\Windows\CredentialsDelegation"
# Process accepte ce mode
Set-GPRegistryValue -Name "RDP-Process" -Key $deleg -ValueName AllowProtectedCreds -Type DWord -Value 1
# VM-Tiny l'exige pour TOUTES ses connexions RDP (à faire après un premier essai réussi)
Set-GPRegistryValue -Name "RDP-Client" -Key $deleg -ValueName RestrictedRemoteAdministration -Type DWord -Value 1
Set-GPRegistryValue -Name "RDP-Client" -Key $deleg -ValueName RestrictedRemoteAdministrationType -Type DWord -Value 2
```

Dans l'éditeur : *Système* > *Délégation d'informations d'identification* > **L'hôte distant autorise la délégation d'informations d'identification non exportables** (hôte), et **Limiter la délégation d'informations d'identification à des serveurs distants** : *Requérir Credential Guard à distance* (client).

**`VM-Tiny`** : ouvrir la session Windows avec `EXEMPLE\rdp-test`, puis :

```powershell
mstsc /remoteGuard /v:Process.exemple.local
```

La connexion utilise la session en cours et ne demande pas de mot de passe. Si `Process` est piraté, les identifiants n'y sont pas stockés.

| À savoir | Conséquence |
|---|---|
| Kerberos obligatoire, aucun repli NTLM [S6] | Se connecter **par nom**, contrôleur de domaine joignable |
| Connexion directe seulement [S6] | Incompatible avec la passerelle RDP et le service Broker |
| Rôle *Hôte de session RDS* installé | `/remoteGuard` exige alors d'être administrateur de l'hôte [S6] |
| Une session ouverte reste exploitable | Un attaquant présent sur `Process` peut agir **pendant** la session [S6] : la fermer, ne pas la laisser déconnectée |
| Le réglage de l'hôte autorise aussi *Restricted Admin* [S6] | Ce mode admet une connexion avec l'**empreinte** volée d'un administrateur de la machine : mots de passe locaux uniques ([[Comptes_locaux_et_LAPS]]) |

**Variante par le registre**, aussi documentée par Microsoft [S6] :

```powershell
Set-GPRegistryValue -Name "RDP-Process" -Key "HKLM\SYSTEM\CurrentControlSet\Control\Lsa" `
  -ValueName DisableRestrictedAdmin -Type DWord -Value 0
```

Cette clé n'est pas sous `Policies` : elle **reste en place même si la GPO est supprimée**. Pour l'annuler, supprimez la valeur `DisableRestrictedAdmin` sur `Process`. Préférez donc la stratégie ci-dessus.

#### 4.6 Surveiller (`Process`)

```powershell
# Connexions RDP authentifiées
Get-WinEvent -FilterHashtable @{ LogName = "Microsoft-Windows-TerminalServices-RemoteConnectionManager/Operational"; Id = 1149 } -MaxEvents 10 |
  Format-List TimeCreated, Message

# Ouverture (21), fermeture (23), déconnexion (24), reprise (25) de session
Get-WinEvent -FilterHashtable @{ LogName = "Microsoft-Windows-TerminalServices-LocalSessionManager/Operational"; Id = 21,23,24,25 } -MaxEvents 10 |
  Format-List TimeCreated, Id, Message

# Échecs d'authentification
Get-WinEvent -FilterHashtable @{ LogName = "Security"; Id = 4625 } -MaxEvents 10 | Format-List TimeCreated, Message
```

Les événements 1149, 21, 24 et 25 donnent l'**adresse réseau source** : toute adresse autre que celle de `VM-Tiny` est une alerte. Lecture détaillée : [[Journaux_d_evenements_Windows]].

---

### Étape 4B : la carte à puce, second facteur

**But** : rendre le mot de passe volé **inutile**. La clé privée est dans la carte et n'en sort pas ; il faut posséder la carte **et** connaître son code (PIN).

**Comment ça marche** : au lieu de prouver qu'il connaît un mot de passe, l'utilisateur **signe** la demande de ticket Kerberos avec la clé de la carte. Le contrôleur de domaine vérifie la signature, la chaîne, la révocation, et que l'AC figure dans le magasin **NTAuth** de l'annuaire [S14].

| Solution | Où est la clé | Avis |
|---|---|---|
| **Carte à puce ou clé USB compatible** | Puce séparée, emportée par l'utilisateur | Le choix solide pour l'administration |
| **Carte à puce virtuelle** | TPM du poste | Pratique en labo. Microsoft conseille de **migrer** vers Windows Hello Entreprise ou FIDO2 [S12] |
| **Windows Hello Entreprise** | TPM du poste | Recommandé par Microsoft pour les nouvelles installations [S12]. En RDP : certificat à déployer, ou Remote Credential Guard sans certificat [S17] |

Une carte **virtuelle** est liée au TPM de `VM-Tiny` : elle impose donc aussi le **poste**, puisque la clé ne peut pas être utilisée ailleurs.

#### 4.7 Prérequis

- Le contrôleur de domaine possède un certificat **Authentification Kerberos** ([[Modeles_par_defaut_et_OID_AD_CS]]).
- L'AC d'émission est dans NTAuth : `certutil -enterprise -viewstore NTAuth` (une AC d'entreprise s'y inscrit à l'installation).
- Les CRL sont publiées en **HTTP** et joignables [S14] : avec une CRL périmée, **plus personne n'ouvre de session** par carte.
- Pour la carte virtuelle en labo : `VM-Tiny` de **génération 2** avec TPM virtuel. Sur l'hôte Hyper-V, VM arrêtée :

```powershell
Set-VMKeyProtector -VMName "VM-Tiny" -NewLocalKeyProtector
Enable-VMTPM -VMName "VM-Tiny"
```

#### 4.8 Créer le modèle (`VM-AD`)

`certtmpl.msc` : dupliquer **Ouverture de session par carte à puce** (*Smartcard Logon*) [S13].

| Onglet | Réglage |
|---|---|
| Général | `Lab-CarteAPuce`, validité 1 an |
| Traitement de la demande | But : *Signature et ouverture de session par carte à puce* ; *Demander à l'utilisateur lors de l'inscription* |
| Chiffrement | Fournisseur *Microsoft Base Smart Card Crypto Provider*. Le guide de Microsoft prend 2048 bits [S13] ; visez 3072 si la carte l'accepte ([[Tailles_de_cles_et_algorithmes]]) |
| Nom du sujet | Construit depuis Active Directory, avec le **nom d'utilisateur principal (UPN)** : c'est lui qui relie le certificat au compte |
| Sécurité | `GG-RDP-Process` : **Lecture** et **Inscrire**. Personne d'autre |

Publiez-le dans `certsrv.msc`, comme au point 3.1.

> Ne laissez **jamais** l'utilisateur fournir lui-même le nom du sujet dans un modèle qui permet d'ouvrir une session : il demanderait un certificat au nom d'un administrateur ([[Durcissement_AD_CS]]).

#### 4.9 Préparer la carte (`VM-Tiny`)

Carte virtuelle, en administrateur :

```powershell
tpmvscmgr.exe create /name "CarteRDP" /pin prompt /adminkey random /generate
```

Notez l'identifiant d'instance affiché : il sert à supprimer la carte (`tpmvscmgr.exe destroy /instance …`). N'utilisez pas `/pin default` : le code serait `12345678` [S13].

Puis, dans la session de `rdp-test` : `certmgr.msc` > *Personnel* > *Toutes les tâches* > *Demander un nouveau certificat* > `Lab-CarteAPuce`, et saisir le code.

> Travaillez dans la console Hyper-V **sans session avancée** : celle-ci passe par RDP, et une carte virtuelle hébergée par la machine distante n'est pas utilisable depuis une session distante [S12].

#### 4.10 Se connecter, puis interdire le mot de passe

1. Fermez la session de `VM-Tiny`, rouvrez-la avec la **carte et le code**.
2. `mstsc /remoteGuard /v:Process.exemple.local` : la connexion doit s'ouvrir sans rien demander.
3. Seulement après ce succès, sur `VM-AD` :

```powershell
Set-ADUser rdp-test -SmartcardLogonRequired $true     # carte obligatoire pour ce compte [S16]
```

**Test** : une ouverture de session de `rdp-test` avec le mot de passe doit maintenant être **refusée**, sur `VM-Tiny` comme en RDP.

| Où l'imposer ? | Réglage | Portée |
|---|---|---|
| **Par compte** (conseillé) | `SmartcardLogonRequired` [S16] | Ce compte, sur toutes les machines |
| **Par machine** | Option de sécurité *Ouverture de session interactive* exigeant Windows Hello Entreprise ou une carte à puce [S15] | **Tous** les utilisateurs de la machine, y compris à sa console |

> Avant d'imposer la carte : prévoyez une **carte de secours** et un compte de secours surveillé. Carte perdue : révoquez son certificat **et** publiez la CRL aussitôt.

---

### Étape 5 : publier des bureaux avec RDS

**But** : donner un bureau ou une application à **plusieurs utilisateurs à la fois**, derrière un seul point d'entrée en HTTPS. Les étapes 1 à 4 ouvrent l'accès à **une** machine ; RDS (*Remote Desktop Services*) organise un **service** avec plusieurs serveurs.

**Légende** : ✅ oui · ⚠️ avec une réserve · ❌ non

| | RDP simple (étapes 1 à 4) | RDS (étape 5) |
|---|---|---|
| Usage | Administrer ou dépanner une machine | Faire travailler des utilisateurs sur un serveur partagé |
| Le client s'adresse à | La machine elle-même, port 3389 | La **passerelle**, port 443 |
| Plusieurs serveurs derrière un seul nom | ❌ Non | ✅ Oui, avec répartition et reconnexion |
| Une application seule, sans le bureau | ❌ Non | ✅ Oui (*RemoteApp*) |
| Licences d'accès client (CAL RDS) | ❌ Non, pour l'administration | ✅ **Oui**, par utilisateur ou par périphérique [S23] |
| Système des serveurs | Windows Pro, Entreprise ou Server | **Windows Server** |

**Quand ne pas choisir RDS ?** Pour deux administrateurs qui gèrent trois serveurs : il ajoute des serveurs à maintenir et des licences. L'étape 4, ou un [[Bastion_d_administration]], convient mieux.

> RDS **ne remplace pas** les étapes précédentes. Il reprend la NLA, le TLS, les certificats et les limites de session, et les applique à un groupe de serveurs.

#### 5.1 Les rôles et le labo

| Rôle | Ce qu'il fait [S21] | Port d'entrée | Serveur du labo |
|---|---|---|---|
| **Hôte de session** (*Session Host*) | Exécute les bureaux et les applications | 3389 | `RDS-SH1`, `10.60.0.51` |
| **Service Broker** (*Connection Broker*) | Choisit l'hôte, et ramène l'utilisateur à sa session déconnectée | 3389 | `RDS-CB`, `10.60.0.50` |
| **Gestionnaire de licences** (*Licensing*) | Délivre les CAL | RPC | `RDS-CB` |
| **Accès Web** (*Web Access*) | Page où l'utilisateur trouve ses bureaux et applications | 443 | `RDS-GW`, `10.60.0.52` |
| **Passerelle** (*Gateway*) | Transporte le RDP dans du HTTPS et décide qui va où | TCP 443, UDP 3391 | `RDS-GW` |

```mermaid
flowchart LR
    U["Utilisateur<br/>VM-Tiny ou externe"] -->|"1. HTTPS 443<br/>page web"| G["RDS-GW<br/>Accès Web et passerelle"]
    U -->|"2. RDP dans HTTPS 443"| G
    G -->|"3. RDP 3389"| B["RDS-CB<br/>Broker et licences"]
    B -.->|"4. va sur RDS-SH1"| G
    G -->|"5. RDP 3389"| S["RDS-SH1<br/>Hôte de session"]
```

Le client ne parle **jamais** directement à `RDS-SH1`. C'est l'intérêt du montage : un seul serveur est joignable, sur un seul port.

**Prérequis**
- Trois **Windows Server** de même version, membres du domaine, **jamais** le contrôleur de domaine : des utilisateurs ordinaires vont ouvrir des sessions dessus.
- Un compte administrateur local des trois serveurs. Commandes dans **Windows PowerShell 5.1 en administrateur**, sur `RDS-CB`, avec ce compte du domaine.
- Un nom unique pour les utilisateurs : `bureau.exemple.local`.

```powershell
# Sur VM-AD
New-ADOrganizationalUnit -Name "Serveurs-RDS" -Path $DN
"RDS-CB","RDS-SH1","RDS-GW" | ForEach-Object { Get-ADComputer $_ | Move-ADObject -TargetPath "OU=Serveurs-RDS,$DN" }
New-ADGroup -Name "GG-RDS-Utilisateurs" -GroupScope Global -Path "OU=Serveurs-RDS,$DN"
Add-ADGroupMember "GG-RDS-Utilisateurs" -Members rdp-test
Add-DnsServerResourceRecordA -ZoneName $Domaine -Name "bureau" -IPv4Address "10.60.0.52"
```

```powershell
# Sur RDS-CB : à coller dans chaque console de l'étape 5
$Broker     = "RDS-CB.exemple.local"
$Session    = "RDS-SH1.exemple.local"
$Passerelle = "RDS-GW.exemple.local"
$NomPublic  = "bureau.exemple.local"
$Collection = "Bureaux"
```

#### 5.2 Installer le déploiement (`RDS-CB`)

```powershell
Import-Module RemoteDesktop
New-RDSessionDeployment -ConnectionBroker $Broker -WebAccessServer $Passerelle -SessionHost $Session   # [S24]
Add-RDServer -Server $Broker     -Role RDS-LICENSING -ConnectionBroker $Broker                         # [S25]
Add-RDServer -Server $Passerelle -Role RDS-GATEWAY   -ConnectionBroker $Broker -GatewayExternalFqdn $NomPublic
Get-RDServer -ConnectionBroker $Broker          # chaque serveur avec ses rôles
```

`RDS-SH1` peut redémarrer pendant l'installation. **Équivalent graphique** : Gestionnaire de serveur > *Ajouter des rôles et fonctionnalités* > *Installation des services Bureau à distance* > *Déploiement standard* > *Déploiement de bureaux basés sur une session* [S22].

#### 5.3 Les licences

```powershell
Set-RDLicenseConfiguration -LicenseServer $Broker -Mode PerUser -ConnectionBroker $Broker              # [S26]
```

Ouvrez ensuite le **Gestionnaire de licences des services Bureau à distance** sur `RDS-CB` : activer le serveur, puis installer les CAL achetées.

| Point | À savoir [S23] |
|---|---|
| Période de grâce | **120 jours** sans serveur de licences. Suffisant pour un labo ; ensuite, les connexions sont refusées |
| CAL **par utilisateur** | Une personne, plusieurs appareils. Suivie dans l'Active Directory. Un dépassement n'est **pas bloqué** : c'est à vous de compter |
| CAL **par périphérique** | Un poste partagé par plusieurs personnes |
| Version | La CAL doit être de version **égale ou supérieure** à celle de l'hôte de session |

#### 5.4 Les certificats

À l'étape 3, un certificat prouvait l'identité de `Process`. Ici, l'utilisateur rencontre **trois** serveurs, et chaque nom affiché doit être prouvé.

| Ce qui est prouvé | Rôle dans `Set-RDCertificate` [S28] | Nom dans le certificat | Certificat |
|---|---|---|---|
| La page web | `RDWebAccess` | `bureau.exemple.local` | **A** |
| La passerelle | `RDGateway` | `bureau.exemple.local` | **A** |
| Le Broker, à la connexion | `RDRedirector` | `RDS-CB.exemple.local` | **B** |
| L'auteur des fichiers `.rdp` (signature) | `RDPublishing` | `RDS-CB.exemple.local` | **B** |
| L'hôte de session | Aucun : modèle `Lab-RDP` de l'étape 3, par GPO | `RDS-SH1.exemple.local` | Le sien |

**Pourquoi deux certificats A et B ?** Un seul, avec les deux noms, fonctionnerait. Mais la passerelle est le serveur le plus exposé : si elle est compromise, sa clé ne doit pas permettre de se faire passer pour le Broker (avis).

**Le modèle (`VM-AD`)** : `certtmpl.msc` > *Serveur Web* > *Dupliquer le modèle* [S27].

| Onglet | Réglage |
|---|---|
| Général | Nom complet **et** nom du modèle : `Lab-RDS` |
| Traitement de la demande | **Autoriser** l'exportation de la clé privée : RDS importe un fichier `.pfx` [S27] |
| Chiffrement | RSA **3072** bits au moins |
| Nom du sujet | *Fournir dans la demande* (réglage d'origine) |
| Extensions | *Authentification du serveur* seule, `1.3.6.1.5.5.7.3.1` [S27] |
| Conditions d'émission | **Approbation du gestionnaire de certificats** : le demandeur écrit lui-même le nom, quelqu'un doit donc le relire ([[Durcissement_AD_CS]]) |
| Sécurité | **Lecture** et **Inscrire** pour le seul ordinateur `RDS-CB` |

Publiez-le dans `certsrv.msc`, puis sur `RDS-CB` :

```powershell
# 1. Demander les deux certificats (ils restent en attente d'approbation)
foreach ($nom in $NomPublic, $Broker) {
  Get-Certificate -Template "Lab-RDS" -SubjectName "CN=$nom" -DnsName $nom -CertStoreLocation Cert:\LocalMachine\My
}
# 2. Sur VM-AD : certsrv.msc > Demandes en attente > vérifier les noms > Toutes les tâches > Délivrer

# 3. De retour sur RDS-CB : récupérer les certificats délivrés
Get-ChildItem Cert:\LocalMachine\REQUEST | ForEach-Object { Get-Certificate -Request $_ }
```

```powershell
# 4. Les donner aux rôles, par un fichier temporaire protégé par mot de passe
$mdp   = Read-Host "Mot de passe du PFX" -AsSecureString
$roles = @{ $NomPublic = "RDWebAccess","RDGateway" ; $Broker = "RDRedirector","RDPublishing" }
foreach ($nom in $roles.Keys) {
  $pfx  = Join-Path $env:TEMP "$nom.pfx"
  $cert = Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.Subject -eq "CN=$nom" -and $_.HasPrivateKey } |
          Sort-Object NotAfter | Select-Object -Last 1
  Export-PfxCertificate -Cert $cert -FilePath $pfx -Password $mdp | Out-Null
  foreach ($r in $roles[$nom]) {
    Set-RDCertificate -Role $r -ImportPath $pfx -Password $mdp -ConnectionBroker $Broker -Force
  }
  Remove-Item $pfx          # la clé privée ne doit pas traîner sur le disque
}
Get-RDCertificate -ConnectionBroker $Broker      # les quatre rôles doivent avoir un certificat approuvé
```

**Légende** : 🔒 secret, ne sort pas des serveurs · ✅ peut circuler

| Fichier | Qui le reçoit | Secret ? |
|---|---|---|
| `bureau.exemple.local.pfx`, `RDS-CB.exemple.local.pfx` | **Les serveurs RDS seulement**, le temps de l'import | 🔒 **Oui** : ils contiennent la clé privée |
| `Lab-Root-CA-G1.cer` | Les postes : par l'AD pour le domaine, à la main hors domaine (point 3.5) | ✅ Non |

Ni un utilisateur, ni un prestataire ne reçoit un `.pfx`. Pour des postes que vous ne gérez pas, Microsoft demande en production un certificat d'**autorité publique** sur la passerelle [S31] : il faut alors un nom de domaine public, `exemple.local` ne convient pas.

#### 5.5 La collection, et son durcissement (`RDS-CB`)

Une **collection** est un groupe d'hôtes de session qui offrent la même chose aux mêmes personnes.

```powershell
New-RDSessionCollection -CollectionName $Collection -SessionHost $Session -ConnectionBroker $Broker    # [S30]

# Qui a le droit d'entrer
Set-RDSessionCollectionConfiguration -CollectionName $Collection -ConnectionBroker $Broker `
  -UserGroup "EXEMPLE\GG-RDS-Utilisateurs"

# Sécurité de la connexion
Set-RDSessionCollectionConfiguration -CollectionName $Collection -ConnectionBroker $Broker `
  -AuthenticateUsingNLA $true -SecurityLayer SSL -EncryptionLevel High

# Redirections et durées, en minutes
Set-RDSessionCollectionConfiguration -CollectionName $Collection -ConnectionBroker $Broker `
  -ClientDeviceRedirectionOptions None
Set-RDSessionCollectionConfiguration -CollectionName $Collection -ConnectionBroker $Broker `
  -IdleSessionLimitMin 15 -DisconnectedSessionLimitMin 60 -BrokenConnectionAction Disconnect
```

| Réglage [S29] | Sans lui | Équivalent des étapes précédentes |
|---|---|---|
| `-UserGroup` | Les groupes autorisés sont ceux choisis à la création | Point 2.4 |
| `-AuthenticateUsingNLA $true` | L'écran de connexion peut être offert à tous | Point 2.3 |
| `-SecurityLayer SSL` | `Negotiate` : accepte un repli sans TLS | Point 2.3 |
| `-EncryptionLevel High` | `ClientCompatible` : s'aligne sur le client | Point 2.3 |
| `-ClientDeviceRedirectionOptions None` | Disques, presse-papiers et imprimantes passent du poste au serveur | Point 4.4 |
| Les trois durées | Une session oubliée reste ouverte | Point 4.4 |

`None` coupe aussi le presse-papiers et la **carte à puce**. Pour garder la carte dans la session : `-ClientDeviceRedirectionOptions SmartCard`.

**Publier une application seule**, sans le bureau [S36] :

```powershell
New-RDRemoteApp -CollectionName $Collection -DisplayName "Bloc-notes" -FilePath "C:\Windows\System32\notepad.exe" `
  -UserGroups "EXEMPLE\GG-RDS-Utilisateurs" -ConnectionBroker $Broker
```

> **RemoteApp n'est pas une cage.** L'application tourne dans une vraie session sur `RDS-SH1` : une boîte *Ouvrir un fichier* montre déjà le disque du serveur. Il faut donc protéger le serveur comme si le bureau entier était publié (avis).

**Une GPO pour les serveurs RDS (`VM-AD`)** : elle impose les mêmes réglages si quelqu'un modifie la collection, et fournit à `RDS-SH1` et `RDS-CB` leur certificat de l'étape 3.

```powershell
New-GPO -Name "RDS-Serveurs" | New-GPLink -Target "OU=Serveurs-RDS,$DN"
$cle = "HKLM\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
Set-GPRegistryValue -Name "RDS-Serveurs" -Key $cle -ValueName UserAuthentication -Type DWord -Value 1
Set-GPRegistryValue -Name "RDS-Serveurs" -Key $cle -ValueName SecurityLayer      -Type DWord -Value 2
Set-GPRegistryValue -Name "RDS-Serveurs" -Key $cle -ValueName MinEncryptionLevel -Type DWord -Value 3
Set-GPRegistryValue -Name "RDS-Serveurs" -Key $cle -ValueName CertTemplateName   -Type String -Value "Lab-RDP"
```

Ajoutez `RDS-SH1` et `RDS-CB` à l'onglet *Sécurité* du modèle `Lab-RDP` : **Lecture** et **Inscrire** (point 3.1).

#### 5.6 La passerelle : qui entre, et vers où

Deux stratégies se suivent. Il faut passer **les deux**.

| Stratégie | Question | Réglage du labo |
|---|---|---|
| **CAP** (*connexion*) | **Qui** peut traverser la passerelle ? [S33] | `GG-RDS-Utilisateurs`, redirections interdites |
| **RAP** (*ressource*) | Une fois entré, vers **quelles machines** et quels ports ? [S34] | Un groupe contenant `RDS-CB` et `RDS-SH1`, port 3389 |

Des stratégies **par défaut** sont créées à l'installation ; Microsoft prévoit d'en ajouter de plus précises [S31]. Une RAP peut viser **toutes** les ressources (type `ALL` [S34]) : dans ce cas, la passerelle devient une porte vers n'importe quel RDP du réseau.

1. Sur `VM-AD`, créer le groupe d'ordinateurs :

```powershell
New-ADGroup -Name "GG-RDS-Cibles" -GroupScope Global -Path "OU=Serveurs-RDS,$DN"
Add-ADGroupMember "GG-RDS-Cibles" -Members (Get-ADComputer RDS-CB), (Get-ADComputer RDS-SH1)
```

2. Sur `RDS-GW`, `tsgateway.msc` > *Stratégies* > *Stratégies d'autorisation des connexions* : créer `CAP-RDS`, groupe `EXEMPLE\GG-RDS-Utilisateurs`.
3. *Stratégies d'autorisation d'accès aux ressources* : créer `RAP-RDS`, même groupe d'utilisateurs, groupe de ressources `EXEMPLE\GG-RDS-Cibles`, port **3389 seulement**.
4. **Désactiver les stratégies créées par défaut** : une règle large, laissée à côté d'une règle précise, annule la précision.
5. Sur `RDS-CB`, imposer le passage par la passerelle, **même sur le réseau local** [S22][S32] :

```powershell
Set-RDDeploymentGatewayConfiguration -GatewayMode Custom -GatewayExternalFqdn $NomPublic -LogonMethod Password `
  -UseCachedCredentials $true -BypassLocal $false -ConnectionBroker $Broker -Force
```

6. **Fermer le chemin direct.** Tant que 3389 est ouvert à tous sur `RDS-CB` et `RDS-SH1`, la passerelle se contourne. En entreprise, c'est le pare-feu **entre les zones** qui l'impose : la passerelle dans sa propre zone, et seule autorisée vers 3389 ([[Guide_Pare_feu_Windows]] pour le filtrage local). Sur les deux serveurs, en complément :

```powershell
# Sur RDS-CB et RDS-SH1 : les règles d'entrée 3389 n'acceptent plus que la passerelle
Get-NetFirewallPortFilter | Where-Object LocalPort -eq "3389" | Get-NetFirewallRule |
  Where-Object { $_.Direction -eq "Inbound" -and $_.Enabled -eq "True" } |
  Set-NetFirewallRule -RemoteAddress "10.60.0.52"
```

**Le second facteur** : la passerelle est le bon endroit pour l'exiger, puisque tout le monde y passe. Elle peut confier l'authentification à un serveur RADIUS (rôle NPS), relié à un service de second facteur [S31][S35] ([[Authentification_multifacteur]]). Sans lui, **n'exposez pas** la passerelle à Internet : elle n'est protégée que par un mot de passe.

#### 5.7 Vérifier

**Légende** : ✅ doit passer · ⛔ doit être refusé · ⚠️ alerte attendue

| Test | Résultat attendu |
|---|---|
| `https://bureau.exemple.local/RDWeb` depuis `VM-Tiny` | ✅ Page de connexion, **aucune** alerte de certificat |
| Connexion avec `rdp-test` | ✅ La collection *Bureaux* et *Bloc-notes* apparaissent |
| Ouvrir le bureau | ✅ La session s'ouvre sur `RDS-SH1` (commande `hostname`) |
| Compte absent de `GG-RDS-Utilisateurs` | ⛔ Refusé |
| `Test-NetConnection RDS-SH1.exemple.local -Port 3389` depuis `VM-Tiny` | ⛔ `False` : le chemin direct est fermé |
| La même commande depuis `RDS-GW` | ✅ `True` |
| Fermer la fenêtre sans se déconnecter, puis revenir | ✅ On retrouve la **même** session |

```powershell
Get-RDUserSession -ConnectionBroker $Broker | Format-Table UserName, HostServer, SessionState
```

> Ouvrez la session depuis la page web ou avec le fichier `.rdp` qu'elle fournit. Ce fichier contient la passerelle et le nom de la collection. `mstsc /v:RDS-CB` seul n'indique pas la collection.

#### 5.8 Ce que RDS ne règle pas

- **Un serveur partagé est une cible de choix.** Un administrateur de `RDS-SH1`, ou un pirate qui le devient, atteint **toutes** les sessions ouvertes. Jamais d'administrateur du domaine sur un hôte de session ([[Modele_d_administration_en_niveaux]]).
- ***Remote Credential Guard* ne passe pas** par un Broker ni par une passerelle [S6] : le point 4.5 est perdu. Pour administrer un serveur sensible, gardez l'étape 4.
- **RDS n'est pas un bastion** : il n'enregistre pas les sessions.
- **Une panne de `RDS-CB` ou de `RDS-GW` arrête tout le monde.** En production, on double ces rôles.

**Et le prestataire du point 3.5 ?** La passerelle améliore son cas : il n'a besoin que du port 443, d'un compte et de votre racine (ou d'un certificat public). Il n'a plus d'accès réseau à `Process`. Pour que `Process` lui soit ouvert par ce chemin, ajoutez une CAP et une RAP **à lui**, avec `Process` seul comme cible.

---

### Option : IPsec avec certificat

**But** : reprendre le point 4.1 B (« seule cette machine peut atteindre 3389 »), pour une machine qui **n'a pas de compte dans le domaine**. Au lieu d'un ticket Kerberos, les deux machines se présentent un **certificat d'ordinateur** de votre AC.

**Légende** : ✅ oui · ⚠️ à éviter · ❌ non

| Preuve d'identité | Machine du domaine | Machine hors domaine | À retenir |
|---|---|---|---|
| **Kerberos** (4.1 B) | ✅ Le plus simple | ❌ Aucun compte | Rien à déployer, restriction par **groupe AD** |
| **Certificat** (cette option) | ✅ | ✅ [S40] | Une AC, un certificat par machine, une révocation à tenir |
| **Clé prépartagée** | ⚠️ À éviter | ⚠️ À éviter | Même secret des deux côtés, stocké **en clair** ; fortement déconseillée par Microsoft [S37] |

**Conseil** : gardez Kerberos pour `VM-Tiny` et n'utilisez le certificat que pour le poste externe. Les deux méthodes cohabitent, car chaque règle vise une adresse différente.

```mermaid
sequenceDiagram
    participant P as Poste externe (10.60.0.40)
    participant H as Process (10.60.0.20)
    P->>H: IKEv2, UDP 500 - je propose mes algorithmes
    H->>P: Mon certificat, signé par Lab-Issuing-CA-G1
    P->>H: Le mien, signé par la même AC
    Note over P,H: Chacun vérifie chaîne, usage, nom et révocation
    P->>H: RDP 3389, chiffré dans IPsec (ESP)
    Note over P,H: Puis seulement NLA et mot de passe
```

**À ne pas confondre** : il y a désormais **deux** certificats sur `Process`.

| Certificat | Usage (OID) | Qui le présente ? | Ce qu'il prouve |
|---|---|---|---|
| `Lab-RDP` (étape 3) | `1.3.6.1.4.1.311.54.1.2` | `Process` seul | « Je suis bien le serveur », à l'ouverture du RDP |
| `Lab-IPsec` (cette option) | `1.3.6.1.5.5.8.2.2` | **Les deux machines** | « Je suis une machine autorisée », **avant** tout RDP |

#### O.1 Deux modèles de certificat (`VM-AD`)

| Réglage | `Lab-IPsec` : machines du domaine | `Lab-IPsec-Externe` : poste externe |
|---|---|---|
| Modèle dupliqué | *Ordinateur* | *Serveur Web* |
| Exporter la clé privée | **Non** | **Non** |
| Chiffrement | RSA 3072 bits au moins | RSA 3072 bits au moins |
| Nom du sujet | Tiré de l'AD : *Nom commun* et *Nom DNS* | *Fournir dans la demande* |
| Stratégies d'application | Une seule : `IPsec IKE`, `1.3.6.1.5.5.8.2.2` | La même |
| Conditions d'émission | Aucune | **Approbation du gestionnaire de certificats** |
| Validité | 1 an | La durée de la mission |
| Sécurité | `PROCESS` : Lecture, Inscrire, *Inscription automatique* | Votre compte d'opérateur d'AC : Lecture, Inscrire |

- **Un usage réservé** sert de filtre : les règles n'accepteront que les certificats qui le portent. Un certificat web ou un `Lab-RDP` de la même AC sera refusé.
- **Aucune authentification client** dans ces modèles : un certificat volé ne doit pas permettre d'ouvrir une session dans le domaine.
- **Ici, l'inscription automatique convient**, à l'inverse de `Lab-RDP` : c'est Windows qui choisit le certificat selon l'usage, pas un service lié à un modèle. Il faut l'activer par GPO ([[Modeles_et_inscription_automatique_AD_CS]]).

Publiez les deux modèles, puis sur `Process` :

```powershell
gpupdate /force ; certutil -pulse
Get-ChildItem Cert:\LocalMachine\My | Where-Object { $_.EnhancedKeyUsageList.ObjectId -contains "1.3.6.1.5.5.8.2.2" } |
  Format-List Subject, DnsNameList, NotAfter, HasPrivateKey
```

#### O.2 Le certificat du poste externe

La règle ne change pas : **la clé privée naît sur le poste externe et n'en sort pas**. Le prestataire envoie une *demande*, vous renvoyez un *certificat*.

| Étape | Où ? | Fichier qui circule | Secret ? |
|---|---|---|---|
| 1. Créer la clé et la demande | Poste externe | `presta.req`, vers vous | ✅ Non |
| 2. Vérifier, signer | `VM-AD` | `presta.cer`, vers le prestataire | ✅ Non |
| 3. Installer | Poste externe | Aucun | ✅ La clé n'a jamais bougé |

**1. Sur le poste externe**, en administrateur. La racine et l'AC d'émission doivent déjà y être (point 3.5, étape C).

```powershell
@'
[Version]
Signature = "$Windows NT$"
[NewRequest]
Subject = "CN=pc-dupont.presta.exemple"
KeyAlgorithm = RSA
KeyLength = 3072
HashAlgorithm = sha256
MachineKeySet = TRUE
Exportable = FALSE
KeyUsage = 0xA0
ProviderName = "Microsoft Software Key Storage Provider"
[Extensions]
2.5.29.17 = "{text}"
_continue_ = "DNS=pc-dupont.presta.exemple"
2.5.29.37 = "{text}1.3.6.1.5.5.8.2.2"
'@ | Set-Content C:\Temp\presta.inf -Encoding ASCII

certreq -new C:\Temp\presta.inf C:\Temp\presta.req      # [S45]
```

`MachineKeySet = TRUE` est indispensable : sans lui, la clé appartient à l'**utilisateur** et IPsec, qui travaille au nom de la machine, ne peut pas s'en servir [S45].

**2. Sur `VM-AD`** :

```powershell
certreq -submit -attrib "CertificateTemplate:Lab-IPsec-Externe" C:\Temp\presta.req     # noter le numéro de demande
certutil -dump C:\Temp\presta.req        # vérifier le nom et l'usage AVANT d'approuver
certutil -resubmit 42                    # remplacer 42 par le numéro : approuve la demande
certreq -retrieve 42 C:\Temp\presta.cer
```

Vérifiez par téléphone que la demande vient bien du prestataire. Ce certificat ouvre la première porte.

**3. Sur le poste externe** :

```powershell
certreq -accept -machine C:\Temp\presta.cer
Get-ChildItem Cert:\LocalMachine\My | Where-Object Subject -eq "CN=pc-dupont.presta.exemple" |
  Format-List Subject, Issuer, HasPrivateKey          # HasPrivateKey doit valoir True
```

#### O.3 La fonction commune aux deux côtés

Les deux machines doivent proposer **la même chose**. Une seule fonction évite les écarts. Collez-la sur `VM-AD` (pour écrire dans la GPO) **et** sur le poste externe.

```powershell
function Add-IPsecCertificat {
  param(
    [string]$Magasin,      # "exemple.local\RDP-Process" pour une GPO, "PersistentStore" pour la machine locale
    [string]$IPPair,       # adresse de l'AUTRE machine
    [string]$NomPair       # nom DNS attendu dans le certificat de l'AUTRE machine
  )
  $racine = "CN=Lab-Root-CA-G1"          # nom EXACT de la racine
  $usage  = "1.3.6.1.5.5.8.2.2"
  $commun = @{ Machine = $true; Cert = $true; Authority = $racine; AuthorityType = "Root"; ExtendedKeyUsage = $usage }

  # Quel certificat je présente, et lequel j'accepte en face
  $presente = New-NetIPsecAuthProposal @commun -SelectionCriteria
  $accepte  = New-NetIPsecAuthProposal @commun -ValidationCriteria -SubjectNameType DomainName -SubjectName $NomPair
  $auth = New-NetIPsecPhase1AuthSet -PolicyStore $Magasin -DisplayName "IPsec cert $NomPair" -Proposal $presente, $accepte   # [S38]

  # Algorithmes : négociation (mode principal), puis données (mode rapide)
  $mm = New-NetIPsecMainModeCryptoSet -PolicyStore $Magasin -DisplayName "IPsec cert $NomPair" -Proposal (
          New-NetIPsecMainModeCryptoProposal -Encryption AES256 -Hash SHA256 -KeyExchange DH20)
  $qm = New-NetIPsecQuickModeCryptoSet -PolicyStore $Magasin -DisplayName "IPsec cert $NomPair" -Proposal (
          New-NetIPsecQuickModeCryptoProposal -Encapsulation ESP -Encryption AESGCM256 -ESPHash AESGMAC256)

  New-NetIPsecMainModeRule -PolicyStore $Magasin -DisplayName "IPsec cert $NomPair" -RemoteAddress $IPPair `
    -Phase1AuthSet $auth.Name -MainModeCryptoSet $mm.Name          # [S43]
  New-NetIPsecRule -PolicyStore $Magasin -DisplayName "IPsec cert $NomPair" -RemoteAddress $IPPair `
    -InboundSecurity Request -OutboundSecurity Request -KeyModule IKEv2 `
    -Phase1AuthSet $auth.Name -QuickModeCryptoSet $qm.Name
}
```

| Élément | Pourquoi |
|---|---|
| `-Authority` | Le nom de l'AC est sensible à la **casse** et à l'**ordre** des éléments [S39]. C'est la première cause d'échec |
| `-SelectionCriteria` / `-ValidationCriteria` | Le premier choisit **mon** certificat, le second juge **celui d'en face** [S37]. Sans cette séparation, `Process` chercherait chez lui un certificat au nom du prestataire |
| `-SubjectName` | N'accepte que **ce** poste. Sans lui, **toute** machine dotée d'un certificat `1.3.6.1.5.5.8.2.2` de votre AC est acceptée |
| `-KeyModule IKEv2` | Possible avec des certificats d'ordinateur et sans seconde authentification [S41]. Se règle **uniquement** en PowerShell [S39] |
| `AESGCM256` | Chiffre et protège contre la modification en une seule opération. Réservé au mode rapide [S44] |
| `DH20` | Échange de clés sur courbe elliptique de 384 bits |

**Nom exact de la racine** : avec un nom simple comme ici, pas d'ambiguïté. S'il comporte plusieurs éléments, Microsoft l'écrit en partant du haut (`DC=com, DC=contoso, DC=corp, CN=…`) [S39], alors que la propriété `Subject` l'affiche dans l'autre sens. Pour le lire dans cet ordre :

```powershell
$r = Get-ChildItem Cert:\LocalMachine\Root | Where-Object Subject -like "*Lab-Root-CA-G1*"
$r.SubjectName.Decode("None")          # de la racine du nom vers le CN
```

#### O.4 Côté `Process`, par GPO (`VM-AD`)

```powershell
$IPPresta = "10.60.0.40"
$gpo = "$Domaine\RDP-Process"

# 1. La négociation IPsec avec ce poste
Add-IPsecCertificat -Magasin $gpo -IPPair $IPPresta -NomPair "pc-dupont.presta.exemple"

# 2. Le port 3389 ne s'ouvre à ce poste que s'il est authentifié ET chiffré [S3][S41]
foreach ($proto in "TCP","UDP") {
  New-NetFirewallRule -PolicyStore $gpo -DisplayName "RDP $proto externe IPsec" -Direction Inbound -Action Allow `
    -Protocol $proto -LocalPort 3389 -RemoteAddress $IPPresta -Authentication Required -Encryption Required
}

# 3. Refuser un certificat révoqué
Set-NetFirewallSetting -PolicyStore $gpo -CertValidationLevel RequireCrlCheck
```

**Retirez `$IPPresta` des règles « RDP TCP » et « RDP UDP »** si vous l'y aviez mis au point 3.5. Sinon l'ancienne règle, sans IPsec, laisse passer le poste et la nouvelle ne sert à rien.

**Le troisième réglage n'est pas un détail.** Par défaut, IPsec **ne consulte aucune liste de révocation** [S42] : un certificat révoqué reste accepté.

**Légende** : ✅ refusé, donc sûr · ⚠️ accepté sans certitude · ❌ accepté à tort

| `CertValidationLevel` [S42] | Certificat révoqué | CRL injoignable |
|---|---|---|
| `None` (défaut) | ❌ **Accepté** | ⚠️ Accepté |
| `AttemptCrlCheck` | ✅ Refusé | ⚠️ Accepté |
| `RequireCrlCheck` | ✅ Refusé | ✅ **Refusé** |

`RequireCrlCheck` rend la CRL indispensable : périmée, elle coupe l'accès. Il s'applique à **toutes** les règles IPsec par certificat de la machine.

#### O.5 Côté poste externe, en local

Ce poste ne reçoit pas vos GPO. On écrit donc dans sa configuration locale, cas prévu par Microsoft [S39]. Après avoir collé la fonction O.3, en administrateur :

```powershell
Add-IPsecCertificat -Magasin "PersistentStore" -IPPair "10.60.0.20" -NomPair "Process.exemple.local"
```

La règle ne vise que `10.60.0.20` : le reste du réseau du prestataire n'est pas touché.

**Entre les deux machines**, tout pare-feu doit laisser passer **UDP 500**, **UDP 4500** (traversée de NAT) et le protocole IP **50** (ESP) ([[VPN_IPsec]]). Derrière un NAT, `Process` voit une autre adresse que `10.60.0.40` : ces règles ne conviennent plus telles quelles, préférez un VPN.

#### O.6 Vérifier

Après `gpupdate /force` sur `Process`, depuis le poste externe :

```powershell
Test-NetConnection Process.exemple.local -Port 3389      # TcpTestSucceeded : True
Get-NetIPsecMainModeSA  | Format-List                    # une association avec 10.60.0.20
Get-NetIPsecQuickModeSA | Format-List                    # chiffrement AES-GCM 256
```

**Légende** : ✅ doit passer · ⛔ doit être refusé · ⚠️ alerte attendue

| Test | Résultat attendu |
|---|---|
| Poste externe, tout en place | ✅ RDP ouvert, associations visibles des deux côtés |
| Désactiver la règle sur le poste externe (`Disable-NetIPsecRule -DisplayName "IPsec cert*"`) | ⛔ 3389 **fermé** : c'est bien IPsec qui ouvre |
| Autre machine qui prend l'adresse `10.60.0.40`, sans certificat | ⛔ 3389 **fermé** : voilà le gain sur la méthode 4.1 A |
| `VM-Tiny` | ✅ Inchangé : Kerberos ou adresse, selon le point 4.1 |
| Certificat révoqué, CRL publiée et rafraîchie | ⛔ 3389 **fermé** à la prochaine négociation |

Faites le deuxième test : un port ouvert ne prouve pas qu'IPsec sert à quelque chose.

**Si la négociation échoue** : `certutil -verify -urlfetch` sur le certificat d'en face, puis une trace sur la machine en cause [S39].

```powershell
netsh wfp capture start
# refaire la connexion, puis :
netsh wfp capture stop          # produit wfpdiag.cab ; lire wfpdiag.xml, chercher ERROR_IPSEC_IKE
```

`ERROR_IPSEC_IKE_NO_CERT` signifie qu'aucun certificat local ne convient : mauvais magasin, mauvais usage, clé privée absente, ou nom d'AC mal écrit.

#### O.7 Variante : un poste du domaine par certificat

Possible pour `VM-Tiny`, si vous voulez une seule méthode partout. Il faut alors associer le certificat à son **compte d'ordinateur**, pour garder la restriction au groupe `GG-Postes-RDP` : c'est le rôle de `-AccountMapping` [S37].

1. Donner aussi `Lab-IPsec` à `VM-Tiny` (Lecture, Inscrire, Inscription automatique).
2. Supprimer les deux règles « IPsec RDP » du point 4.1 B, **dans les deux GPO**.
3. Dans `$accepte`, côté `Process`, remplacer `-SubjectNameType … -SubjectName …` par `-AccountMapping`.
4. Appeler la fonction pour `RDP-Process` (vers `$IPPoste`) et pour `RDP-Client` (vers `$IPHote`).
5. Garder sur « RDP TCP » et « RDP UDP » le filtre `-RemoteMachine` du point 4.1 B.

Sans compte AD, `-AccountMapping` ne peut pas fonctionner : pour le poste externe, on filtre par le **nom** du certificat.

**Avec RDS ?** Entre `RDS-GW`, `RDS-CB` et `RDS-SH1`, tous membres du domaine, IPsec par Kerberos (4.1 B) suffit. Pour un client externe, la passerelle 443 remplace IPsec : inutile de cumuler.

#### O.8 Fin de mission et retour arrière

```powershell
# 1. Sur VM-AD : fermer l'accès tout de suite
Remove-NetFirewallRule -PolicyStore "$Domaine\RDP-Process" -DisplayName "RDP * externe IPsec"

# 2. Révoquer le certificat (numéro de série lu dans certsrv.msc), puis publier la liste
certutil -revoke "NUMERO_DE_SERIE" 5          # 5 = cessation d'activité
certutil -crl

# 3. Retirer les objets IPsec. Ici la GPO ; sur le poste externe, mettre "PersistentStore"
$magasin = "$Domaine\RDP-Process"
Get-NetIPsecRule               -PolicyStore $magasin -DisplayName "IPsec cert*" | Remove-NetIPsecRule
Get-NetIPsecMainModeRule       -PolicyStore $magasin -DisplayName "IPsec cert*" | Remove-NetIPsecMainModeRule
Get-NetIPsecPhase1AuthSet      -PolicyStore $magasin -DisplayName "IPsec cert*" | Remove-NetIPsecPhase1AuthSet
Get-NetIPsecMainModeCryptoSet  -PolicyStore $magasin -DisplayName "IPsec cert*" | Remove-NetIPsecMainModeCryptoSet
Get-NetIPsecQuickModeCryptoSet -PolicyStore $magasin -DisplayName "IPsec cert*" | Remove-NetIPsecQuickModeCryptoSet
```

Les règles se suppriment **avant** les jeux qu'elles utilisent. Une connexion déjà ouverte peut survivre quelques minutes : fermez aussi la session du prestataire.

**Limites** : ce certificat prouve la **machine**, pas la personne ni la santé du poste. Un poste externe infecté, avec son certificat, passe. Un VPN avec second facteur suivi d'un [[Bastion_d_administration]] reste la cible en entreprise.

---

### Dépanner

| Symptôme | Cause probable | Solution |
|---|---|---|
| Port 3389 fermé | GPO non appliquée ou pare-feu | `gpresult /r /scope computer`, puis points 2.3 et 4.1 |
| « Compte non autorisé à se connecter à distance » | Utilisateur absent du groupe | Point 2.4 ; fermer puis rouvrir la session de l'utilisateur |
| Toujours un certificat autosigné | Modèle non publié, droit *Inscrire* absent ou nom différent | Point 3.1, puis `certutil -pulse`, `Restart-Service SessionEnv -Force` ou redémarrage |
| Impossible de vérifier la révocation | CRL de la racine **ou de l'AC d'émission** non publiée, périmée ou injoignable | Point 3.3 ; poste hors domaine : point 3.5 ; `certutil -verify -urlfetch process.cer` montre l'adresse en échec |
| Plusieurs certificats RDP s'accumulent | Nom complet et nom du modèle différents | Recréer le modèle avec deux noms identiques |
| Alerte « autorité non approuvée » sur un poste externe | Racine absente du poste, hors domaine | Point 3.5, étape C |
| Refus par IP à l'étape 3 | Comportement voulu | Se connecter par nom |
| `/remoteGuard` échoue | Connexion par IP, contrôleur injoignable, ou hôte non autorisé | Point 4.5, `klist` pour voir les tickets |
| Port fermé après l'ajout d'IPsec | `VM-Tiny` pas redémarré depuis son ajout au groupe, ou négociation en échec | `Get-NetIPsecMainModeSA` sur `Process` ; revenir à la méthode A |
| La carte n'est pas proposée | Mauvais modèle, UPN absent, certificat expiré | Point 4.8, `certutil -scinfo` |
| Carte refusée par le domaine | Certificat du contrôleur absent, AC hors de NTAuth, CRL périmée | Point 4.7 |
| RDS : alerte de certificat à l'ouverture du bureau | Le nom présenté n'est pas dans le certificat du rôle | Point 5.4, `Get-RDCertificate` |
| RDS : la page web s'ouvre, le bureau non | CAP ou RAP trop stricte, ou `RDS-CB` absent des cibles | Point 5.6 ; journal *TerminalServices-Gateway* de `RDS-GW` |
| RDS : refus après environ quatre mois | Période de grâce de 120 jours écoulée [S23] | Point 5.3 |
| IPsec par certificat : aucune association | Nom de l'AC mal écrit, certificat dans le magasin de l'utilisateur, usage absent | Points O.2, O.3 et O.6 |
| IPsec par certificat : coupure soudaine | CRL périmée avec `RequireCrlCheck`, ou certificat expiré | Point O.4 |
| RDP totalement bloqué | Réglage trop strict | Console Hyper-V, puis corriger la GPO ou revenir au point de contrôle |

### Aller encore plus loin

| Besoin | Solution |
|---|---|
| Plusieurs administrateurs, accès enregistrés | [[Bastion_d_administration]] |
| Accès depuis l'extérieur | VPN avec second facteur, puis RDP ; jamais 3389 sur Internet ([[RDP_securite]]) |
| Administration sans bureau graphique | [[WinRM]] |

## Risques et attaques

**Légende** : ✅ attaque bloquée ou corrigée · ⚠️ protection partielle, à surveiller · ❌ attaque possible

| Attaque | Étape 1 | Étape 2 | Étape 3 | Étape 4A | Étape 4B |
|---|---|---|---|---|---|
| Écoute passive du réseau | ✅ Bloquée | ✅ Bloquée | ✅ Bloquée | ✅ Bloquée | ✅ Bloquée |
| Réglage oublié sur une machine | ❌ Possible | ✅ Corrigé par la GPO | ✅ Corrigé par la GPO | ✅ Corrigé par la GPO | ✅ Corrigé par la GPO |
| Fausse machine `Process` | ⚠️ Avertissement | ⚠️ Avertissement | ✅ **Refusée** | ✅ **Refusée** | ✅ **Refusée** |
| Connexion depuis un autre poste | ❌ Possible | ❌ Possible | ❌ Possible | ✅ **Bloquée** | ✅ **Bloquée** |
| Essais de mots de passe en série | ❌ Possibles | ❌ Possibles | ❌ Possibles | ⚠️ **Freinés** | ✅ **Sans effet** sur ce compte |
| Vol d'identifiants sur `Process` compromis | ❌ Possible | ❌ Possible | ❌ Possible | ⚠️ **Bloqué** hors session ouverte | ⚠️ **Bloqué** hors session ouverte |
| Mot de passe volé, utilisé depuis `VM-Tiny` | ❌ Possible | ❌ Possible | ❌ Possible | ❌ Possible | ✅ **Bloqué** |
| `VM-Tiny` lui-même compromis | ❌ Possible | ❌ Possible | ❌ Possible | ❌ Possible | ⚠️ Possible pendant la session |

- **« Avertissement » n'est pas « bloqué »** : aux étapes 1 et 2, un utilisateur qui clique *Oui* peut livrer sa session à une fausse machine, malgré le chiffrement.
- **La dernière ligne** montre la limite de tout le montage : le poste de départ doit être aussi bien protégé que le serveur. Un poste d'administration ne sert ni au courriel ni au Web.
- **Avec RDS**, le risque se déplace : un hôte de session compromis expose **toutes** ses sessions, et la passerelle devient la cible des essais de mots de passe (points 5.6 et 5.8).
- **Avec IPsec par certificat**, le risque est un certificat délivré trop largement ou révoqué sans effet : filtrer par nom et activer la vérification des CRL (points O.3 et O.4).
- **RDP sert à la progression latérale** : un compte valide suffit à passer d'une machine à l'autre [S9]. D'où l'intérêt de limiter les postes et les groupes.

## Protections et exigences

| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| RDP désactivé là où il ne sert pas | Essentiel | Recommandation | [S9] |
| RDP jamais exposé à Internet, filtré entre les zones | Essentiel | Recommandation | [S9] |
| NLA exigée | Essentiel | Recommandation | [S1] |
| Réglages imposés par GPO, accès donnés par un groupe (étape 2) | Essentiel | Avis | — |
| Revue régulière des membres autorisés au RDP | Essentiel | Recommandation | [S9] |
| Verrouillage après 10 essais | Essentiel | Recommandation | [S7] |
| Durée des sessions inactives et déconnectées limitée | Essentiel | Recommandation | [S9] |
| Certificat d'AC réservé au RDP, sans inscription automatique (étape 3) | Renforcé | Recommandation | [S5] |
| CRL publiée en HTTP si des postes hors domaine se connectent | Renforcé | Recommandation | [S18] |
| Compte de prestataire nominatif, à date d'expiration | Essentiel | Avis | — |
| Client qui refuse une machine non authentifiée | Renforcé | Avis | — |
| Port 3389 ouvert au seul poste d'administration | Renforcé | Avis | — |
| Fusion des règles de pare-feu locales désactivée | Renforcé | Recommandation (environnements à haute sécurité) | [S4] |
| RDP interdit aux administrateurs du domaine hors contrôleurs | Renforcé | Avis | — |
| Remote Credential Guard | Renforcé | Recommandation | [S6] |
| Second facteur pour les accès distants (étape 4B) | Renforcé | Recommandation | [S9] |
| RDS : NLA, TLS imposé et chiffrement élevé sur la collection | Essentiel | Avis | — |
| RDS : certificat reconnu par les postes sur la passerelle | Essentiel | Recommandation | [S31] |
| RDS : passage par la passerelle, même en local | Renforcé | Recommandation | [S22] |
| RDS : CAP et RAP limitées à un groupe et aux seules cibles utiles | Renforcé | Avis | — |
| RDS : second facteur à la passerelle | Renforcé | Recommandation | [S35] |
| IPsec : pas de clé prépartagée | Essentiel | Recommandation | [S37] |
| IPsec par certificat : usage réservé, nom vérifié, CRL exigée | Élevé | Avis | — |
| Poste imposé par IPsec ou stratégie d'authentification | Élevé | Recommandation (comptes à privilèges) | [S11] |

**Deux positions de Microsoft à connaître** : *Remote Credential Guard* convient à l'usage courant, mais **pas au support** sur un poste peut-être déjà compromis, où Microsoft conseille `/restrictedAdmin` avec LAPS [S6].

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : trois machines virtuelles, un domaine de test, sans lien avec un réseau réel.

### Exercice 1 : monter les étapes
1. Réalisez les étapes 1 à 4A dans l'ordre, avec un point de contrôle avant chacune.
2. À chaque étape, notez le résultat de ces quatre tests :

**Légende** : ✅ résultat sûr · ⚠️ repose sur l'utilisateur · ❌ faible

| Test | Ét. 1 | Ét. 2 | Ét. 3 | Ét. 4A |
|---|---|---|---|---|
| Par nom, depuis `VM-Tiny` | ✅ Oui | ✅ Oui | ✅ Oui | ✅ Oui |
| Par IP, depuis `VM-Tiny` | ⚠️ Avertissement | ⚠️ Avertissement | ✅ Refus | ✅ Refus |
| Port 3389 depuis `VM-AD` | ❌ Ouvert | ❌ Ouvert | ❌ Ouvert | ✅ **Fermé** |
| 11 mauvais mots de passe | ❌ Rien | ❌ Rien | ❌ Rien | ✅ Compte verrouillé |

3. Essayez ensuite la carte à puce virtuelle (4B), puis le mot de passe : lequel passe encore ?

### Exercice complémentaire : RDS et IPsec
Trois serveurs Windows Server de plus pour RDS ; un poste hors domaine pour IPsec.

1. Montez l'étape 5, puis remplissez le tableau du point 5.7. Quel test prouve que la passerelle ne se contourne pas ?
2. Réactivez la RAP par défaut et essayez d'atteindre `Process` par la passerelle. Que constatez-vous ?
3. Montez l'option IPsec, puis donnez l'adresse `10.60.0.40` à une autre machine. Le port 3389 répond-il ?
4. Révoquez le certificat du poste externe **sans** le point O.4 (3), puis avec. Qu'est-ce qui change ?

*Réponses :* 1. `Test-NetConnection` vers `RDS-SH1`, qui doit échouer depuis `VM-Tiny`. 2. Si elle vise toutes les ressources, `Process` devient joignable. 3. Non : l'adresse ne suffit plus, il faut le certificat. 4. Sans le réglage, le certificat révoqué est accepté.

### Exercice 2 : à quelle étape est cette machine ?
Script en **lecture seule** ; il n'a pas besoin des droits d'administrateur.

```powershell
$p = "HKLM:\SOFTWARE\Policies\Microsoft\Windows NT\Terminal Services"
$d = "HKLM:\SOFTWARE\Policies\Microsoft\Windows\CredentialsDelegation"
function Lire($cle, $nom) { (Get-ItemProperty $cle -Name $nom -ErrorAction SilentlyContinue).$nom }
$local = Lire "HKLM:\SYSTEM\CurrentControlSet\Control\Terminal Server" fDenyTSConnections
$gpo   = Lire $p fDenyTSConnections
[pscustomobject]@{
  "RDP actif"                  = if ($null -ne $gpo) { $gpo -eq 0 } else { $local -eq 0 }
  "Impose par GPO (etape 2)"   = $null -ne $gpo
  "NLA par GPO (etape 2)"      = (Lire $p UserAuthentication) -eq 1
  "TLS par GPO (etape 2)"      = (Lire $p SecurityLayer) -eq 2
  "Modele de cert. (etape 3)"  = Lire $p CertTemplateName
  "Client strict (etape 3)"    = (Lire $p AuthenticationLevel) -eq 1
  "Cred. Guard hote (etape 4)" = (Lire $d AllowProtectedCreds) -eq 1
  "Session limitee (etape 4)"  = [int](Lire $p MaxIdleTime) -gt 0
} | Format-List
```

Résultat obtenu sur un Windows 11 hors domaine, RDP éteint :
```text
RDP actif                  : False
Impose par GPO (etape 2)   : False
NLA par GPO (etape 2)      : False
TLS par GPO (etape 2)      : False
Modele de cert. (etape 3)  :
Client strict (etape 3)    : False
Cred. Guard hote (etape 4) : False
Session limitee (etape 4)  : False
```
Sur `Process`, les lignes doivent passer à `True` au fil des étapes ; « Client strict » se lit sur `VM-Tiny`.

**Questions**
1. À l'étape 3, pourquoi la connexion par IP est-elle refusée alors que le certificat est valide ?
2. Un collègue a volé le mot de passe de `rdp-test`. À quelle étape ne lui sert-il plus à rien ?
3. Pourquoi `1` est-il plus strict que `2` pour `AuthenticationLevel` ?
4. À l'étape 4, `VM-AD` atteint encore le port 3389. Où chercher ?

*Réponses :* 1. Le certificat contient le nom, pas l'adresse. 2. À l'étape 4B ; à l'étape 4A il fonctionne encore depuis `VM-Tiny`. 3. `1` refuse, `2` laisse l'utilisateur choisir. 4. Une règle de pare-feu locale restée active depuis l'étape 1.

### Ce qui a été vérifié, et ce qui ne l'a pas été
- **Vérifié** le 2027-01-02 sur un Windows 11 en français (10.0.26100), en lecture seule : noms et valeurs des stratégies dans les modèles d'administration (`TerminalServer.admx`, `CredSsp.admx`, `Kdc.admx`, `Kerberos.admx`), groupe de pare-feu `-28752`, groupe `S-1-5-32-555`, libellés des événements 1149, 21, 23, 24 et 25, options de `tpmvscmgr`, syntaxe PowerShell de tous les blocs, règles de pare-feu et IPsec en essai à blanc (`-WhatIf`), exercice 2.
- **À VÉRIFIER** : le point 3.5 (poste hors domaine) n'a pas été rejoué. En particulier : la réémission du certificat après suppression, le texte exact des alertes, et l'effet d'une CRL delta absente avec le palliatif.
- **À VÉRIFIER** : la procédure complète (étapes 1 à 4B) n'a pas été rejouée sur un domaine lors de la rédaction. En particulier : la négociation IPsec du point 4.1 B, le comportement du RDP ordinaire avec une stratégie d'authentification (4.1 C), la taille de clé acceptée par une carte virtuelle, et le libellé français exact des écrans de `certtmpl.msc`, `dsac.exe` et de l'option de sécurité « carte à puce ».
- **Vérifié** le 2027-01-02 sur un Windows 11, sans rien enregistrer : création en mémoire des propositions IPsec par certificat (critères de choix et de contrôle séparés, usage, nom DNS), algorithmes acceptés, règles et jeux en `-WhatIf`, valeur par défaut `CertValidationLevel : None`, syntaxe PowerShell de tous les nouveaux blocs.
- **À VÉRIFIER** : l'étape 5 (RDS) n'a pas été jouée ; le module `RemoteDesktop` n'existe pas sur le poste de rédaction, ses commandes viennent de la documentation. En particulier : le compte utilisé par `Get-Certificate` pour demander au nom de `RDS-CB`, l'étendue exacte des CAP et RAP créées par défaut, les libellés français de `tsgateway.msc`.
- **À VÉRIFIER** : l'option IPsec avec certificat n'a pas été jouée entre deux machines. En particulier : l'usage `1.3.6.1.5.5.8.2.2` seul (aucune page Microsoft ouverte ne dit quel usage est exigé), la combinaison des deux critères dans un même jeu et la correspondance de `DomainName` avec le nom DNS du certificat.

## Fiches liées
- [[RDP_fonctionnement]]
- [[RDP_securite]]
- [[Certificats_RDP_et_802_1X_avec_AD_CS]]
- [[Racine_OpenSSL_hors_ligne_et_AD_CS]]
- [[Integrer_une_machine_Windows_au_domaine]]
- [[Administrer_Active_Directory_en_PowerShell]]
- [[GPO_de_securite]]
- [[Modele_d_administration_en_niveaux]]
- [[Authentification_multifacteur]]
- [[Guide_Pare_feu_Windows]]
- [[VPN_IPsec]]
- [[Bastion_d_administration]]
- [[Modeles_et_inscription_automatique_AD_CS]]

## Sources
- [S1] *Enable Remote Desktop on your PC*, Microsoft, version page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remotepc/remote-desktop-allow-access
- [S2] *Set-GPRegistryValue (GroupPolicy)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/grouppolicy/set-gpregistryvalue
- [S3] *New-NetFirewallRule (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netfirewallrule
- [S4] *Windows Firewall Rules*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/rules
- [S5] *Remote Desktop Services enrolling for TLS certificate from an Enterprise CA*, Microsoft (Ask the Directory Services Team), version article, 2024-08-19 — https://techcommunity.microsoft.com/blog/askds/remote-desktop-services-enrolling-for-tls-certificate-from-an-enterprise-ca/4137437
- [S6] *Remote Credential Guard*, Microsoft, version page, 2026-11-17 — https://learn.microsoft.com/en-us/windows/security/identity-protection/remote-credential-guard
- [S7] *Account lockout threshold*, Microsoft, version page, 2026-12-23 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/account-lockout-threshold
- [S8] *Deny log on through Remote Desktop Services*, Microsoft, version page, 2026-12-23 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/deny-log-on-through-remote-desktop-services
- [S9] *Remote Services: Remote Desktop Protocol (T1021.001)*, MITRE ATT&CK, version 1.4, 2026-05-12 — https://attack.mitre.org/techniques/T1021/001/
- [S10] *New-NetIPsecRule (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2026-06-24 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecrule
- [S11] *Guidance about how to configure protected accounts*, Microsoft, version page, 2025-09-23 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/manage/how-to-configure-protected-accounts
- [S12] *Virtual Smart Card Overview*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/identity-protection/virtual-smart-cards/virtual-smart-card-overview
- [S13] *Get Started with Virtual Smart Cards: Walkthrough Guide*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/identity-protection/virtual-smart-cards/virtual-smart-card-get-started
- [S14] *Certificate Requirements and Enumeration*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/identity-protection/smart-cards/smart-card-certificate-requirements-and-enumeration
- [S15] *Interactive logon: Require Windows Hello for Business or smart card*, Microsoft, version page, 2026-12-23 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/security-policy-settings/interactive-logon-require-smart-card
- [S16] *Set-ADUser (ActiveDirectory)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/activedirectory/set-aduser
- [S17] *Remote Desktop sign-in with Windows Hello for Business*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/rdp-sign-in
- [S18] *Configure single sign-on (SSO) for Microsoft Entra joined devices*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/identity-protection/hello-for-business/hello-hybrid-aadj-sso
- [S19] *Add-CACrlDistributionPoint (ADCSAdministration)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/adcsadministration/add-cacrldistributionpoint
- [S20] *Add-DnsClientNrptRule (DnsClient)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/dnsclient/add-dnsclientnrptrule
- [S21] *Remote Desktop Services roles*, Microsoft, version page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-roles
- [S22] *Deploy your Remote Desktop environment*, Microsoft, version page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-deploy-infrastructure
- [S23] *License Remote Desktop Services with Client Access Licenses (CALs)*, Microsoft, version page, 2026-04-02 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-client-access-license
- [S24] *New-RDSessionDeployment (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/new-rdsessiondeployment
- [S25] *Add-RDServer (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/add-rdserver
- [S26] *Set-RDLicenseConfiguration (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rdlicenseconfiguration
- [S27] *Use certificates in Remote Desktop Services*, Microsoft, version page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/remote-desktop-services-certificates
- [S28] *Set-RDCertificate (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2026-09-23 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rdcertificate
- [S29] *Set-RDSessionCollectionConfiguration (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rdsessioncollectionconfiguration
- [S30] *New-RDSessionCollection (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/new-rdsessioncollection
- [S31] *Remote Desktop Services - Access from anywhere*, Microsoft, version page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-plan-access-from-anywhere
- [S32] *Set-RDDeploymentGatewayConfiguration (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/set-rddeploymentgatewayconfiguration
- [S33] *Win32_TSGatewayConnectionAuthorizationPolicy class*, Microsoft, version page, 2020-12-11 — https://learn.microsoft.com/en-us/windows/win32/termserv/win32-tsgatewayconnectionauthorizationpolicy
- [S34] *Create method of the Win32_TSGatewayResourceAuthorizationPolicy class*, Microsoft, version page, 2020-12-11 — https://learn.microsoft.com/en-us/windows/win32/termserv/create-win32-tsgatewayresourceauthorizationpolicy
- [S35] *Plan Multifactor Authentication for Remote Desktop Services*, Microsoft, version page, 2026-02-16 — https://learn.microsoft.com/en-us/windows-server/remote/remote-desktop-services/rds-plan-mfa
- [S36] *New-RDRemoteApp (RemoteDesktop)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/remotedesktop/new-rdremoteapp
- [S37] *New-NetIPsecAuthProposal (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecauthproposal
- [S38] *New-NetIPsecPhase1AuthSet (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecphase1authset
- [S39] *Securing End-to-End IPsec Connections by Using IKEv2 in Windows Server 2012*, Microsoft, version page, 2021-11-12 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/securing-end-to-end-ipsec-connections-by-using-ikev2
- [S40] *Planning Certificate-based Authentication*, Microsoft, version page, 2021-11-12 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-R2-and-2012/jj721513(v=ws.11)
- [S41] *Manage Windows Firewall With the Command Line*, Microsoft, version page, 2026-10-08 — https://learn.microsoft.com/en-us/windows/security/operating-system-security/network-security/windows-firewall/configure-with-command-line
- [S42] *Set-NetFirewallSetting (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/set-netfirewallsetting
- [S43] *New-NetIPsecMainModeRule (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecmainmoderule
- [S44] *New-NetIPsecQuickModeCryptoProposal (NetSecurity)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/new-netipsecquickmodecryptoproposal
- [S45] *certreq*, Microsoft, version page, 2026-01-02 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certreq_1
