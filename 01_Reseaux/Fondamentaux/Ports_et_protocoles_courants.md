---
id: SAV-01-004
titre: Ports et protocoles courants
domaine: 01_Reseaux
sous_domaine: Fondamentaux
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 2.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 6335 - Port Number Registry Procedures"
    organisme: IETF
    version: "BCP 165"
    date: 2011-08
    url: https://www.rfc-editor.org/rfc/rfc6335.txt
  - titre: "Default dynamic port range for TCP/IP"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/default-dynamic-port-range-tcpip-chang
  - titre: "IP Sysctl"
    organisme: Noyau Linux
    version: "page consultée"
    date: 2026-12-26
    url: https://www.kernel.org/doc/html/latest/networking/ip-sysctl.html
  - titre: "RFC 9293 - Transmission Control Protocol"
    organisme: IETF
    version: "STD 7"
    date: 2022-08
    url: https://www.rfc-editor.org/rfc/rfc9293.txt
  - titre: "RFC 4987 - TCP SYN Flooding Attacks and Common Mitigations"
    organisme: IETF
    version: "Informational"
    date: 2007-08
    url: https://www.rfc-editor.org/rfc/rfc4987.txt
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "registre consulté"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Service overview and network port requirements for Windows"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements
  - titre: "Port Scanning Basics"
    organisme: Projet Nmap
    version: "page consultée"
    date: 2026-12-26
    url: https://nmap.org/book/man-port-scanning-basics.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Ports et protocoles courants

## L'essentiel en 3 lignes
- Un **port** (0 à 65535) désigne le service visé sur une machine.
- **TCP** établit une connexion et garantit l'arrivée ; **UDP** envoie sans connexion ni garantie.
- Chaque port en écoute est une porte : la fermer, la filtrer, ou savoir **pourquoi** elle est ouverte.

## Fonctionnement
### Port source et port destination
Une connexion est identifiée par cinq valeurs : protocole, adresse et port **source**, adresse et port **destination**. Le serveur écoute sur un port connu ; le client utilise un port temporaire.

`192.168.30.2:55024  →  192.168.30.1:8000`

**Pour une règle de pare-feu, on filtre le port de destination**, presque jamais le port source. Un pare-feu à états autorise la réponse tout seul, voir [[Pare_feu_principes_et_regles]].

### Les trois plages
| Plage | Nom [S1] | Remarque |
|---|---|---|
| 0–1023 | Système | Sous Linux, réservée à root ou à `CAP_NET_BIND_SERVICE` |
| 1024–49151 | Utilisateur | Attribués sur demande par l'IANA |
| 49152–65535 | Dynamique | Jamais attribués |

Les ports temporaires réels dépendent du système : **49152–65535** sous Windows [S2], **32768–60999** par défaut sous Linux [S3]. À connaître avant d'écrire une règle.

### Le cycle d'une connexion TCP
```text
Client                     Serveur (LISTEN)
  │ ── SYN ──────────────▶ │  SYN-RECEIVED
  │ ◀──────── SYN-ACK ──── │
  │ ── ACK ──────────────▶ │  ESTABLISHED
  │        données         │
  │ ── FIN ──────────────▶ │  CLOSE-WAIT
  │ ◀─────── ACK, FIN ──── │  LAST-ACK
  │ ── ACK ──────────────▶ │  CLOSED
TIME-WAIT (deux fois la durée de vie maximale d'un segment)
```

| État affiché par `ss` | Normal si… | Suspect si… |
|---|---|---|
| `LISTEN` | Service voulu | Programme inconnu |
| `ESTABLISHED` | Échange en cours | Destination inconnue, à toute heure |
| `TIME-WAIT` | Fin récente [S4] | Rarement : des milliers indiquent beaucoup de connexions courtes |
| `CLOSE-WAIT` | Bref | Il s'accumule : l'application ne ferme pas ses connexions |
| `SYN-RECV` | Bref | Il s'accumule : saturation SYN possible [S5] |

### Tableau des services
Numéros contrôlés dans le registre IANA [S6]. La colonne « exposition » est un avis.

**Légende** : ✅ oui · ⚠️ selon le cas · ❌ non · ⛔ ne jamais exposer

