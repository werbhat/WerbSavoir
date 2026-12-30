---
id: SAV-13-086
titre: "Wireshark OT - profil, colonnes et couleurs"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Wireshark User's Guide - Configuration files"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChAppFilesConfigurationSection.html
  - titre: "Wireshark User's Guide - Configuration Profiles"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChCustConfigProfilesSection.html
  - titre: "Wireshark User's Guide - Packet colorization"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChCustColorizationSection.html
  - titre: "Wireshark User's Guide - Building Display Filter Expressions"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "editcap(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/editcap.html
  - titre: "mergecap(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/mergecap.html
  - titre: "ICS-pcap - A collection of ICS/SCADA PCAPs"
    organisme: GitHub, automayt
    version: "2020-01-03"
    date: 2026-12-29
    url: https://github.com/automayt/ICS-pcap
  - titre: "Capture files from 4SICS Geek Lounge"
    organisme: Netresec
    version: "page consultée"
    date: 2026-12-29
    url: https://www.netresec.com/?page=PCAP4SICS
  - titre: "Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)"
    organisme: NIST
    version: "Rev. 3, 2023-09"
    date: 2026-12-29
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wireshark OT : profil, colonnes et couleurs

## L'essentiel en 3 lignes
- Un **profil dédié** affiche d'emblée ce qui compte en milieu industriel : la **fonction** demandée, le **délai** et l'**écriture** en couleur.
- Un filtre mal écrit ne donne pas toujours une erreur : il peut répondre **zéro trame**, et faire croire que tout va bien.
- Cette fiche prépare l'outil. Les fiches suivantes traitent chaque protocole, sur des **captures publiques réelles**.

> La préparation d'une capture (autorisation, TAP ou port miroir, ligne de base) est traitée dans [[Analyser_le_trafic_OT_avec_Wireshark]]. L'outil lui-même est présenté dans [[Guide_Wireshark]] et [[Guide_TShark]]. Ce qui suit les complète sans les répéter.

## Fonctionnement
### Pourquoi un profil séparé
Un profil regroupe préférences, colonnes, couleurs, filtres et boutons [S2]. On passe de l'un à l'autre par **Edit → Configuration Profiles** ou `Shift+Ctrl+A`, ou en cliquant sur *Profile* dans la barre d'état [S2]. En ligne de commande : `tshark -C OT` [S5].

| Fichier du profil | Contenu | Format |
|---|---|---|
| `preferences` | Colonnes, résolution des noms, options des décodeurs | `variable: valeur` |
| `colorfilters` | Règles de coloration, **jusqu'à la version 4.x** | `@nom@filtre@[fond][texte]` : voir ci-dessous |
| `coloring_rules.jsonc` | Règles de coloration, **depuis la version 5.0** | JSON |
| `dfilter_buttons` | Boutons de filtre de la barre d'outils | `"TRUE","libellé","filtre","commentaire"` |
| `dfilters` | Filtres d'affichage enregistrés | `"nom" filtre` |
| `hosts`, `subnets`, `vlans`, `ethers` | Noms donnés aux adresses, réseaux, VLAN | Une ligne par entrée |

**Changement de la version 5.0 :** si le profil ne contient que l'ancien fichier `colorfilters`, Wireshark le lit, puis le convertit en `coloring_rules.jsonc` au prochain enregistrement des règles. Si `coloring_rules.jsonc` existe, **lui seul** est lu [S1]. Un ancien `colorfilters` modifié à la main après la conversion n'a donc plus d'effet.

**Ordre des règles :** la **première** règle qui correspond l'emporte [S3]. Placer les plus graves en haut.

### Les colonnes utiles en OT
| Colonne | Code ou champ | Ce qu'elle montre |
|---|---|---|
| Temps | `%t` | Le moment |
| **Delta** | `%Gt` | Écart avec la trame **affichée** précédente : la cadence |
| Source, destination | `%us`, `%ud` | Adresses **sans** résolution de nom |
| Port de destination | `%uD` | Vers le port du service : c'est une **demande** |
| VLAN | `vlan.id` | Zone ou étiquette inattendue |
| **Fonction** | `modbus.func_code or s7comm.param.func or cip.service or dnp3.al.func` | Le nom de l'ordre, quel que soit le protocole |
| Info | `%i` | Le résumé de Wireshark |

