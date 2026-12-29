---
id: SAV-13-063
titre: "Catalogue des outils - réseau et diagnostic"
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
  - titre: "netsh"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh
  - titre: "ipconfig"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig
  - titre: "netstat"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat
  - titre: "Packet Monitor (Pktmon)"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows-server/networking/technologies/pktmon/pktmon
  - titre: "NetTCPIP module"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/nettcpip/
  - titre: "Test-NetConnection"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection
  - titre: "Resolve-DnsName"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname
  - titre: "NetAdapter module"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/netadapter/
  - titre: "NetSecurity module"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/powershell/module/netsecurity/
  - titre: "ip(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/iproute2/ip.8.en.html
  - titre: "ss(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/iproute2/ss.8.en.html
  - titre: "netstat(8)"
    organisme: Debian
    version: "Debian 13"
    date: 2026-12-29
    url: https://manpages.debian.org/trixie/net-tools/netstat.8.en.html
  - titre: "Deprecated features for Windows client"
    organisme: Microsoft Learn
    version: "page consultée"
    date: 2026-12-29
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "Advanced IP Scanner"
    organisme: Famatech
    version: "page consultée"
    date: 2026-12-29
    url: https://www.advanced-ip-scanner.com/
  - titre: "Angry IP Scanner - dépôt et licence"
    organisme: GitHub, projet Angry IP Scanner
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/angryip/ipscan
  - titre: "arp-scan - dépôt et licence"
    organisme: GitHub, projet arp-scan
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/royhills/arp-scan
  - titre: "System Network Configuration Discovery (T1016)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1016/
  - titre: "System Network Connections Discovery (T1049)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1049/
  - titre: "Network Sniffing (T1040)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1040/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Catalogue des outils : réseau et diagnostic

## L'essentiel en 3 lignes
- `ipconfig`, `ping` et `tracert` restent les bons réflexes sous Windows. PowerShell apporte **`Test-NetConnection`** (tester un port) et **`Get-NetTCPConnection`** (qui écoute).
- Microsoft conseille PowerShell plutôt que `netsh` pour gérer le réseau.
- Sous Linux, `ifconfig`, `route`, `arp` et `netstat` ont cédé la place à **`ip`** et **`ss`**.

Cette fiche **compare** les commandes. La méthode de dépannage pas à pas et l'interprétation des résultats sont dans [[Guide_commandes_reseau]].

## Fonctionnement
### Lire les tableaux
**Utile**, **Dépassée** et **Retirée** décrivent l'état de la commande CMD. Le signe **°** marque une commande **non exécutée** pour cette fiche. Les autres ont été exécutées sur Windows 11 (PowerShell 5.1) ou dans un conteneur Debian 13 sans accès extérieur. Le détail des repères est dans [[Catalogue_Systeme_et_processus]].

Syntaxe complète, page par page : Windows [S1] [S3] [S4] [S6] [S9], Linux [S11] [S12].

### Les trois familles, côte à côte
| Famille | Où | Avenir |
|---|---|---|
| `ipconfig`, `netstat`, `route`, `arp`, `netsh` | Windows, CMD | Présentes. Pour gérer le réseau, Microsoft recommande PowerShell à la place de `netsh` [S2] |
| `Get-Net*`, `Set-Net*`, `Test-NetConnection` | Windows, PowerShell | La voie conseillée |
| `ip`, `ss` (paquet `iproute2`) | Linux | La voie normale |
| `ifconfig`, `route`, `arp`, `netstat` (paquet `net-tools`) | Linux | Plus installées par défaut ; le manuel de `netstat` le dit « en grande partie obsolète » [S13] |

