---
id: SAV-11-009
titre: SNMP - fonctionnement
domaine: 11_Protocoles_IT
sous_domaine: Infrastructure/SNMP
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 3411 - An Architecture for Describing SNMP Management Frameworks"
    organisme: IETF
    version: "STD 62"
    date: 2002-12
    url: https://www.rfc-editor.org/rfc/rfc3411.txt
  - titre: "RFC 3416 - Version 2 of the Protocol Operations for SNMP"
    organisme: IETF
    version: "STD 62"
    date: 2002-12
    url: https://www.rfc-editor.org/rfc/rfc3416.txt
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "Reducing the Risk of SNMP Abuse (TA17-156A)"
    organisme: CISA
    version: "page consultée"
    date: 2017-06-05
    url: https://www.cisa.gov/news-events/alerts/2017/06/05/reducing-risk-snmp-abuse
  - titre: "snmpd.conf - manuel"
    organisme: Net-SNMP
    version: "page consultée"
    date: 2026-12-26
    url: https://net-snmp.sourceforge.io/docs/man/snmpd.conf.html
  - titre: "Display Filter Reference - Simple Network Management Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/s/snmp.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SNMP : fonctionnement

## L'essentiel en 3 lignes
- SNMP permet à la supervision de **lire l'état** d'un équipement : interfaces, débit, température, disques.
- Tout est rangé dans un arbre de numéros, les **OID**, décrits par des fichiers **MIB**.
- Les versions 1 et 2c n'ont qu'un mot de passe en clair, la *communauté* : préférer la **version 3**.

## Fonctionnement
### Qui parle à qui
```text
Supervision ──GET, UDP 161──►  Équipement (agent)     « quel est ton débit ? »
Supervision ◄──TRAP, UDP 162── Équipement             « mon alimentation est tombée ! »
```
| | Interrogation | Notification |
|---|---|---|
| Qui commence | La supervision | L'équipement |
| Port [S3] | 161 | 162 |
| Force | Voit aussi le **silence** | Immédiat |
| Faiblesse | Délai entre deux relevés | *Trap* peut se perdre ; *Inform* est confirmé |

Utiliser les deux.

### Les opérations
| Opération [S2] | Rôle |
|---|---|
| `GetRequest` | Une valeur |
| `GetNextRequest` | La suivante : permet de **parcourir** |
| `GetBulkRequest` | Beaucoup à la fois |
| **`SetRequest`** | **Modifier** : à interdire presque toujours |
| `Trap`, `InformRequest` | Prévenir |

### L'arbre des OID
```text
1.3.6.1 (Internet)
 ├─ .2.1   MIB standard
 │    ├─ .1        système : nom, lieu, contact, durée
 │    ├─ .2        interfaces
 │    ├─ .25       machine : disques, processus, mémoire
 │    └─ .31.1.1   interfaces, compteurs 64 bits
 └─ .4.1   fabricants (.4.1.<numéro IANA>)
```
| Besoin | OID | Nom |
|---|---|---|
| Nom | `.1.3.6.1.2.1.1.5.0` | `sysName` |
| Durée de fonctionnement | `.1.3.6.1.2.1.1.3.0` | `sysUpTime` |
| État d'une interface | `.1.3.6.1.2.1.2.2.1.8` | `ifOperStatus` : 1 actif, 2 arrêté |
| Nom d'interface | `.1.3.6.1.2.1.31.1.1.1.1` | `ifName` |
| Octets reçus / émis | `.1.3.6.1.2.1.31.1.1.1.6` / `.10` | `ifHCInOctets` / `ifHCOutOctets` |
| Erreurs en entrée | `.1.3.6.1.2.1.2.2.1.14` | `ifInErrors` |

Le dernier chiffre est l'**indice** : `.0` pour une valeur unique, sinon le numéro de l'interface. Cet indice peut changer au redémarrage.

### Compteur et valeur instantanée
| Type | Exemple | Lecture |
|---|---|---|
| **Compteur** | Octets reçus | Il monte toujours : calculer la **différence** entre deux relevés |
| **Jauge** | Température | Telle quelle |

Débit en bit/s = (relevé 2 − relevé 1) × 8 ÷ secondes. Prendre les compteurs **64 bits** : un compteur 32 bits revient à zéro en moins de 40 secondes à 1 Gbit/s.

### Les versions
| Version | Sécurité |
|---|---|
| 1 | Communauté en clair |
| 2c | Communauté en clair, compteurs 64 bits, `GetBulk` |
| **3** | Utilisateur, authentification, chiffrement : [[SNMP_securite]] |

### Commandes
| Besoin | Commande |
|---|---|
| Une valeur | `snmpget -v2c -c <communauté> <ip> <oid>` |
| Une branche | `snmpwalk …` |
| Rapide | `snmpbulkwalk …` |
| Valeur seule, pour un script | `snmpget -Oqv …` |
| OID en chiffres | `-On` |
| Traduire un nom | `snmptranslate -On IF-MIB::ifName` |

### Filtres Wireshark
| Besoin | Filtre [S6] |
|---|---|
| Communauté visible | `snmp.community` |
| Version 3 | `snmp.version == 3` |
| Écriture | `snmp.data == 3` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| `Timeout` | Communauté fausse **ou** pare-feu **ou** adresse non autorisée : l'agent se tait dans les trois cas |
| `No Such Object` | OID absent, ou hors de la **vue** permise |
| Débit négatif | Compteur revenu à zéro, redémarrage |
| Interfaces mélangées | Indices changés : suivre `ifName` |