Les codes viennent de `tshark -G column-formats`. Une colonne personnalisée accepte **plusieurs champs** reliés par `or` : une seule colonne suffit pour quatre protocoles.

`%Gt` (*delta displayed*) et `%Tt` (*delta*) diffèrent : le premier tient compte du filtre d'affichage. Avec un filtre sur les demandes d'un seul client, il donne directement la **période d'interrogation**.

### Reconnaître les protocoles
| Port ou type | Protocole | Filtre d'affichage | Remarque |
|---|---|---|---|
| TCP 502 | Modbus TCP | `mbtcp`, `modbus` | [[Wireshark_Modbus]] |
| TCP 102 | S7comm | `s7comm` | [[Wireshark_S7comm]] ; port **partagé** avec MMS |
| TCP 102 | IEC 61850 MMS | `mms` | [[Wireshark_IEC_61850]] |
| TCP et UDP 44818 | EtherNet/IP | `enip`, `cip` | [[Wireshark_EtherNet_IP_et_CIP]] |
| UDP 2222 | EtherNet/IP, données cycliques | `cipio` | Souvent en multidiffusion |
| TCP et UDP 20000 | DNP3 | `dnp3` | [[Wireshark_DNP3]] |
| TCP 2404 | IEC 60870-5-104 | `iec60870_104`, `iec60870_asdu` | [[Wireshark_IEC_104]] |
| TCP 4840 | OPC UA | `opcua` | [[Wireshark_OPC_UA]] ; illisible si chiffré |
| TCP 135, puis port variable | OPC Classic (DCOM) | `dcerpc` | Voir [[DCOM_fonctionnement]] |
| TCP et UDP 9600 | FINS (Omron) | `omron` | [[Wireshark_FINS]] |
| TCP et UDP 5094 | HART-IP | `hart_ip` | [[Wireshark_HART_IP]] ; en UDP, la suite peut changer de port |
| UDP 47808 | BACnet/IP | `bvlc`, `bacnet`, `bacapp` | [[Wireshark_BACnet]] |
| TCP 1883, 8883 | MQTT, MQTT sur TLS | `mqtt` | [[Wireshark_MQTT]] ; illisible en TLS |
| Ethernet `0x8892` | PROFINET | `pn_rt`, `pn_dcp`, `eth.type == 0x8892` | [[Wireshark_PROFINET]] ; pas d'adresse IP |
| Ethernet `0x88a4` | EtherCAT | `ecat` | [[Wireshark_EtherCAT]] ; pas d'adresse IP |
| Ethernet `0x88b8`, `0x88ba` | GOOSE, valeurs échantillonnées | `goose`, `sv` | [[Wireshark_IEC_61850]] ; pas d'adresse IP |
| UDP 319, 320 ou Ethernet `0x88f7` | PTP | `ptp` | Synchronisation d'horloge |
| Ethernet `0x88cc` | LLDP | `lldp` | Dit à quel port du commutateur on est relié |

**Confusion fréquente :** `etherip` existe et ne provoque aucune erreur, mais c'est un **autre protocole** (Ethernet dans IP). Pour EtherNet/IP, le filtre est `enip`.

**Limite des ports :** un port ne prouve pas le protocole. Un service peut écouter ailleurs, et un attaquant peut utiliser le port 502 pour autre chose. Vérifier que le décodage est cohérent.

## Aide-mémoire
### Filtres qui répondent zéro sans prévenir
Tous essayés sur des captures réelles, avec TShark 4.4.19.

| Écrit | Résultat obtenu | Correction |
|---|---|---|
| `modbus.func_code in {5 6 15 16}` | Refusé : `"6" was unexpected in this context` | Virgules : `{5,6,15,16}` |
| `modbus && tcp.port != 502` | **0** trame sur 34 : depuis plusieurs versions, `!=` signifie « **aucun** des deux ports » | C'est bien le sens voulu pour chercher un Modbus sur un autre port |
| `modbus && tcp.port !== 502` | **34** trames sur 34 : « **au moins un** port différent » | Presque jamais ce que l'on veut |
| `cotp && tcp.payload[7] == 72` | **0** trame : `72` est lu en **décimal** | `== 0x72` : 24 trames |
| `modbus.func_code != 8` | 18 trames, **uniquement** du Modbus | Pour garder aussi le reste : `!(modbus.func_code == 8)` |
| `ip.dst == 10.0.0.0/8` | Correct, la notation CIDR est acceptée | – |

