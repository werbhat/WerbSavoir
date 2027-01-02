---
id: SAV-11-001
titre: Comparatif des protocoles IT
domaine: 11_Protocoles_IT
sous_domaine: Vue_d_ensemble
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Comparatif des protocoles IT

## L'essentiel en 3 lignes
- Un **protocole** est la langue parlée entre deux machines ; le **port** est la porte où elle s'écoute.
- Presque chaque protocole ancien a un successeur chiffré : **Telnet → SSH, HTTP → HTTPS, LDAP → LDAPS**.
- La question utile n'est pas « ce port est-il dangereux ? », mais : **qui en a besoin, et depuis où ?**

## Fonctionnement
### Le grand tableau

**Légende** : ✅ chiffré · ⚠️ en partie ou selon le réglage · ❌ en clair

| Usage | Protocole | Port [S2] | En clair ? | À employer | Fiche |
|---|---|---|---|---|---|
| Nom → adresse | DNS | 53 | ❌ Oui | DNS interne maîtrisé, DNSSEC, DoT 853 | [[DNS_fonctionnement]] |
| Adresse automatique | DHCP | UDP 67, 68 | ❌ Oui | *DHCP snooping* | [[DHCP]] |
| Heure | NTP | UDP 123 | ❌ Oui | Source interne, NTS | [[NTP_synchronisation_horaire]] |
| Supervision | SNMP | UDP 161, 162 | ⚠️ v1 et v2c : **oui** | **v3 authPriv** | [[SNMP_fonctionnement]] |
| Journaux | syslog | UDP 514 | ❌ Oui | **TLS, 6514** | [[Syslog]] |
| Annuaire | LDAP | 389 | ❌ Oui | StartTLS ou **LDAPS 636** | [[LDAP_fonctionnement]] |
| Connexion Windows | Kerberos | 88 | ✅ Non | Kerberos, pas NTLM | [[Kerberos_et_NTLM]] |
| Accès réseau | RADIUS | UDP 1812, 1813 | ⚠️ En partie | **RadSec, 2083** | [[RADIUS]] |
| Admin. réseau | TACACS+ | 49 | ⚠️ Masqué, faible | **Sur TLS 1.3** | [[TACACS]] |
| Ligne de commande | Telnet | 23 | ❌ **Oui** | À supprimer | – |
| Ligne de commande | SSH | 22 | ✅ Non | SSH par clé | [[SSH_fonctionnement]] |
| Bureau Windows | RDP | 3389 | ✅ Non | NLA, jamais sur Internet | [[RDP_fonctionnement]] |
| Admin. Windows | WinRM | 5985, 5986 | ✅ Chiffré avec Kerberos | Domaine, ou HTTPS 5986 | [[WinRM]] |
| Partage Windows | SMB | 445 | ⚠️ SMB 3 : chiffrable | SMB 3 signé, **SMB 1 supprimé** | [[SMB_fonctionnement]] |
| Partage Unix | NFS | 2049 | ❌ Oui | NFSv4 avec Kerberos | [[NFS]] |
| Transfert | FTP | 21 | ❌ **Oui** | **SFTP (22)** ou FTPS | [[FTP_FTPS_et_SFTP]] |
| Web | HTTP | 80 | ❌ **Oui** | **HTTPS 443** | [[HTTP_fonctionnement]] |
| Envoi de courriel | SMTP | 25, 587, 465 | ⚠️ Selon réglage | 465 ou 587 avec TLS | [[SMTP_fonctionnement]] |
| Lecture de courriel | IMAP, POP3 | 143, 110 | ❌ Oui | **993, 995** | [[IMAP_et_POP3]] |
| Téléphonie | SIP, RTP | 5060 | ❌ Oui | **SIPS 5061, SRTP** | [[SIP_et_RTP]] |
| Routage interne | OSPF | Protocole IP 89 | ❌ Oui | Authentification | [[OSPF]] |
| Routage Internet | BGP | 179 | ❌ Oui | Filtres, RPKI | [[BGP]] |
| Voisinage | ARP, ICMP | – | ❌ Oui | Protection du commutateur | [[ARP_et_ICMP]] |

