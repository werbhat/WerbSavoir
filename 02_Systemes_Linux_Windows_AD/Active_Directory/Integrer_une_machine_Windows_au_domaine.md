---
id: SAV-02-018
titre: Intégrer une machine Windows au domaine - réseau et jonction en PowerShell
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Active_Directory
niveau: Essentiel
public: technicien
statut: À vérifier
version: 1.1
date_verification: 2027-01-02
sources:
  - titre: "Add-Computer (Microsoft.PowerShell.Management)"
    organisme: Microsoft
    version: "Windows PowerShell 5.1"
    date: 2025-09-01
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/add-computer
  - titre: "New-NetIPAddress (NetTCPIP)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/nettcpip/new-netipaddress
  - titre: "Set-DnsClientServerAddress (DnsClient)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/dnsclient/set-dnsclientserveraddress
  - titre: "Set-NetIPInterface (NetTCPIP)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/nettcpip/set-netipinterface
  - titre: "Rename-Computer (Microsoft.PowerShell.Management)"
    organisme: Microsoft
    version: "page"
    date: 2026-06-15
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/rename-computer
  - titre: "Test-ComputerSecureChannel (Microsoft.PowerShell.Management)"
    organisme: Microsoft
    version: "Windows PowerShell 5.1"
    date: 2025-03-26
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/test-computersecurechannel
  - titre: "Reset-ComputerMachinePassword (Microsoft.PowerShell.Management)"
    organisme: Microsoft
    version: "Windows PowerShell 5.1"
    date: 2025-03-24
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/reset-computermachinepassword
  - titre: "Remove-Computer (Microsoft.PowerShell.Management)"
    organisme: Microsoft
    version: "Windows PowerShell 5.1"
    date: 2022-09-19
    url: https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/remove-computer
  - titre: "W32tm"
    organisme: Microsoft
    version: "page"
    date: 2021-11-12
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/ff799054(v=ws.11)
  - titre: "Maximum tolerance for computer clock synchronization"
    organisme: Microsoft
    version: "page"
    date: 2021-11-12
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/jj852172(v=ws.11)
  - titre: "Djoin"
    organisme: Microsoft
    version: "page"
    date: 2021-11-12
    url: https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/ff793312(v=ws.11)
  - titre: "New-ADComputer (ActiveDirectory)"
    organisme: Microsoft
    version: "windowsserver2025-ps"
    date: 2025-05-14
    url: https://learn.microsoft.com/en-us/powershell/module/activedirectory/new-adcomputer
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Intégrer une machine Windows au domaine

## L'essentiel en 3 lignes
- Intégrer une machine au parc suit toujours le même ordre : **adresse IP → DNS → vérifier → joindre le domaine**. Le DNS qui pointe vers le contrôleur de domaine est la clé : sans lui, la jonction échoue.
- On **règle tous les paramètres une fois** (variables en tête) ; les commandes ne changent plus d'une machine à l'autre. Tout se fait en **PowerShell administrateur**, de préférence depuis la **console de l'hyperviseur**.
- `Add-Computer` n'existe qu'en **Windows PowerShell 5.1** (absent de PowerShell 7) [S1] ; la configuration IP utilise les modules `NetTCPIP` et `DnsClient` [S2][S3].

> Côté **serveur sans interface**, la même séquence figure dans [[Guide_Windows_Server_Core]] (avec SConfig). Cette fiche vise le **poste / la machine de parc**.

## Fonctionnement

### Paramètres de l'intervention

On définit tout au début, une seule fois. Pour une autre machine, on change `$IP` et `$NouveauNom` puis on relance — les commandes sont identiques.

```powershell
# === Paramètres (à régler une fois, en PowerShell administrateur) ===
$Carte      = (Get-NetAdapter | Where-Object Status -eq "Up" | Select-Object -First 1).Name  # ou : $Carte = "Ethernet"
$IP         = "10.60.0.20"
$Prefixe    = 24                       # 24 = masque 255.255.255.0
$Passerelle = "10.60.0.1"
$DNS        = "10.60.0.10"             # = contrôleur de domaine
$Domaine    = "exemple.local"
$DC         = "DC01.exemple.local"     # FQDN, exigé par -Server (durcissement KB5020276) [S1]
$OU         = "OU=Postes,OU=Parc,DC=exemple,DC=local"
$Compte     = "EXEMPLE\jonction"       # compte autorisé à joindre/renommer (à moindre privilège)
$NouveauNom = "PC-PARC-20"
```