Les opérateurs `==`, `!=`, `===` et `!==` se distinguent par « au moins une valeur » ou « toutes les valeurs » quand un champ apparaît plusieurs fois dans la trame, ce qui est toujours le cas de `ip.addr` et `tcp.port` [S4].

**Réflexe :** avant de conclure « rien trouvé », vérifier que le filtre trouve quelque chose sur une trame **connue**.

### Filtres généraux
| Question | Filtre |
|---|---|
| Trafic sortant des réseaux privés | `!(ip.dst in {10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 224.0.0.0/4, 255.255.255.255})` |
| Une adresse se présente deux fois | `arp.duplicate-address-detected` |
| Équipement qui (re)démarre | `arp.isprobe \|\| arp.isannouncement` |
| Nouvelles connexions | `tcp.flags.syn == 1 && tcp.flags.ack == 0` |
| Connexions refusées ou coupées | `tcp.flags.reset == 1` |
| Équipement saturé | `tcp.analysis.zero_window` |
| Trames perdues ou répétées | `tcp.analysis.retransmission \|\| tcp.analysis.lost_segment` |
| Réseau lent | `tcp.analysis.ack_rtt > 0.1` |
| Décodage impossible | `_ws.malformed` |
| Trame étiquetée | `vlan` |
| Attribution d'adresse | `dhcp` |

Le champ `bootp` des anciennes notes fonctionne encore comme synonyme ; écrire `dhcp`.

### Tout voir d'un seul coup : les ordres
```text
modbus.func_code in {5,6,15,16,21,22,23} || s7comm.param.func in {0x05,0x1a,0x1b,0x1c,0x28,0x29} || dnp3.al.func in {2,3,4,5,6,13,14,18} || cip.sc in {0x02,0x04,0x05,0x06,0x07,0x10}
```

### Commandes `tshark`, `editcap`, `mergecap`
| Besoin | Commande |
|---|---|
| Quels protocoles ? | `tshark -n -r f.pcap -q -z io,phs` |
| Qui parle à qui ? | `tshark -n -r f.pcap -q -z conv,ip` |
| Volume par équipement | `tshark -n -r f.pcap -q -z endpoints,ip` |
| Anomalies relevées par Wireshark | `tshark -n -r f.pcap -q -z expert` |
| Débit par tranche de 10 s | `tshark -n -r f.pcap -q -z "io,stat,10,modbus"` |
| Exporter en CSV | `tshark -n -r f.pcap -Y modbus -T fields -E header=y -E separator=, -e frame.time -e ip.src -e modbus.func_code` |
| Extraire vers un nouveau fichier | `tshark -n -r f.pcap -Y "ip.addr == 10.0.0.3" -w extrait.pcapng` |
| Protocole sur un port inhabituel | `tshark -n -r f.pcap -d tcp.port==10502,mbtcp` |
| Découper par paquets de 10 000 trames | `editcap -c 10000 gros.pcap morceau.pcap` |
| Garder un créneau horaire | `editcap -A "2026-12-29 08:00:00" -B "2026-12-29 08:30:00" f.pcap creneau.pcap` |
| Supprimer les doublons d'un port miroir | `editcap -d f.pcap propre.pcap` |
| Fusionner deux points de capture | `mergecap -w tout.pcapng a.pcap b.pcap` |
| Durée, nombre de trames, empreinte | `capinfos f.pcap` |

Voir [S5], [S6] et [S7]. **Fusionner deux captures** suppose des horloges synchronisées : sinon, une réponse peut apparaître **avant** sa question.

### Champs répétés
Une même trame peut contenir plusieurs messages. Par défaut, `-T fields` les affiche séparés par des virgules ; `-E occurrence=f` ne garde que le **premier**. Dans la capture 4SICS du 22 octobre, une trame de l'adresse `192.168.1.10` contient à la fois ouverture de session, lecture **et écriture** : la colonne n'afficherait que la première. Le **filtre**, lui, trouve la trame.

### Lire le fichier deux fois
`tshark -2` lit la capture **deux fois** avant d'afficher. C'est nécessaire pour toute information qui dépend de la **suite** : « demande sans réponse », numéro de la trame de réponse. Exemple mesuré : 134 fausses alertes sans l'option, une seule avec. Détail dans [[Wireshark_EtherNet_IP_et_CIP]].