## Aide-mémoire
### Cartes et adresses
| Besoin | CMD | PowerShell | Linux | Linux, avant | État de CMD |
|---|---|---|---|---|---|
| Adresse, en bref | `ipconfig` | `Get-NetIPAddress` | `ip -br addr` | `ifconfig` | Utile |
| Tout : DNS, passerelle, DHCP | `ipconfig /all` | `Get-NetIPConfiguration` | `ip addr`, `resolvectl status` ° | `ifconfig` | Utile |
| État des cartes | `netsh interface show interface` | `Get-NetAdapter` | `ip -br link` | `ifconfig -a` | Dépassée |
| Adresse MAC | `getmac` | `Get-NetAdapter` | `ip -br link` | `ifconfig` | Utile |
| Vitesse négociée | — | `Get-NetAdapter` (colonne `LinkSpeed`) | `ethtool eth0` | `mii-tool` ° | Aucun équivalent |
| Erreurs et volumes | `netstat -e` | `Get-NetAdapterStatistics` | `ip -s link show eth0` | `ifconfig` | Utile |
| Wi-Fi actuel | `netsh wlan show interfaces` | — | `iw dev wlan0 link` ° | `iwconfig` ° | **Utile, la seule** |
| Réseaux Wi-Fi connus | `netsh wlan show profiles` | — | `nmcli connection show` ° | — | **Utile, la seule** |
| Réseau public ou privé ? | — | `Get-NetConnectionProfile` | — | — | Aucun équivalent |