| Port | Service | Chiffré | Exposition à Internet |
|---|---|---|---|
| 20, 21 | FTP | ❌ Non | ⛔ Non : préférer SFTP (port 22) |
| 22 | SSH, SFTP | ✅ Oui | ⚠️ Par bastion ou VPN, voir [[SSH_securise]] |
| 23 | Telnet | ❌ Non | ⛔ Jamais |
| 25 | SMTP entre serveurs | ⚠️ Selon négociation | ⚠️ Serveur de messagerie seulement |
| 465, 587 | Envoi de courriel par un client | ✅ Oui (465), négocié (587) | ✅ Oui, avec authentification |
| 53 (TCP **et** UDP) | DNS | ❌ Non | ⚠️ Serveur faisant autorité seulement |
| 853 | DNS sur TLS | ✅ Oui | ⚠️ Selon besoin |
| 67, 68 (UDP) | DHCP | ❌ Non | ⛔ Jamais |
| 80, 443 | HTTP, HTTPS | ⚠️ Non, oui | ✅ Oui ; 80 seulement pour rediriger |
| 443 (UDP) | HTTP/3 (QUIC) | ✅ Oui | ✅ Oui, si voulu |
| 123 (UDP) | NTP | ❌ Non | ⚠️ En sortie, vers des sources choisies |
| 161, 162 (UDP) | SNMP | ⚠️ Version 3 seulement | ⛔ Jamais |
| 514, 6514 | Syslog, Syslog sur TLS | ⚠️ Non, oui | ⛔ Jamais |
| 1194, 500 et 4500 (UDP) | OpenVPN, IPsec | ✅ Oui | ✅ Oui, sur la passerelle VPN |
| 1812 (UDP) | RADIUS | ⚠️ Partiel | ⛔ Jamais |
| 1433, 3306, 5432 | SQL Server, MySQL, PostgreSQL | ⚠️ Selon configuration | ⛔ **Jamais** |
| 3389 | Bureau à distance | ✅ Oui | ⛔ **Jamais** en direct |
| 5985, 5986 | WinRM (HTTP, HTTPS) | ⚠️ Message, TLS | ⛔ Jamais |

### Active Directory
Ouvrir au plus juste entre postes, serveurs et contrôleurs de domaine [S7] :

| Port | Rôle |
|---|---|
| 53 | DNS |
| 88 | Kerberos |
| 123 (UDP) | Heure |
| 135, puis 49152–65535 | RPC : le port 135 indique le port dynamique à utiliser |
| 389, 636 | LDAP, LDAPS |
| 445 | SMB (dont SYSVOL et stratégies) |
| 464 | Changement de mot de passe Kerberos |
| 3268, 3269 | Catalogue global, sans et avec TLS |

### Environnement industriel
| Port | Protocole | À savoir |
|---|---|---|
| 102 | ISO-TSAP, utilisé par Siemens S7 | Pas d'authentification dans les versions anciennes (avis) |
| 502 | Modbus TCP | **Ni authentification ni chiffrement** |
| 1883, 8883 | MQTT, MQTT sur TLS | Préférer 8883 |
| 4840 | OPC UA | Sécurité intégrée, à **activer** |
| 20000 | DNP3 | Télégestion |

Ces ports ne doivent **jamais** traverser la frontière entre réseau industriel et bureautique sans équipement intermédiaire. Et on n'y lance pas de balayage : certains automates s'arrêtent. Voir [[IEC_62443_industriel]].

### Voir ce qui écoute
| Besoin | Linux | Windows |
|---|---|---|
| Ports en écoute et programme | `ss -tulnp` | `Get-NetTCPConnection -State Listen` |
| Programme d'un numéro | colonne `users:` | `Get-Process -Id <OwningProcess>` |
| Connexions établies | `ss -tnp state established` | `Get-NetTCPConnection -State Established` |
| Tester un port distant | `nc -vz <ip> 443` | `Test-NetConnection <ip> -Port 443` |
| Ports temporaires | `sysctl net.ipv4.ip_local_port_range` | `netsh int ipv4 show dynamicport tcp` [S2] |

**L'adresse d'écoute compte autant que le port :**

| Adresse | Joignable depuis |
|---|---|
| `127.0.0.1`, `[::1]` | La machine seulement |
| `192.168.30.1` | Le réseau de cette carte |
| `0.0.0.0`, `*`, `[::]` | **Toutes les cartes** |

### Ouvert, fermé, filtré
Vu de l'extérieur, Nmap distingue surtout [S8] :

| État | Réponse reçue | Sens |
|---|---|---|
| **open** | SYN-ACK | Un programme écoute |
| **closed** | RST | La machine répond, rien n'écoute |
| **filtered** | Rien, ou refus ICMP | Un pare-feu s'interpose |

**Jeter ou rejeter ?** `drop` ne répond pas : l'appelant attend, l'attaquant est ralenti. `reject` répond tout de suite : dépannage facile. Usage courant (avis) : `drop` côté Internet, `reject` entre zones internes.

### Deux pièges
- **Le numéro n'est pas une preuve** : n'importe quel service peut écouter sur 443. Un filtrage par port seul laisse passer un tunnel sur 443.
- **UDP ne dit pas non** : l'absence de réponse peut signifier « ouvert » comme « filtré ».

### Liste de contrôle d'un serveur
- [ ] `ss -tulnp` relu : chaque ligne a un propriétaire et une raison
- [ ] Services internes liés à `127.0.0.1` ou à la carte d'administration
- [ ] Protocoles en clair remplacés
- [ ] Pare-feu local actif, en plus du pare-feu de zone
- [ ] Balayage périodique depuis une **autre** zone, comparé à la liste attendue