### Graphiques et suivi
| Fonction | Menu | Usage en OT |
|---|---|---|
| Graphique d'entrées-sorties | Statistics → I/O Graphs ° | Une courbe pour les lectures, une pour les écritures : les ordres isolés ressortent |
| Graphique de flux | Statistics → Flow Graph ° | Vérifier l'ordre question, réponse, commande |
| Informations d'expert | Analyze → Expert Information ° | Trames mal formées, pertes, refus |
| Suivre le flux TCP | Clic droit → Follow ° | Peu lisible : ces protocoles sont binaires. Préférer le filtre `tcp.stream` |

*° : menu cité pour mémoire, non rejoué ici ; les essais ont été faits en ligne de commande.*

## Cas d'usage commentés
### 1. Une salve cachée dans quinze heures de trafic
La capture 4SICS du 22 octobre 2015 [S9] dure 54 423 secondes. Rien d'anormal ne saute aux yeux, sauf en comptant les demandes Modbus **par minute** :

| Minute | Demandes Modbus |
|---|---|
| 0 à 560 | 0 |
| 561 à 603 | quelques-unes |
| **604** | 111 |
| **606** | **14 811** |
| 607 | 1 682 |
| 608 à 610 | 9 254 à 12 317 |
| Après 643 | 0 |

Un seul poste, `192.168.2.166`, en est l'auteur. Le trafic industriel étant régulier, un simple **comptage dans le temps** révèle ce qu'une lecture trame par trame masquerait. Suite dans [[Wireshark_Modbus]].

### 2. Mesurer une cadence
Dans la même capture, `10.10.10.20` lit l'automate `10.10.10.10` en S7comm : **53 189** lectures, une toutes les **1,001 s**, avec un écart-type de 61 ms. Toute lecture hors de ce rythme, ou venant d'une autre adresse, mérite une question.
```bash
tshark -n -r 4SICS-GeekLounge-151022.pcap -Y "s7comm.param.func == 0x04 && s7comm.header.rosctr == 1" -T fields -e frame.time_delta_displayed
```

### 3. Le nom d'une capture ne prouve rien
Dans la collection ICS-pcap [S8], `EIP-RebootorRestart.pcap` et `EIP-SoftwareDownload.pcap` ont la **même empreinte** : c'est le même fichier sous deux noms. Même chose pour `EIP-LockPLCAttempt` et `EIP-UnlockPLCAttempt`. Et `EIP-ViewDeviceStatus.pcap` contient du **DNP3**, pas d'EtherNet/IP.

Leçon générale : on **vérifie** le contenu avant de s'appuyer sur une étiquette, y compris pour ses propres archives.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Analyser avec le profil par défaut | Colonnes et couleurs pensées pour l'informatique de bureau | Profil « OT » |
| Laisser la résolution des noms active | Requêtes DNS émises depuis le poste d'analyse, vers le réseau observé | `nameres.network_name: FALSE`, ou `-n` |
| Règle de couleur générale placée en haut | Elle masque les suivantes | La plus précise en premier |
| Ne colorer que la demande **ou** que la réponse sans le savoir | Compte faux | Ajouter le port ou le sens au filtre |
| Croire qu'un fichier de configuration modifié s'applique | Depuis 5.0, `coloring_rules.jsonc` prime | Vérifier quel fichier est présent |
| Se fier à la colonne « Protocole » | `CIP` et `CIP CM`, par exemple, y sont distincts | Filtrer sur `cip` |

## Risques et attaques
- **Une capture est un plan d'attaque** : adresses, modèles, versions, programme, parfois mot de passe. Elle se protège comme la documentation de l'installation.
- **Décodeurs exposés** : Wireshark interprète des données non fiables. Une capture d'origine inconnue s'ouvre sur un poste isolé, à jour, et jamais en administrateur.
- **Faux sentiment de sécurité** : filtre erroné, capture prise au mauvais endroit, trames perdues par le port miroir. L'absence de résultat n'est pas une preuve d'absence.
- **Écoute n'est pas requête** : tout ce qui est décrit ici est **passif**. Le NIST rappelle que l'écoute passive n'ajoute aucun trafic, contrairement aux scans actifs [S10].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Surveillance passive, par port miroir ou TAP | Essentiel | Recommandation | [S10] |
| Résolution des noms désactivée sur le poste d'analyse | Essentiel | Avis | — |
| Captures chiffrées, à accès restreint, supprimées après usage | Essentiel | Avis | — |
| Équipements mobiles dédiés au système industriel (R189) | Renforcé | Recommandation | [S11] |
| Profil d'analyse commun à l'équipe, versionné | Renforcé | Avis | — |
| Sondes de détection aux interconnexions (R139) et moyens de détection d'intrusion (R211) | Renforcé | Recommandation | [S11] |
| Corrélation avec les journaux (R210) | Élevé | Recommandation | [S11] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** Wireshark est un outil d'**analyse**, pas de surveillance continue. Pour cela, voir [[Guide_Zeek]] et [[Guide_Suricata]].

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit des fichiers : aucune trame n'est émise. Travailler dans une machine virtuelle ou un conteneur, puis couper le réseau après le téléchargement.