| Variable | Rôle | Exemple |
|---|---|---|
| `$Carte` | Nom de la carte réseau active | `Ethernet` |
| `$IP` | Adresse IP fixe de la machine | `10.60.0.20` |
| `$Prefixe` | Longueur de préfixe (masque) | `24` (= 255.255.255.0) |
| `$Passerelle` | Passerelle par défaut | `10.60.0.1` |
| `$DNS` | Serveur DNS = contrôleur de domaine | `10.60.0.10` |
| `$Domaine` | Nom du domaine à joindre | `exemple.local` |
| `$DC` | FQDN d'un contrôleur de domaine | `DC01.exemple.local` |
| `$OU` | OU d'accueil du compte machine | `OU=Postes,OU=Parc,DC=exemple,DC=local` |
| `$Compte` | Compte de jonction (moindre privilège) | `EXEMPLE\jonction` |
| `$NouveauNom` | Nom de la machine | `PC-PARC-20` |

### La méthode, en une vue

```mermaid
flowchart LR
    A["1. Adresse IP fixe<br/>New-NetIPAddress"] --> B["2. DNS = contrôleur de domaine<br/>Set-DnsClientServerAddress"]
    B --> C["3. Vérifier<br/>Resolve-DnsName"]
    C -->|"résolution OK"| D["4. Joindre<br/>Add-Computer"]
    C -->|"échec"| E["Corriger IP/DNS/heure/ports"]
    E --> C
    D --> F["Redémarrage + vérifier le canal"]
```

**Pourquoi le DNS d'abord.** Une machine ne trouve un domaine que par le **DNS** : elle interroge les enregistrements `SRV` (`_ldap._tcp.dc._msdcs.<domaine>`) pour localiser un contrôleur de domaine. Si la carte pointe vers une box Internet au lieu du DC, `Add-Computer` répond « domaine introuvable ». D'où l'ordre : on fixe le DNS **avant** de joindre.

**À ouvrir en administrateur.** Ces commandes modifient la machine : lancez **Windows PowerShell 5.1 en tant qu'administrateur**. Depuis une session distante (RDP, PowerShell à distance), le changement d'adresse **vous coupe** : faites-le depuis la **console de l'hyperviseur**.

### 1. Adresse IP fixe

```powershell
New-NetIPAddress -InterfaceAlias $Carte -IPAddress $IP -PrefixLength $Prefixe -DefaultGateway $Passerelle
Set-DnsClientServerAddress -InterfaceAlias $Carte -ServerAddresses $DNS
```

- **Plusieurs cartes ?** Listez-les avec `Get-NetAdapter` et fixez la bonne : `$Carte = "Ethernet"`.
- La **passerelle doit être dans le même sous-réseau** que l'adresse [S2].
- Poser une adresse fixe **désactive automatiquement le DHCP** sur cette carte [S2] ; un DNS statique **remplace** le DNS reçu par DHCP [S3].

### 2. et 3. Vérifier avant de joindre

```powershell
Get-NetIPConfiguration                       # adresse, passerelle, DNS affectés
Test-NetConnection $DNS -Port 53             # TcpTestSucceeded : True  (le DC répond en DNS)
Resolve-DnsName $Domaine                     # doit renvoyer l'adresse du domaine
```

**Ne joignez pas tant que `Resolve-DnsName $Domaine` ne répond pas.** C'est le test qui prouve que la machine voit le contrôleur de domaine.

### 4. Joindre le domaine

```powershell
Add-Computer -DomainName $Domaine -Credential $Compte -Server $DC -OUPath $OU -Restart
```

- `Add-Computer` ajoute la machine au domaine (et **crée le compte machine** si besoin) [S1].
- `-Credential` : un compte **autorisé à joindre des machines**, pas forcément administrateur du domaine (voir *Protections*).
- `-OUPath $OU` place le compte dans la **bonne OU** (sinon il atterrit dans le conteneur `Computers`, hors des GPO de parc) [S1].
- `-Server $DC` vise un DC précis ; le **FQDN est exigé** depuis août 2024 (KB5020276) [S1].
- `-Restart` applique. La machine applique ensuite les GPO ([[GPO_de_securite]]).

**Renommer en même temps** (un seul redémarrage) :