## Risques et attaques
- **Services inutiles en écoute** : de la surface d'attaque sans bénéfice.
- **Protocoles en clair** (Telnet, FTP, HTTP) : identifiants lisibles par qui observe le réseau [S9].
- **Saturation par SYN** : des ouvertures jamais terminées épuisent le serveur [S5]. Linux y répond avec les *SYN cookies*, réglage `net.ipv4.tcp_syncookies` [S3].
- **Amplification UDP** : une petite requête à l'adresse source falsifiée provoque une grosse réponse vers la victime (DNS, NTP, SNMP ouverts à tous).
- **Balayage de ports** : première étape fréquente d'une attaque ; un balayage **interne** est un signal fort à superviser, voir [[Journalisation_et_centralisation]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser les protocoles sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S9] |
| Filtrer les flux entre zones du réseau (mesure 19) | Essentiel | Recommandation | [S9] |
| Cloisonner les services visibles depuis Internet du reste du système (mesure 23) | Essentiel | Recommandation | [S9] |
| Arrêter les services inutiles et contrôler régulièrement les ports en écoute | Essentiel | Avis | — |
| Protéger les serveurs exposés contre la saturation SYN (par exemple SYN cookies) | Renforcé | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `nftables`, `nmap`, `python3`, `curl`. Le balayage vise uniquement la machine virtuelle créée ici.

```bash
ip netns add s; ip netns add c
ip link add eth0 netns s type veth peer name eth0 netns c
ip -n s addr add 192.168.30.1/24 dev eth0; ip -n c addr add 192.168.30.2/24 dev eth0
ip -n s link set eth0 up; ip -n c link set eth0 up; ip -n s link set lo up

# Un service ouvert à tous, un service local, deux ports filtrés
ip netns exec s python3 -m http.server 8000 --bind 0.0.0.0   >/dev/null 2>&1 &
ip netns exec s python3 -m http.server 8001 --bind 127.0.0.1 >/dev/null 2>&1 &
ip netns exec s nft -f - <<'N'
table inet filtre {
  chain entree {
    type filter hook input priority 0; policy accept;
    tcp dport 8002 drop
    tcp dport 8003 reject
  }
}
N
sleep 1
ip netns exec s ss -tlnp
ip netns exec c nmap -Pn -n --reason -p 8000-8003 192.168.30.1
for p in 8000 8001 8002; do ip netns exec c curl -s -o /dev/null -m 2 http://192.168.30.1:$p/; echo "$p : code $?"; done

kill %1 %2; ip netns del s; ip netns del c
```

Résultats obtenus le 2026-12-26 :

| Port | Situation | Nmap | curl |
|---|---|---|---|
| 8000 | Écoute sur `0.0.0.0` | open (syn-ack) | 0 |
| 8001 | Écoute sur `127.0.0.1` | **closed** (reset) | 7 |
| 8002 | `drop` | filtered (no-response) | 28 |
| 8003 | `reject` | filtered (port-unreach) | — |

1. Le port 8001 a bien un service derrière lui. Pourquoi paraît-il fermé ?
2. Refaites l'inventaire `ss -tulnp` sur votre poste et justifiez chaque ligne en `0.0.0.0`.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[Modele_OSI_et_TCP_IP]]
- [[Pare_feu_principes_et_regles]]
- [[SSH_securise]]
- [[DNS_et_sa_securite]]
- [[Segmentation_et_zones]]
- [[Journalisation_et_centralisation]]
- [[Ports_des_systemes_industriels]]

## Sources
- [S1] *RFC 6335 - Port Number Registry Procedures*, IETF, version BCP 165, 2011-08 — https://www.rfc-editor.org/rfc/rfc6335.txt
- [S2] *Default dynamic port range for TCP/IP*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/default-dynamic-port-range-tcpip-chang
- [S3] *IP Sysctl*, Noyau Linux, version page consultée, 2026-12-26 — https://www.kernel.org/doc/html/latest/networking/ip-sysctl.html
- [S4] *RFC 9293 - Transmission Control Protocol*, IETF, version STD 7, 2022-08 — https://www.rfc-editor.org/rfc/rfc9293.txt
- [S5] *RFC 4987 - TCP SYN Flooding Attacks and Common Mitigations*, IETF, version Informational, 2007-08 — https://www.rfc-editor.org/rfc/rfc4987.txt
- [S6] *Service Name and Transport Protocol Port Number Registry*, IANA, version registre consulté, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S7] *Service overview and network port requirements for Windows*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/troubleshoot/windows-server/networking/service-overview-and-network-port-requirements
- [S8] *Port Scanning Basics*, Projet Nmap, version page consultée, 2026-12-26 — https://nmap.org/book/man-port-scanning-basics.html
- [S9] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
