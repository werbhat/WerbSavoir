---
id: SAV-11-011
titre: Syslog
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/Syslog
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 5424 - The Syslog Protocol"
    organisme: IETF
    version: "RFC 5424"
    date: 2009-03
    url: https://www.rfc-editor.org/rfc/rfc5424.txt
  - titre: "RFC 5425 - TLS Transport Mapping for Syslog"
    organisme: IETF
    version: "RFC 5425"
    date: 2009-03
    url: https://www.rfc-editor.org/rfc/rfc5425.txt
  - titre: "RFC 9662 - Updates to the Cipher Suites in Secure Syslog"
    organisme: IETF
    version: "RFC 9662"
    date: 2024-10
    url: https://www.rfc-editor.org/rfc/rfc9662.txt
  - titre: "RFC 3164 - The BSD Syslog Protocol"
    organisme: IETF
    version: "RFC 3164"
    date: 2001-08
    url: https://www.rfc-editor.org/rfc/rfc3164.txt
  - titre: "RFC 6587 - Transmission of Syslog Messages over TCP"
    organisme: IETF
    version: "RFC 6587"
    date: 2012-04
    url: https://www.rfc-editor.org/rfc/rfc6587.txt
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Understanding rsyslog Queues"
    organisme: rsyslog
    version: "page consultée"
    date: 2026-12-26
    url: https://www.rsyslog.com/doc/concepts/queues.html
  - titre: "Recommandations de sécurité pour l'architecture d'un système de journalisation (page de présentation)"
    organisme: ANSSI
    version: "page consultée"
    date: 2026-12-26
    url: https://messervices.cyber.gouv.fr/guides/recommandations-de-securite-pour-larchitecture-dun-systeme-de-journalisation
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Syslog

## L'essentiel en 3 lignes
- Syslog envoie les **journaux** des équipements vers un collecteur central.
- Le mode historique, **UDP 514**, n'authentifie rien et perd des messages : l'exercice y glisse un faux « connexion root réussie ».
- Cible : **TLS sur 6514**, avec **file d'attente sur disque** pour ne rien perdre pendant une panne.

## Fonctionnement
### Anatomie d'un message
```text
<86>1 2026-12-26T15:49:07.757Z serveur1 sshd 4321 - - Accepted publickey for alice
 │  │  │                        │        │    │    │ │ └ texte
 │  │  │                        │        │    │    │ └ données structurées
 │  │  │                        │        │    │    └ identifiant de message
 │  │  └ date avec fuseau        └ machine └ programme et processus
 │  └ version du format
 └ priorité = catégorie × 8 + gravité = 10 × 8 + 6
```
| | RFC 3164 (ancien) [S4] | **RFC 5424** [S1] |
|---|---|---|
| Date | `Dec 26 15:49:07` : **ni année, ni fuseau** | Complète |
| Champs | Peu fiables | Précis |
| Usage | Vieux équipements | À préférer |

### Gravité : du pire au moindre
| N° | Nom | Exemple |
|---|---|---|
| 0 | *emergency* | Système inutilisable |
| 1 | *alert* | Agir tout de suite |
| 2 | *critical* | Panne matérielle |
| 3 | *error* | Échec d'une opération |
| 4 | *warning* | Disque à 85 % |
| 5 | *notice* | Normal, mais notable |
| 6 | *informational* | Connexion réussie |
| 7 | *debug* | Développement |

« Envoyer à partir de 4 » **perd les connexions réussies** (6), donc la preuve d'une intrusion. Choisir par **catégorie** : `auth` et `authpriv` dès 6.

### Catégories utiles
| N° | Nom | Contenu |
|---|---|---|
| 0 | `kern` | Noyau, pare-feu |
| 3 | `daemon` | Services |
| 4 / 10 | `auth` / `authpriv` | **Connexions** |
| 16 à 23 | `local0` à `local7` | À vous de les attribuer, **par écrit** |

### Transports

**Légende** : ✅ oui · ❌ non

| Transport | Port | Perte | Identité | Chiffré |
|---|---|---|---|---|
| UDP | 514 [S6] | **Silencieuse** | ❌ Non | ❌ Non |
| TCP | Au choix [S5] | Rare, possible à la coupure | ❌ Non | ❌ Non |
| **TLS** | **6514** [S2] | Rare | ✅ **Certificats** | ✅ **Oui** |

La RFC 9662 a remplacé l'ancienne suite obligatoire à base de CBC par `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256`, à préférer [S3].

| Taille d'un message [S1] | |
|---|---|
| Minimum que tout récepteur accepte | 480 octets |
| Souhaité | 2048 octets |