### Changer la configuration
| Besoin | CMD | PowerShell | Linux (jusqu'au redémarrage) |
|---|---|---|---|
| Redemander une adresse | `ipconfig /release`, puis `/renew` ° | — | `dhclient -r`, puis `dhclient` °, ou `networkctl renew eth0` ° |
| Adresse fixe | `netsh interface ip set address …` ° | `New-NetIPAddress` ° | `ip addr add 10.10.0.9/24 dev eth0` |
| Serveurs DNS | `netsh interface ip set dns …` ° | `Set-DnsClientServerAddress` ° | selon la distribution ° |
| Couper, rallumer une carte | `netsh interface set interface "…" disable` ° | `Disable-NetAdapter`, `Enable-NetAdapter` ° | `ip link set eth0 down`, puis `up` |
| Ajouter une route | `route add …` ° | `New-NetRoute` ° | `ip route add 10.99.0.0/24 via 10.10.0.2` |

Sur une machine distante, couper la carte ou se tromper d'adresse **coupe aussi la session**. Prévoir une console, ou un retour automatique programmé.

### Joindre une machine, un port
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Répond-elle ? | `ping 10.10.0.2` | `Test-Connection 10.10.0.2` | `ping -c 4 10.10.0.2` | Utile |
| **Le port est-il ouvert ?** | `telnet` : absent au départ, et obsolète [S14] | `Test-NetConnection 10.10.0.2 -Port 443` | `nc -zv -w 2 10.10.0.2 443` | **Dépassée** |
| Chemin | `tracert -d 10.10.0.2` | `Test-NetConnection -TraceRoute` | `traceroute -n 10.10.0.2` | Utile |
| Chemin et pertes | `pathping -n 10.10.0.2` | — | `mtr -n -r -c 50 10.10.0.2` | Utile |
| Page web | `curl.exe -v https://…` | `Invoke-WebRequest` ° | `curl -v https://…` | Utile |
| Débit | — | — | `iperf3 -c 10.10.0.2` | Outil à installer partout |

`Test-NetConnection` [S7] a mis environ 5 secondes par essai sur le poste d'essai. Pour tester beaucoup de ports, ce n'est pas le bon outil.

### Routes, voisins, noms
| Besoin | CMD | PowerShell | Linux | Linux, avant | État de CMD |
|---|---|---|---|---|---|
| Table de routage | `route print -4` | `Get-NetRoute -AddressFamily IPv4` | `ip route` | `route -n` | Utile |
| Route choisie pour une adresse | — | `Find-NetRoute -RemoteIPAddress 10.10.0.2` | `ip route get 10.10.0.2` | — | Aucun équivalent |
| Voisins (ARP) | `arp -a` | `Get-NetNeighbor` | `ip neigh` | `arp -n` | Utile |
| Vider les voisins | `arp -d *` ° | `Remove-NetNeighbor` ° | `ip neigh flush dev eth0` | — | Utile |
| Traduire un nom | `nslookup nom` | `Resolve-DnsName nom` [S8] | `dig nom`, `getent hosts nom` | `nslookup` | Utile |
| Cache DNS | `ipconfig /displaydns` | `Get-DnsClientCache` | `resolvectl statistics` ° | — | Utile |
| Vider le cache DNS | `ipconfig /flushdns` ° | `Clear-DnsClientCache` ° | `resolvectl flush-caches` ° | — | Utile |
| Noms NetBIOS | `nbtstat -n` | — | `nmblookup` ° | — | Utile |

`nslookup` et `dig` interrogent un **serveur DNS**. `ping` et `getent` suivent le chemin **normal du système**, fichier `hosts` compris. Deux réponses différentes viennent souvent de là. Voir [[Guide_nslookup_et_dig]].

### Connexions et ports ouverts
| Besoin | CMD | PowerShell | Linux | Linux, avant | État de CMD |
|---|---|---|---|---|---|
| Tout, avec le processus | `netstat -ano` | `Get-NetTCPConnection` | `ss -tanp` ° | `netstat -tanp` ° | Utile |
| Ports TCP en écoute | `netstat -ano \| findstr LISTENING` | `Get-NetTCPConnection -State Listen` | `ss -ltnp` | `netstat -ltnp` | Dépassée |
| Ports UDP | `netstat -ano -p UDP` ° | `Get-NetUDPEndpoint` | `ss -lunp` | `netstat -lunp` ° | Dépassée |
| Connexions établies | `netstat -ano \| findstr ESTABLISHED` | `Get-NetTCPConnection -State Established` | `ss -tnp state established` | `netstat -tnp` ° | Dépassée |
| Nom du programme | `netstat -anob` (administrateur) ° | voir plus bas | `ss -ltnp` | `netstat -ltnp` | Dépassée |
| Statistiques | `netstat -s` | — | `ss -s` | `netstat -s` ° | Utile |

`findstr LISTENING` suppose un Windows qui affiche ce mot : l'état peut être traduit. PowerShell n'a pas ce problème.

### Pare-feu et capture
| Besoin | CMD | PowerShell | Linux | État de CMD |
|---|---|---|---|---|
| Pare-feu actif ? | `netsh advfirewall show allprofiles state` | `Get-NetFirewallProfile` | `nft list ruleset` | Dépassée |
| Règles | `netsh advfirewall firewall show rule name=all` | `Get-NetFirewallRule -Enabled True -Direction Inbound` | `nft list ruleset` | Dépassée |
| Ajouter une règle | `netsh advfirewall firewall add rule …` ° | `New-NetFirewallRule` ° [S10] | `nft add rule …` | Dépassée |
| Connexions suivies | — | — | `conntrack -L` | Aucun équivalent |
| Redirections de ports | `netsh interface portproxy show all` | — | `nft list ruleset` | **Utile, la seule** |
| Proxy du système | `netsh winhttp show proxy` | — | `env \| grep -i proxy` | Utile |
| Capturer | `pktmon start --capture` (administrateur) ° [S5] | — | `tcpdump -i eth0 -nn` | Utile |

**À VÉRIFIER** : les commandes marquées ° n'ont pas été exécutées pour cette fiche : elles modifient le réseau, demandent des droits d'administrateur ou un matériel absent.

### Le type de chaque outil
| Outil | Système | Type | Droits | Sert à |
|---|---|---|---|---|
| `ipconfig`, `ping`, `tracert`, `pathping`, `netstat`, `arp`, `route`, `getmac`, `nslookup` | Windows | Commande intégrée | Utilisateur pour lire | Diagnostic |
| `netsh` | Windows | Commande intégrée | Administrateur pour modifier | Wi-Fi, redirections, ancien pare-feu |
| `pktmon` | Windows | Commande intégrée | **Administrateur** | Capture sans rien installer |
| Modules `NetTCPIP`, `NetAdapter`, `NetSecurity`, `DnsClient` | Windows | Commande intégrée | Administrateur pour modifier | La même chose, en objets |
| TCPView | Windows | Logiciel graphique à télécharger | Administrateur pour tout voir | Connexions en direct : [[Guide_Sysinternals]] |
| Advanced IP Scanner | Windows | Logiciel graphique | Utilisateur | Inventaire d'un petit réseau, gratuit [S15] |
| Angry IP Scanner | Windows, Linux | Logiciel graphique à installer | Utilisateur | Idem, GPL-2.0 [S16] |
| `ip`, `ss` | Linux | Commande intégrée (`iproute2`) | root pour modifier et voir tous les programmes | La base |
| `ifconfig`, `netstat`, `route`, `arp` | Linux | Commande à installer (`net-tools`) | Idem | Vieux scripts seulement |
| `traceroute`, `mtr`, `dig`, `nc`, `ethtool`, `tcpdump`, `iperf3` | Linux | Commande à installer | root pour la capture et `ethtool` | Diagnostic : [[Guide_MTR]], [[Guide_netcat]], [[Guide_tcpdump]], [[Guide_iperf3]] |
| `arp-scan` | Linux | Commande à installer | root | Machines du réseau local, GPL-3.0 [S17] |
| `iftop`, `nethogs` | Linux | Commande à installer | root | Débit par connexion, par programme |
| Wireshark | Windows, Linux | Logiciel graphique à installer | Administrateur pour capturer | Analyse : [[Guide_Wireshark]] |

## Cas d'usage commentés
### Quel programme écoute sur quel port ?
```powershell
Get-NetTCPConnection -State Listen | Sort-Object LocalPort |
  Select-Object LocalAddress, LocalPort, @{ n='Programme'; e={ (Get-Process -Id $_.OwningProcess).ProcessName } }
```
`svchost` cache plusieurs services. Pour savoir lequel : `tasklist /svc /fi "pid eq 1234"`.

### Traduire ses habitudes Linux
| Avant | Maintenant |
|---|---|
| `ifconfig` | `ip -br addr` |
| `ifconfig eth0 up` | `ip link set eth0 up` |
| `route -n` | `ip route` |
| `arp -n` | `ip neigh` |
| `netstat -ltnp` | `ss -ltnp` |
| `netstat -s` | `ss -s`, plus court |
| `brctl show` | `bridge link` |

### Traduire ses habitudes CMD
| Avant | Maintenant |
|---|---|
| `telnet serveur 443` | `Test-NetConnection serveur -Port 443` |
| `netstat -ano` puis `tasklist` | `Get-NetTCPConnection` et `Get-Process`, en une ligne |
| `netsh advfirewall …` | `*-NetFirewallRule`, voir [[Guide_Pare_feu_Windows]] |
| `netsh interface ip set …` | `New-NetIPAddress`, `Set-DnsClientServerAddress` |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| `curl -v` se plaint des options dans PowerShell 5.1 | `curl` est un alias | `curl.exe` |
| `ping` échoue, le site marche | ICMP filtré | Tester le **port** |
| `ipconfig /displaydns` rend une erreur | Cache vide ou service arrêté | Refaire une requête, relancer |
| `ss` n'affiche pas le programme | Lancé sans droits | `sudo ss -ltnp` |
| La route ajoutée disparaît | `ip` ne change que la mémoire | L'écrire dans la configuration de la distribution |
| Deux outils donnent deux adresses pour un nom | Fichier `hosts`, cache ou autre serveur DNS | `Resolve-DnsName -Server`, `dig @serveur` |
| Un port « ouvert » en local, fermé à distance | Écoute sur `127.0.0.1`, ou pare-feu | Lire l'adresse locale dans `ss` ou `netstat` |

## Risques et attaques
- **Repérage interne** : `ipconfig /all`, `arp -a`, `route print` et `netstat` lancés à la suite sont un comportement classique d'intrus [S18] [S19].
- **Capture intégrée** : `pktmon` et `tcpdump` montrent les mots de passe des protocoles non chiffrés [S20].
- **Redirection oubliée** : une règle `netsh interface portproxy` survit au redémarrage et fait entrer par un poste. À contrôler : la liste doit être vide, sauf besoin connu.
- **Service d'essai ouvert à tous** : un outil lancé « pour tester » écoute souvent sur `0.0.0.0`.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer et configurer le pare-feu local (mesure 17) | Essentiel | Recommandation | [S21] |
| PowerShell plutôt que `netsh` pour gérer le réseau | Essentiel | Recommandation | [S2] |
| Relever les ports en écoute et les comparer à une liste validée | Renforcé | Avis | — |
| Services internes en écoute sur la seule adresse utile | Essentiel | Avis | — |
| Pare-feu laissé actif pendant un diagnostic | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : la partie Linux crée deux « machines » dans un conteneur jetable sans réseau extérieur, avec les droits root. La partie Windows ne fait que lire.

But : reconnaître les trois réponses possibles d'un port, et savoir qui écoute. Paquets : `iproute2`, `iputils-ping`, `netcat-openbsd`, `ncat`, `nftables`.

**Linux**
```bash
# reseau.sh : deux « machines » dans un seul conteneur, puis trois pannes
ip netns add srv; ip link add v0 type veth peer name v1 netns srv; ip addr add 10.10.0.1/24 dev v0; ip link set v0 up
ip -n srv addr add 10.10.0.2/24 dev v1; ip -n srv link set v1 up; ip -n srv link set lo up; ip netns exec srv ncat -lk 8080 -c 'echo bonjour' & sleep 1
echo "== ma carte";          ip -br addr show v0 | tr -s ' ' | cut -d' ' -f2,3
echo "== route choisie";     ip route get 10.10.0.2 | head -1 | tr -s ' '
echo "== voisin";            ping -c1 -W1 10.10.0.2 >/dev/null; ip neigh show 10.10.0.2 | grep -oE 'REACHABLE|STALE|DELAY|FAILED'
echo "== service, sur le serveur"; ip netns exec srv ss -ltnH | awk '{print $4}' | sort -u
essai() { s=$(date +%s%N); nc -zw2 10.10.0.2 $1 2>/dev/null && r=ouvert || r=échec; echo "$2 : $r en $(( ($(date +%s%N)-s)/1000000000 )) s"; }
echo "== trois réponses";    essai 8080 "service présent"; essai 81 "aucun service"
ip netns exec srv nft -f - <<'N'
table inet f { chain i { type filter hook input priority 0; tcp dport 8080 counter drop; }; }
N
essai 8080 "pare-feu qui jette"
echo "== preuve côté serveur"; ip netns exec srv nft list ruleset | grep -oE 'counter packets [0-9]+' 
```
**Résultat obtenu lors de l'essai** (Debian 13)
```text
== ma carte
UP 10.10.0.1/24
== route choisie
10.10.0.2 dev v0 src 10.10.0.1 uid 0 
== voisin
REACHABLE
== service, sur le serveur
0.0.0.0:8080
[::]:8080
== trois réponses
service présent : ouvert en 0 s
aucun service : échec en 0 s
pare-feu qui jette : échec en 2 s
== preuve côté serveur
counter packets 2
```

**Windows**
```powershell
# qui_ecoute.ps1 : ports ouverts à tout le réseau, avec leur programme (lecture seule)
$tous = Get-NetTCPConnection -State Listen
$exposes = $tous | Where-Object LocalAddress -in '0.0.0.0','::'
"ports en écoute : $(@($tous).Count -gt 0) ; dont ouverts à tout le réseau : $(@($exposes).Count -gt 0)"
$exposes | Sort-Object LocalPort -Unique | Where-Object LocalPort -in 135,445 |
  Select-Object LocalPort, @{ n='Programme'; e={ (Get-Process -Id $_.OwningProcess).ProcessName } } | Format-Table -AutoSize
"filtrage du pare-feu : $((Get-NetFirewallProfile | ForEach-Object { "$($_.Name)=$($_.Enabled)" }) -join ' ')"
'== port ouvert, port fermé'
foreach ($p in 445, 9) { "$p : $((Test-NetConnection 127.0.0.1 -Port $p -WarningAction SilentlyContinue).TcpTestSucceeded)" }
```
**Résultat obtenu lors de l'essai** (Windows 11, PowerShell 5.1)
```text
ports en écoute : True ; dont ouverts à tout le réseau : True

LocalPort Programme
--------- ---------
      135 svchost  
      445 System   


filtrage du pare-feu : Domain=True Private=True Public=True
== port ouvert, port fermé
445 : True
9 : False
```

**Questions**
1. « Aucun service » échoue en 0 seconde, « pare-feu qui jette » en 2 secondes. Pourquoi ?
2. Que prouve le compteur côté serveur ?
3. Le port 445 est ouvert à tout le réseau. Est-ce une faute ?

*Réponses :*
1. Sans service, la machine répond tout de suite « refusé ». Un pare-feu qui jette ne répond pas : on attend la fin du délai.
2. Les paquets arrivent bien. Le réseau n'est pas en cause, c'est le pare-feu du serveur.
3. Pas à elle seule : c'est le partage de fichiers de Windows, et le pare-feu décide qui peut l'atteindre. Il faut lire les deux ensemble.

## Fiches liées
- [[Guide_commandes_reseau]]
- [[Catalogue_Systeme_et_processus]]
- [[Catalogue_Paquets_et_administration_distante]]
- [[Catalogue_Pentest_reconnaissance]]
- [[Catalogue_Outils_de_A_a_Z]]
- [[Guide_nslookup_et_dig]]
- [[Guide_Pare_feu_Windows]]
- [[Guide_nftables_et_iptables]]

## Sources
- [S1] *Windows commands*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/windows-commands
- [S2] *netsh*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh
- [S3] *ipconfig*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/ipconfig
- [S4] *netstat*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netstat
- [S5] *Packet Monitor (Pktmon)*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows-server/networking/technologies/pktmon/pktmon
- [S6] *NetTCPIP module*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/nettcpip/
- [S7] *Test-NetConnection*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection
- [S8] *Resolve-DnsName*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/dnsclient/resolve-dnsname
- [S9] *NetAdapter module*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/netadapter/
- [S10] *NetSecurity module*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/powershell/module/netsecurity/
- [S11] *ip(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/iproute2/ip.8.en.html
- [S12] *ss(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/iproute2/ss.8.en.html
- [S13] *netstat(8)*, Debian, version Debian 13, 2026-12-29 — https://manpages.debian.org/trixie/net-tools/netstat.8.en.html
- [S14] *Deprecated features for Windows client*, Microsoft Learn, version page consultée, 2026-12-29 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S15] *Advanced IP Scanner*, Famatech, version page consultée, 2026-12-29 — https://www.advanced-ip-scanner.com/
- [S16] *Angry IP Scanner - dépôt et licence*, GitHub, projet Angry IP Scanner, version page consultée, 2026-12-29 — https://github.com/angryip/ipscan
- [S17] *arp-scan - dépôt et licence*, GitHub, projet arp-scan, version page consultée, 2026-12-29 — https://github.com/royhills/arp-scan
- [S18] *System Network Configuration Discovery (T1016)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1016/
- [S19] *System Network Connections Discovery (T1049)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1049/
- [S20] *Network Sniffing (T1040)*, MITRE ATT&CK, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1040/
- [S21] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