### Où se place chaque protocole
```text
Application   HTTP  SMTP  DNS  SSH  SMB  LDAP  SNMP …
Sécurité      TLS (devant HTTP, SMTP, LDAP…)
Transport     TCP : fiable, avec connexion     UDP : rapide, sans connexion
Réseau        IP, ICMP, OSPF
Liaison       Ethernet, ARP
```
Voir [[Modele_OSI_et_TCP_IP]].

### TCP ou UDP ?
| | TCP | UDP |
|---|---|---|
| Connexion | Oui, trois messages | Non |
| Livraison | Garantie, ordonnée | Non garantie |
| Emploi | Web, fichiers, courriel | DNS, voix, journaux simples |
| Adresse source falsifiable | Difficilement | **Facilement** : d'où les attaques par amplification |

### Deux façons d'ajouter TLS
| Façon | Principe | Exemple |
|---|---|---|
| **TLS dès le début** | Port dédié | HTTPS 443, IMAPS 993 |
| **STARTTLS** | On commence en clair, puis on demande TLS | SMTP 587, LDAP 389 |

Le second peut être **empêché par un attaquant** si le client accepte de continuer sans chiffrement. Régler le client pour **exiger** TLS.

### Quels ports, entre quelles zones ?
| De → vers | Autoriser | Jamais |
|---|---|---|
| Internet → votre réseau | 443 vers la DMZ, VPN, 25 vers le relais de courriel | 3389, 445, 22, 389, 161, bases de données |
| Postes → serveurs | Ce que l'application demande | Administration |
| Postes → postes | **Rien** en général | 445, 3389, 5985 |
| Administration → tout | 22, 3389, 5986 depuis le bastion | Depuis un poste bureautique |
| Serveurs → Internet | Liste précise, par le serveur mandataire | « Tout » |

### Lire un port inconnu
1. **Qui écoute ?** `ss -lntup` (Linux), `Get-NetTCPConnection -State Listen` (Windows).
2. **Sur quelle adresse ?** `127.0.0.1` est local ; `0.0.0.0` ou `[::]` est ouvert au réseau.
3. **Pourquoi ?** Un propriétaire, un usage écrit.
4. Sans réponse : fermer, attendre, documenter.

## Risques et attaques
| Risque | Protocoles | Parade |
|---|---|---|
| Mot de passe lu sur le réseau | Telnet, FTP, HTTP, POP3, LDAP | Version chiffrée |
| Fausse réponse | DNS, ARP, DHCP | DNSSEC, protections du commutateur |
| Propagation d'un rançongiciel | SMB, RDP, WinRM | Bloquer entre postes |
| Amplification | DNS, NTP, SNMP, LDAP sur UDP | Ne pas répondre à Internet |
| Retour forcé à l'ancienne version | SMB 1, TLS 1.0, NTLM | Désactiver l'ancien |