## Risques et attaques
| Risque | Exemple |
|---|---|
| Communauté `public` ou `private` | Premier essai de tout scanner |
| Lecture seule « sans danger » | Donne plan d'adressage, modèles, versions, voisins |
| Écriture activée | Configuration changée, copie de configuration |
| Exposition à Internet | Fuite, et **amplification** vers des tiers |

Le CERT américain a publié une alerte dédiée à l'abus de SNMP [S4]. Les parades sont dans [[SNMP_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S7] |
| SNMPv3 seul, `authPriv` (détail dans la fiche sécurité) | Essentiel | Recommandation | [S4] |
| Communautés par défaut supprimées (mesure 12) | Essentiel | Recommandation | [S7] |
| Écriture (`Set`) désactivée | Essentiel | Avis | — |
| Liste d'adresses autorisées sur chaque équipement | Essentiel | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y snmp snmpd tshark tcpdump iputils-ping
mkdir -p ~/lab && cd ~/lab
```

```bash
cat > v2.conf <<'EOF'
agentaddress udp:127.0.0.1:161
rocommunity lecture-lab 127.0.0.1
sysName  sw-bureau-01
sysLocation  Baie A, etage 2
sysContact  exploitation@exemple.test
EOF
snmpd -C -c v2.conf 2>/dev/null; sleep 1
tcpdump -i lo -w s.pcap -U udp port 161 2>/dev/null & sleep 1
g() { snmpget -v2c -c lecture-lab -On 127.0.0.1 "$@"; }
echo "== 1. Identité"; g .1.3.6.1.2.1.1.5.0 .1.3.6.1.2.1.1.6.0 .1.3.6.1.2.1.1.3.0
echo "== 2. Interfaces : nom et octets reçus"
snmpwalk -v2c -c lecture-lab -On 127.0.0.1 .1.3.6.1.2.1.31.1.1.1.1; snmpwalk -v2c -c lecture-lab -On 127.0.0.1 .1.3.6.1.2.1.31.1.1.1.6
echo "== 3. Débit : deux relevés"
a=$(g -Oqv .1.3.6.1.2.1.31.1.1.1.6.1); ping -c 200 -i 0.005 -s 1000 -q 127.0.0.1 >/dev/null; b=$(g -Oqv .1.3.6.1.2.1.31.1.1.1.6.1); echo "$(( (b-a) )) octets de plus"
echo "== 4. Mauvaise communauté"; snmpget -v2c -c public -t1 -r0 127.0.0.1 .1.3.6.1.2.1.1.5.0 2>&1
echo "== 5. Sur le réseau"; sleep 1; tshark -n -r s.pcap -T fields -e snmp.version -e snmp.community -e _ws.col.info 2>/dev/null | head -4
```

Résultat obtenu :
```text
== 1. Identité
.1.3.6.1.2.1.1.5.0 = STRING: "sw-bureau-01"
.1.3.6.1.2.1.1.6.0 = STRING: "Baie A, etage 2"
.1.3.6.1.2.1.1.3.0 = Timeticks: (202) 0:00:02.02
== 2. Interfaces : nom et octets reçus
.1.3.6.1.2.1.31.1.1.1.1.1 = STRING: "lo"
.1.3.6.1.2.1.31.1.1.1.6.1 = Counter64: 0
== 3. Débit : deux relevés
399895 octets de plus
== 4. Mauvaise communauté
Timeout: No Response from 127.0.0.1.
== 5. Sur le réseau
1	lecture-lab	get-request 1.3.6.1.2.1.1.5.0 1.3.6.1.2.1.1.6.0 1.3.6.1.2.1.1.3.0
1	lecture-lab	get-response 1.3.6.1.2.1.1.5.0 1.3.6.1.2.1.1.6.0 1.3.6.1.2.1.1.3.0
1	lecture-lab	get-next-request 1.3.6.1.2.1.31.1.1.1.1
1	lecture-lab	get-response 1.3.6.1.2.1.31.1.1.1.1.1
```

**Questions**
1. L'agent répond-il « mauvais mot de passe » ?
2. Que gagne celui qui écoute la première trame ?
3. Une liste de communautés testées en série : comment la voir dans une capture ?

*Réponses :* 1. Non : il se tait, ce qui complique aussi votre diagnostic. 2. La communauté, valable pour tous les équipements qui la partagent. 3. Beaucoup de `snmp.community` différentes depuis une même adresse.

## Fiches liées
- [[SNMP_securite]]
- [[Guide_Zabbix]]
- [[Comparatif_des_protocoles_IT]]
- [[Syslog]]

## Sources
- [S1] *RFC 3411 - An Architecture for Describing SNMP Management Frameworks*, IETF, version STD 62, 2002-12 — https://www.rfc-editor.org/rfc/rfc3411.txt
- [S2] *RFC 3416 - Version 2 of the Protocol Operations for SNMP*, IETF, version STD 62, 2002-12 — https://www.rfc-editor.org/rfc/rfc3416.txt
- [S3] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S4] *Reducing the Risk of SNMP Abuse (TA17-156A)*, CISA, version page consultée, 2017-06-05 — https://www.cisa.gov/news-events/alerts/2017/06/05/reducing-risk-snmp-abuse
- [S5] *snmpd.conf - manuel*, Net-SNMP, version page consultée, 2026-12-26 — https://net-snmp.sourceforge.io/docs/man/snmpd.conf.html
- [S6] *Display Filter Reference: Simple Network Management Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/s/snmp.html
- [S7] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