Au-delà, un message peut être coupé : à vérifier pour les journaux applicatifs longs.

### Architecture
```text
Équipements ──UDP──► [Relais du site] ──TLS + file sur disque──► [Collecteur] ──► SIEM
Serveurs ─────TLS──────────────────────────────────────────────►      │
                                                                archives protégées
```
Le relais local réduit le trajet non protégé des vieux équipements.

### Configuration rsyslog : les points clés
| Réglage | Rôle |
|---|---|
| `streamDriver.mode="1"` | TLS obligatoire |
| `streamDriver.authMode="x509/name"` | Le nom du certificat est vérifié |
| `permittedPeer` | Machines acceptées |
| `queue.type`, `queue.filename` [S7] | File, débordant sur disque |
| `queue.saveOnShutdown="on"` [S7] | Rien de perdu à l'arrêt |
| `action.resumeRetryCount="-1"` | Réessayer sans fin |

### Quoi collecter d'abord
1. Connexions : réussies, échouées, élévations de droits.
2. Pare-feu, VPN, bastion, annuaire.
3. Changements de configuration.
4. Antivirus, sauvegardes.
5. DNS et serveur mandataire.

### Diagnostic
| Symptôme | Piste |
|---|---|
| Rien n'arrive | Port, pare-feu, `rsyslogd -N1` pour contrôler la syntaxe |
| Heures décalées | Fuseau, format ancien, NTP |
| Tous les messages viennent du relais | Garder le nom d'origine dans le modèle |
| Trous dans les journaux | UDP, file absente, limite de débit |
| Disque plein | Rotation, partition dédiée |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Faux message** | UDP ou TCP sans TLS | Certificats, zone dédiée |
| Effacer ses traces | Journaux locaux seulement | Envoi **immédiat**, archives en écriture seule |
| Noyer l'alerte | Pas de limite | Limite par source, alerte de volume |
| Lire des secrets | Mots de passe écrits par une application | Corriger l'application, filtrer |
| Injecter un saut de ligne | Saisie recopiée dans le journal | Échappement |
| Couper la collecte | Agent arrêté | **Alerte sur le silence** |