**Changer de port n'est pas une protection** : un scanner reconnaît SSH sur 2222 en quelques secondes. Cela réduit seulement le bruit dans les journaux.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protocoles réseau sécurisés dès qu'ils existent, y compris en interne (mesure 21) | Essentiel | Recommandation | [S1] |
| Découper le réseau en zones et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S1] |
| Services visibles d'Internet séparés du reste (mesure 23) | Essentiel | Recommandation | [S1] |
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S1] |
| Inventaire des ports ouverts, revu à chaque changement | Essentiel | Avis | — |
| Alerte sur tout nouveau port ouvert | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y iproute2 openssh-server vsftpd snmpd mosquitto dnsmasq
mkdir -p ~/lab && cd ~/lab
```

**`audit_ecoutes.py`**
```python
# Classe les ports ouverts d'une machine selon leur sécurité. Entrée : « ss -H -lntup »
import re, sys
A = {21: ("FTP", "remplacer", "SFTP ou FTPS"), 23: ("Telnet", "remplacer", "SSH"), 25: ("SMTP", "protéger", "STARTTLS, filtrage"), 53: ("DNS", "limiter", "clients internes seulement"),
     69: ("TFTP", "remplacer", "SCP, SFTP"), 80: ("HTTP", "protéger", "redirection vers 443"), 110: ("POP3", "remplacer", "995"), 143: ("IMAP", "remplacer", "993"), 161: ("SNMP", "vérifier", "version 3, authPriv"),
     389: ("LDAP", "protéger", "STARTTLS ou 636"), 514: ("syslog", "protéger", "TLS, 6514"), 1883: ("MQTT", "protéger", "8883"), 1812: ("RADIUS", "limiter", "réseau d'administration"),
     22: ("SSH", "ok", ""), 443: ("HTTPS", "ok", ""), 636: ("LDAPS", "ok", ""), 993: ("IMAPS", "ok", ""), 6514: ("syslog TLS", "ok", "")}
vus = set()
for l in sys.stdin:
    c = l.split(); proto, ici = c[0], c[4]; ip, port = ici.rsplit(":", 1); p = re.search(r'\(\("([^"]+)', l)
    n, avis, quoi = A.get(int(port), ("?", "IDENTIFIER", "à justifier")); local = ip.startswith("127.") or ip == "[::1]"
    vus.add((int(port), proto, p[1] if p else "-", n, "local" if local else "RÉSEAU", "ok" if local and avis != "IDENTIFIER" else avis, "" if local else quoi))
for v in sorted(vus): print("{:>5}/{} {:<12} {:<9} {:<7} {:<11} {}".format(*v))
```

```bash
# Quelques services volontairement mal réglés
mkdir -p /run/sshd /var/run/vsftpd/empty; ssh-keygen -A >/dev/null; /usr/sbin/sshd
printf 'listen=YES\nanonymous_enable=NO\n' > v.conf; vsftpd v.conf &
snmpd -C -c /dev/null udp:0.0.0.0:161 2>/dev/null
python3 -m http.server 8088 >/dev/null 2>&1 &
printf 'listener 1883 0.0.0.0\nallow_anonymous true\n' > m.conf; mosquitto -c m.conf -d
dnsmasq --listen-address=127.0.0.1 --bind-interfaces --no-resolv; sleep 1.5
# L'audit
ss -H -lntup | python3 audit_ecoutes.py
```

Résultat obtenu :
```text
   21/tcp vsftpd       FTP       RÉSEAU  remplacer   SFTP ou FTPS
   22/tcp sshd         SSH       RÉSEAU  ok          
   53/tcp dnsmasq      DNS       local   ok          
   53/udp dnsmasq      DNS       local   ok          
  161/udp snmpd        SNMP      RÉSEAU  vérifier    version 3, authPriv
  199/tcp snmpd        ?         RÉSEAU  IDENTIFIER  à justifier
 1883/tcp mosquitto    MQTT      RÉSEAU  protéger    8883
 8088/tcp python3      ?         RÉSEAU  IDENTIFIER  à justifier
```

**Questions**
1. Pourquoi DNS est-il « ok » ici ?
2. Le port 199 n'a pas été demandé. D'où vient-il ?
3. Quel est le premier service à couper ?

*Réponses :* 1. Il n'écoute que sur l'adresse locale. 2. De `snmpd`, qui l'ouvre pour un ancien mécanisme : un audit révèle ce que l'on ignorait. 3. FTP : mot de passe en clair, et SFTP existe déjà par SSH.

## Fiches liées
- [[Modele_OSI_et_TCP_IP]]
- [[Pare_feu_principes_et_regles]]
- [[Segmentation_et_zones]]
- [[Guide_Nmap]]
- [[Comparatif_des_protocoles_OT]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