```powershell
Rename-Computer -NewName $NouveauNom
Add-Computer -DomainName $Domaine -Credential $Compte -Server $DC -OUPath $OU -Options JoinWithNewName,AccountCreate -Restart
```

### Vérifier après la jonction

```powershell
Test-ComputerSecureChannel -Verbose            # True = canal avec le domaine opérationnel [S6]
(Get-CimInstance Win32_ComputerSystem).Domain  # doit afficher $Domaine
nltest /sc_query:$Domaine                       # état du canal sécurisé vers un DC (outil NetLogon)
```

`Test-ComputerSecureChannel` ne fonctionne **que sur un membre du domaine** (faux positifs sur un contrôleur de domaine) [S6].

### Renommer une machine déjà dans le domaine

Renommez **depuis la machine elle-même**, pas dans l'annuaire : le **compte d'ordinateur de l'AD est mis à jour automatiquement**.

```powershell
Rename-Computer -NewName $NouveauNom -DomainCredential $Compte -Restart
```

- `-DomainCredential` est **obligatoire** pour une machine jointe [S5].
- Nom valide : lettres, chiffres et tirets, **ni espace ni point**, 63 caractères au plus [S5].

> ⚠️ **Ne renommez pas l'objet dans « Utilisateurs et ordinateurs Active Directory ».** La machine et l'AD n'auraient plus le même nom, et le **canal sécurisé** pourrait casser. Le renommage se fait côté machine ; l'AD suit.

### Réparer le canal sécurisé, ou retirer du domaine

Le classique *« La relation d'approbation entre ce poste et le domaine a échoué »* = canal sécurisé rompu (mot de passe du compte machine désynchronisé). On le **répare sans resortir du domaine** :

```powershell
Test-ComputerSecureChannel -Repair -Credential $Compte   # reconstruit le canal NetLogon [S6]
Reset-ComputerMachinePassword -Server $DC -Credential $Compte   # réinitialise le mot de passe du compte machine [S7]
```