**L'absence de journaux est une alerte** : une machine muette depuis une heure mérite un appel.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Journaux activés sur les composants importants (mesure 36) | Essentiel | Recommandation | [S9] |
| Collecte centralisée, hors de portée des administrateurs des machines | Renforcé | Avis | [S8] |
| Transport TLS avec certificats des deux côtés | Renforcé | Norme | [S2] |
| Suite GCM préférée, CBC abandonnée | Renforcé | Norme | [S3] |
| File d'attente sur disque | Renforcé | Avis | [S7] |
| Heure commune, format avec fuseau | Essentiel | Avis | [S1] |
| Alerte sur les sources muettes | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y rsyslog rsyslog-gnutls openssl tshark tcpdump bsdutils
mkdir -p ~/lab && cd ~/lab
```

```bash
mkdir -p spool; L=$PWD
c() { openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=$1" -keyout $1.key -out $1.crt $2 2>/dev/null; }
c ca; for n in collecteur.lab poste1.lab; do openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=$n" -CA ca.crt -CAkey ca.key -addext basicConstraints=critical,CA:FALSE -addext "subjectAltName=DNS:$n" -keyout $n.key -out $n.crt 2>/dev/null; done
cat > serveur.conf <<EOF
global(workDirectory="$L" defaultNetstreamDriver="gtls" defaultNetstreamDriverCAFile="$L/ca.crt" defaultNetstreamDriverCertFile="$L/collecteur.lab.crt" defaultNetstreamDriverKeyFile="$L/collecteur.lab.key")
module(load="imudp")
input(type="imudp" port="514" ruleset="recu")
module(load="imtcp" streamDriver.name="gtls" streamDriver.mode="1" streamDriver.authMode="x509/name" permittedPeer=["poste1.lab"])
input(type="imtcp" port="6514" ruleset="recu")
template(name="ligne" type="string" string="%fromhost-ip% %inputname% %syslogfacility-text%.%syslogseverity-text% %programname%:%msg%\n")
ruleset(name="recu") { action(type="omfile" file="$L/recu.log" template="ligne") }
EOF
cat > client.conf <<EOF
global(workDirectory="$L/spool" defaultNetstreamDriver="gtls" defaultNetstreamDriverCAFile="$L/ca.crt" defaultNetstreamDriverCertFile="$L/poste1.lab.crt" defaultNetstreamDriverKeyFile="$L/poste1.lab.key")
module(load="imuxsock" SysSock.Use="off")
input(type="imuxsock" Socket="$L/log.sock")
action(type="omfwd" target="127.0.0.1" port="6514" protocol="tcp" TCP_Framing="octet-counted" streamDriver="gtls" streamDriverMode="1" streamDriverAuthMode="x509/name" streamDriverPermittedPeers="collecteur.lab"
  action.resumeRetryCount="-1" action.resumeInterval="1" queue.type="LinkedList" queue.filename="attente" queue.saveOnShutdown="on" queue.maxDiskSpace="100m")
EOF
srv() { rsyslogd -n -f serveur.conf -i $L/s.pid 2>>s.err & sleep 1.5; }
tcpdump -i lo -w l.pcap -U port 514 or port 6514 2>/dev/null & sleep 1
srv; rsyslogd -n -f client.conf -i $L/c.pid 2>>c.err & sleep 1.5
echo "== 1. En clair, UDP 514 : n'importe qui"; logger -n 127.0.0.1 -P 514 -d -t sshd -p auth.info "Accepted password for root from 10.0.0.9"; sleep .5
echo "== 2. TLS"; logger -u $L/log.sock -t appli -p local0.err "erreur base de données"; sleep 1.5; cat recu.log
echo "== 3. Collecteur arrêté pendant trois événements"; kill $(cat s.pid); sleep 1; for i in 1 2 3; do logger -u $L/log.sock -t appli -p local0.warning "pendant la panne $i"; done; sleep 1; srv; sleep 4; tail -n +3 recu.log
echo "== 4. Sur le réseau"; kill %1; sleep .5; tshark -n -r l.pcap -Y "syslog or tls.app_data" -T fields -e _ws.col.protocol -e _ws.col.info 2>/dev/null | cut -c1-90 | head -4
```

Résultat obtenu :
```text
== 1. En clair, UDP 514 : n'importe qui
== 2. TLS
127.0.0.1 imudp auth.info sshd:Accepted password for root from 10.0.0.9
127.0.0.1 imtcp local0.err appli: erreur base de données
== 3. Collecteur arrêté pendant trois événements
127.0.0.1 imtcp local0.warning appli: pendant la panne 1
127.0.0.1 imtcp local0.warning appli: pendant la panne 2
127.0.0.1 imtcp local0.warning appli: pendant la panne 3
== 4. Sur le réseau
Syslog	AUTH.INFO: 1 2026-12-26T15:53:05.901430+00:00 3cb659a1eed9 sshd - - [timeQuality tz
TLSv1.3	Application Data, Application Data, Application Data, Application Data, Applicatio
TLSv1.3	Application Data, Application Data, Application Data
TLSv1.3	Application Data
```

**Questions**
1. Le premier message est faux. Qu'est-ce qui le distingue, dans le fichier du collecteur ?
2. Où étaient les trois messages pendant la panne ?
3. Le premier message est lisible dans la capture. Lequel ne l'est pas ?

*Réponses :* 1. Seulement son entrée, `imudp` : rien ne prouve son origine. 2. Dans la file du poste. 3. « erreur base de données », envoyé sous TLS.

## Fiches liées
- [[Journalisation_et_centralisation]]
- [[Journalisation_Linux]]
- [[SNMP_fonctionnement]]
- [[Guide_Wazuh]]

## Sources
- [S1] *RFC 5424 - The Syslog Protocol*, IETF, version RFC 5424, 2009-03 — https://www.rfc-editor.org/rfc/rfc5424.txt
- [S2] *RFC 5425 - TLS Transport Mapping for Syslog*, IETF, version RFC 5425, 2009-03 — https://www.rfc-editor.org/rfc/rfc5425.txt
- [S3] *RFC 9662 - Updates to the Cipher Suites in Secure Syslog*, IETF, version RFC 9662, 2024-10 — https://www.rfc-editor.org/rfc/rfc9662.txt
- [S4] *RFC 3164 - The BSD Syslog Protocol*, IETF, version RFC 3164, 2001-08 — https://www.rfc-editor.org/rfc/rfc3164.txt
- [S5] *RFC 6587 - Transmission of Syslog Messages over TCP*, IETF, version RFC 6587, 2012-04 — https://www.rfc-editor.org/rfc/rfc6587.txt
- [S6] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S7] *Understanding rsyslog Queues*, rsyslog, version page consultée, 2026-12-26 — https://www.rsyslog.com/doc/concepts/queues.html
- [S8] *Recommandations de sécurité pour l'architecture d'un système de journalisation (page de présentation)*, ANSSI, version page consultée, 2026-12-26 — https://messervices.cyber.gouv.fr/guides/recommandations-de-securite-pour-larchitecture-dun-systeme-de-journalisation
- [S9] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