Objectif : créer un profil « OT » et vérifier qu'il signale bien les ordres.

**Préparation** (Internet nécessaire, captures publiques [S8]) :
```bash
apt-get install -y tshark curl
mkdir -p ~/lab && cd ~/lab
B=https://github.com/automayt/ICS-pcap/raw/master
for f in MODBUS/MODBUS-TestDataPart1 DNP3/DNP3-TestDataPart1 S7/4-S7comm-Download-DB1-with-password-request EIP/EIP-RemoteModeChangeAttempt; do
  curl -sLO "$B/$f/${f##*/}.pcap"
done
```

**`profil_ot.sh`**
```bash
#!/bin/bash
# crée le profil « OT » de Wireshark ; ne touche à aucun autre profil
d="${XDG_CONFIG_HOME:-$HOME/.config}/wireshark/profiles/OT"
[ -e "$d" ] && { echo "le profil existe déjà : $d"; exit 1; }
mkdir -p "$d"

cat > "$d/preferences" <<'FIN'
gui.column.format: 
	"No.", "%m",
	"Temps", "%t",
	"Delta", "%Gt",
	"Source", "%us",
	"Destination", "%ud",
	"Port dst", "%uD",
	"VLAN", "%Cus:vlan.id:0:R",
	"Protocole", "%p",
	"Fonction", "%Cus:modbus.func_code or s7comm.param.func or cip.service or dnp3.al.func:0:R",
	"Info", "%i"
nameres.network_name: FALSE
nameres.transport_name: FALSE
tcp.analyze_sequence_numbers: TRUE
tcp.desegment_tcp_streams: TRUE
FIN

# règles lues dans l'ordre : la première qui correspond l'emporte
cat > "$d/colorfilters" <<'FIN'
@OT arret et programme@s7comm.param.func in {0x1a,0x1b,0x1c,0x28,0x29} || dnp3.al.func in {13,14,18} || (cip.service in {0x05,0x07} && cip.rr == 0) || modbus.diagnostic_code in {1,4}@[65535,65535,65535][42000,0,0]
@OT ecriture@modbus.func_code in {5,6,15,16,21,22,23} || s7comm.param.func == 0x05 || dnp3.al.func in {2,3,4,5,6} || cip.service in {0x02,0x04,0x10}@[0,0,0][65535,45000,20000]
@OT refus@modbus.exception_code || cip.genstat > 0 || dnp3.al.iin.fcni == 1 || dnp3.al.iin.obju == 1 || dnp3.al.iin.pioor == 1@[0,0,0][65535,62000,30000]
@OT reseau malade@tcp.analysis.flags && !tcp.analysis.window_update@[65535,65535,65535][20000,20000,20000]
FIN

cat > "$d/dfilter_buttons" <<'FIN'
"TRUE","Modbus ecrit","modbus.func_code in {5,6,15,16,21,22,23} && tcp.dstport == 502","ordres Modbus"
"TRUE","S7 programme","s7comm.param.func in {0x1a,0x1b,0x1c,0x28,0x29}","chargement et arret"
"TRUE","CIP ecrit","cip.service in {0x02,0x04,0x10}","modification d'attribut"
"TRUE","DNP3 ordres","dnp3.al.func in {2,3,4,5,6,13,14,18}","commande, redemarrage"
"TRUE","Refus","modbus.exception_code || cip.genstat > 0","reponses en erreur"
FIN
echo "profil créé : $d"; ls "$d"
```