Pour **sortir proprement** du domaine (désaffectation, recyclage d'un poste) :

```powershell
Remove-Computer -UnjoinDomainCredential $Compte -WorkgroupName "WORKGROUP" -Restart
```

`Remove-Computer` **désactive le compte d'ordinateur dans l'AD** et bascule la machine dans un groupe de travail ; des identifiants explicites sont exigés [S8].

### Dépannage en escalier

Quand une jonction ou une authentification échoue, diagnostiquez **dans cet ordre** : chaque étage suppose le précédent résolu.

```mermaid
flowchart TD
    S["Jonction ou auth en échec"] --> D{"Resolve-DnsName du domaine<br/>répond ?"}
    D -->|Non| DF["DNS vers le DC<br/>Set-DnsClientServerAddress"]
    D -->|Oui| H{"Écart horaire < 5 min ?<br/>w32tm /query /status"}
    H -->|Non| HF["w32tm /resync"]
    H -->|Oui| P{"Ports du DC joignables ?<br/>88 389 445 3268"}
    P -->|Non| PF["Pare-feu / routage<br/>vers le DC"]
    P -->|Oui| C{"Canal sécurisé OK ?<br/>Test-ComputerSecureChannel"}
    C -->|Non| CF["-Repair puis<br/>Reset-ComputerMachinePassword"]
    C -->|Oui| OK["Chaîne saine :<br/>rejouer Add-Computer"]
```

Le **DNS** et l'**heure** puis les **ports** sont détaillés juste en dessous ; le **canal sécurisé** est traité plus haut (« Réparer le canal sécurisé, ou retirer du domaine »).

### Quand la jonction échoue - heure et ports

**L'heure (cause n° 1 après le DNS).** Kerberos refuse un écart **supérieur à 5 minutes** (valeur par défaut et recommandée) entre la machine et le DC ; au-delà, erreur **KRB_AP_ERR_SKEW « Clock skew too great »** [S10].

```powershell
w32tm /query /status      # état de la synchronisation horaire [S9]
w32tm /resync             # forcer une resynchronisation immédiate [S9]
```

**Les ports du DC** doivent être joignables :

```powershell
foreach ($p in 88,135,389,445,3268) { Test-NetConnection $DC -Port $p | Select RemotePort,TcpTestSucceeded }
# 88 Kerberos · 389 LDAP · 445 SMB · 3268 catalogue global · 135 RPC
```

### Jonction hors ligne et pré-création du compte

Pour provisionner **avant** que la machine ne voie le DC (masse, image, réseau cloisonné).

**Pré-créer le compte** dans la bonne OU, depuis une machine du domaine dotée des outils RSAT (module `ActiveDirectory`) :

```powershell
New-ADComputer -Name $NouveauNom -SAMAccountName $NouveauNom -Path $OU   # crée l'objet ; ne joint PAS la machine [S12]
```

`New-ADComputer` sert justement à **pré-créer un compte** pour une jonction hors ligne, non sécurisée ou RODC [S12].

**Jonction hors ligne** (`djoin.exe`, invite de commandes élevée) — provisionne puis injecte les données sur la nouvelle machine [S11] :

```bat
:: Sur une machine DÉJÀ dans le domaine : créer le compte et exporter un fichier
djoin /provision /domain exemple.local /machine PC-PARC-20 /machineou "OU=Postes,OU=Parc,DC=exemple,DC=local" /savefile C:\odj.txt

:: Sur la NOUVELLE machine (hors ligne), puis redémarrer
djoin /requestODJ /loadfile C:\odj.txt /windowspath %SystemRoot% /localos
```

(Reprenez les mêmes valeurs que `$Domaine`, `$NouveauNom` et `$OU` ; `djoin` est un outil `cmd.exe`, il n'utilise pas les variables PowerShell.)

*Tailles et adresses sont des exemples ; `.local` est acceptable en labo mais réservé au mDNS par la RFC 6762 — pour un vrai domaine, un sous-domaine qui vous appartient (voir [[Guide_Windows_Server_Core]]).*

## Risques et attaques
- **DNS pointant vers la box** au lieu du DC : jonction impossible. Toujours vérifier `Resolve-DnsName $Domaine` d'abord.
- **Écart d'horloge > 5 min** : `KRB_AP_ERR_SKEW`, authentification Kerberos et jonction en échec [S10].
- **Changer l'IP à distance** (RDP/WinRM) : la session se coupe au milieu. Passer par la console de l'hyperviseur.
- **Supprimer l'objet machine dans l'AD** sans `Remove-Computer` côté poste : compte orphelin, canal sécurisé cassé à la prochaine ouverture. Retirer côté machine, ou réparer avec `Test-ComputerSecureChannel -Repair`.
- **Compte de jonction trop puissant** (administrateur du domaine sur chaque poste) : un poste compromis pendant l'installation expose ce compte. Déléguer à moindre privilège.
- **Compte machine dans le conteneur par défaut `Computers`** : il échappe aux GPO liées aux OU de parc. Pré-positionner avec `-OUPath`.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Fixer le **DNS vers le contrôleur de domaine** avant la jonction | Essentiel | Recommandation | [S3] |
| **FQDN** du DC pour `-Server` (durcissement de jonction KB5020276) | Essentiel | Recommandation | [S1] |
| Synchroniser l'heure (**écart Kerberos ≤ 5 min** avec le DC) | Essentiel | Recommandation | [S10] |
| Compte de jonction **à moindre privilège**, délégué sur l'OU du parc | Renforcé | Avis | — |
| **Pré-positionner** le compte machine dans la bonne OU (`-OUPath` / `New-ADComputer`) | Renforcé | Recommandation | [S1][S12] |
| Configurer l'IP depuis la **console de l'hyperviseur**, jamais via la session distante modifiée | Essentiel | Avis | — |
| **Sortie propre** du domaine (`Remove-Computer`, qui désactive le compte AD) plutôt qu'une suppression manuelle de l'objet | Renforcé | Recommandation | [S8] |
| Revenir **proprement en DHCP** (`Set-NetIPInterface -Dhcp Enabled`) après une intervention ratée | Essentiel | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : machine virtuelle Windows de test, **sans lien avec un domaine réel**. À faire depuis la **console** de la VM.

### Si une adresse est déjà configurée
`New-NetIPAddress` renvoie une erreur si une adresse ou une passerelle existe déjà. Supprimez l'ancienne, puis relancez :

```powershell
Remove-NetIPAddress -InterfaceAlias $Carte -AddressFamily IPv4 -Confirm:$false
Remove-NetRoute -InterfaceAlias $Carte -DestinationPrefix 0.0.0.0/0 -Confirm:$false
```

Faites-le depuis la **console** : en connexion à distance, vous seriez coupé.

### Revenir en automatique (DHCP)
```powershell
Set-NetIPInterface -InterfaceAlias $Carte -Dhcp Enabled                   # [S4]
Set-DnsClientServerAddress -InterfaceAlias $Carte -ResetServerAddresses   # [S3]
```

### Essais guidés
1. Réglez le bloc **Paramètres**, affichez vos cartes (`Get-NetAdapter`) : combien de cartes « Up » ? `$Carte` contient-elle la bonne ?
2. **Sans rien appliquer**, prévisualisez : `New-NetIPAddress -InterfaceAlias $Carte -IPAddress $IP -PrefixLength $Prefixe -DefaultGateway $Passerelle -WhatIf`. Que signifie la ligne « What if » ?
3. Posez IP + DNS, puis `Get-NetIPConfiguration` : le DNS est-il bien `$DNS` ? `Test-NetConnection $DNS -Port 53` répond-il `True` ?
4. `w32tm /query /status` : quel est le décalage horaire ? Forcez `w32tm /resync`.
5. Revenez en DHCP, vérifiez avec `Get-NetIPConfiguration`.
6. (Avec un DC de labo) `Add-Computer -DomainName $Domaine -Credential $Compte -WhatIf`, puis après jonction `Test-ComputerSecureChannel -Verbose` : que renvoie-t-il ?

*Vérifications en lecture seule exécutées le 2027-01-02 sur Windows 11 (PowerShell 5.1.26100) : `Get-NetAdapter`/détection de la carte active, présence de `Add-Computer` (module Microsoft.PowerShell.Management). PowerShell 7 ne fournit pas `Add-Computer` [S1].*

**À VÉRIFIER** : les commandes qui **modifient** la machine ou l'annuaire (`New-NetIPAddress`, `Set-DnsClientServerAddress`, `Set-NetIPInterface`, `Add-Computer`, `Rename-Computer`, `Test-ComputerSecureChannel -Repair`, `Reset-ComputerMachinePassword`, `Remove-Computer`, `New-ADComputer`, `djoin`) n'ont **pas** été exécutées lors de la rédaction (pas de VM/domaine de test dédié) ; seules les lectures ci-dessus l'ont été. Syntaxe tirée de la documentation Microsoft citée ; rejouez la procédure sur une VM jetable avant usage en production.

## Fiches liées
- [[Fondamentaux_Active_Directory]]
- [[Guide_Windows_Server_Core]]
- [[Durcissement_d_un_poste_Windows]]
- [[GPO_de_securite]]
- [[Comptes_locaux_et_LAPS]]
- [[Modele_d_administration_en_niveaux]]
- [[Kerberos_et_NTLM]]
- [[Journaux_d_evenements_Windows]]

## Sources
- [S1] *Add-Computer (Microsoft.PowerShell.Management)*, Microsoft, version Windows PowerShell 5.1, 2025-09-01 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/add-computer
- [S2] *New-NetIPAddress (NetTCPIP)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/nettcpip/new-netipaddress
- [S3] *Set-DnsClientServerAddress (DnsClient)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/dnsclient/set-dnsclientserveraddress
- [S4] *Set-NetIPInterface (NetTCPIP)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/nettcpip/set-netipinterface
- [S5] *Rename-Computer (Microsoft.PowerShell.Management)*, Microsoft, version page, 2026-06-15 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/rename-computer
- [S6] *Test-ComputerSecureChannel (Microsoft.PowerShell.Management)*, Microsoft, version Windows PowerShell 5.1, 2025-03-26 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/test-computersecurechannel
- [S7] *Reset-ComputerMachinePassword (Microsoft.PowerShell.Management)*, Microsoft, version Windows PowerShell 5.1, 2025-03-24 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/reset-computermachinepassword
- [S8] *Remove-Computer (Microsoft.PowerShell.Management)*, Microsoft, version Windows PowerShell 5.1, 2022-09-19 — https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/remove-computer
- [S9] *W32tm*, Microsoft, version page, 2021-11-12 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/ff799054(v=ws.11)
- [S10] *Maximum tolerance for computer clock synchronization*, Microsoft, version page, 2021-11-12 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/jj852172(v=ws.11)
- [S11] *Djoin*, Microsoft, version page, 2021-11-12 — https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/ff793312(v=ws.11)
- [S12] *New-ADComputer (ActiveDirectory)*, Microsoft, version windowsserver2025-ps, 2025-05-14 — https://learn.microsoft.com/en-us/powershell/module/activedirectory/new-adcomputer