**Vérification**
```bash
bash profil_ot.sh
for f in MODBUS-TestDataPart1 DNP3-TestDataPart1 4-S7comm-Download-DB1-with-password-request EIP-RemoteModeChangeAttempt; do
  echo "== $f"
  tshark --color -C OT -n -r $f.pcap -T fields -e frame.coloring_rule.name | grep -ao 'OT [a-z ]*' | sort | uniq -c
done
tshark -C OT -n -r MODBUS-TestDataPart1.pcap -Y "modbus.func_code in {5,6} && tcp.dstport==502"
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== MODBUS-TestDataPart1
      8 OT arret et programme
      6 OT ecriture
      4 OT refus
== DNP3-TestDataPart1
      8 OT arret et programme
      6 OT ecriture
      3 OT refus
== 4-S7comm-Download-DB1-with-password-request
      8 OT arret et programme
== EIP-RemoteModeChangeAttempt
      1 OT arret et programme
   60 753.313641 0.000000     10.0.0.9 → 10.0.0.3     502  Modbus/TCP Write Single Coil    Query: Trans:     1; Unit:  10, Func:   5: Write Single Coil
   63 763.126680 9.813039     10.0.0.9 → 10.0.0.3     502  Modbus/TCP Write Single Coil    Query: Trans:     1; Unit:  10, Func:   5: Write Single Coil
   66 801.052545 37.925865     10.0.0.9 → 10.0.0.3     502  Modbus/TCP Write Single Register    Query: Trans:     1; Unit:  10, Func:   6: Write Single Register
```

Avec l'interface graphique, le profil apparaît dans la liste au prochain démarrage. Sous **Windows**, le dossier est `%APPDATA%\Wireshark\profiles\OT` °.

**Pour Wireshark 5.0 et suivants**, forme équivalente d'une règle dans `coloring_rules.jsonc`, d'après la documentation [S1] °. L'ancien fichier `colorfilters` reste lu tant que celui-ci n'existe pas.
```json
{ "OT ecriture": {
    "filter": "modbus.func_code in {5,6,15,16,21,22,23}",
    "foreground": "#000000",
    "background": "#ffaf4e",
    "enabled": "true"
} }
```

**Questions**
1. Pourquoi la règle « arrêt et programme » est-elle placée avant la règle « écriture » ?
2. Deux trames d'écriture Modbus sont distantes de 9,8 s puis 37,9 s. Quelle colonne le montre, et qu'en déduire ?
3. Le filtre `tcp.payload[7] == 72` ne renvoie rien. Est-ce la preuve qu'il n'y a pas de S7comm-plus ?

*Réponses :* 1. La première règle qui correspond l'emporte : l'événement le plus grave doit primer. 2. La colonne Delta (`%Gt`). Le rythme est irrégulier : c'est plutôt une action humaine qu'une boucle automatique. 3. Non : `72` est lu en décimal ; il faut écrire `0x72`.

## Fiches liées
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Wireshark_Modbus]]
- [[Wireshark_S7comm]]
- [[Wireshark_EtherNet_IP_et_CIP]]
- [[Wireshark_DNP3]]
- [[Guide_Wireshark]]
- [[Guide_TShark]]
- [[Preservation_des_preuves]]
- [[Comparatif_des_protocoles_OT]]
- [[Wireshark_PROFINET]]
- [[Wireshark_IEC_104]]
- [[Wireshark_IEC_61850]]
- [[Wireshark_BACnet]]
- [[Wireshark_OPC_UA]]
- [[Ports_des_systemes_industriels]]

## Sources
- [S1] *Wireshark User's Guide - Configuration files*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/wsug_html_chunked/ChAppFilesConfigurationSection.html
- [S2] *Wireshark User's Guide - Configuration Profiles*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/wsug_html_chunked/ChCustConfigProfilesSection.html
- [S3] *Wireshark User's Guide - Packet colorization*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/wsug_html_chunked/ChCustColorizationSection.html
- [S4] *Wireshark User's Guide - Building Display Filter Expressions*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html
- [S5] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S6] *editcap(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/editcap.html
- [S7] *mergecap(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/mergecap.html
- [S8] *ICS-pcap - A collection of ICS/SCADA PCAPs*, GitHub, automayt, version 2020-01-03, 2026-12-29 — https://github.com/automayt/ICS-pcap
- [S9] *Capture files from 4SICS Geek Lounge*, Netresec, version page consultée, 2026-12-29 — https://www.netresec.com/?page=PCAP4SICS
- [S10] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S11] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
