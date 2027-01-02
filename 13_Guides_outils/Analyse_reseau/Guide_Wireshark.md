---
id: SAV-13-001
titre: "Wireshark - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-27
sources:
  - titre: "wireshark-filter - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/man-pages/wireshark-filter.html
  - titre: "Wireshark User's Guide - Building Display Filter Expressions"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html
  - titre: "Wireshark User's Guide - Filtering while capturing"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html
  - titre: "Wireshark User's Guide - Following Protocol Streams"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChAdvFollowStreamSection.html
  - titre: "Wireshark User's Guide - Expert Information"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChAdvExpert.html
  - titre: "Wireshark User's Guide - TCP Analysis"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChAdvTCPAnalysis.html
  - titre: "Wireshark Wiki - TLS"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://wiki.wireshark.org/TLS
  - titre: "Wireshark Wiki - Capture privileges"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://wiki.wireshark.org/CaptureSetup/CapturePrivileges
  - titre: "Wireshark Security Advisories"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/security/
  - titre: "Download Wireshark"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/download.html
  - titre: "Wireshark User's Guide - I/O Graphs"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChStatIOGraphs.html
  - titre: "Wireshark User's Guide - TCP Stream Graphs"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChStatTCPStreamGraphs.html
  - titre: "Wireshark User's Guide - Control Protocol Dissection"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChCustProtocolDissectionSection.html
  - titre: "Wireshark User's Guide - Configuration Profiles"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChCustConfigProfilesSection.html
  - titre: "Wireshark User's Guide - Packet Reassembly"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/wsug_html_chunked/ChAdvReassemblySection.html
  - titre: "sshdump - manuel"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-27
    url: https://www.wireshark.org/docs/man-pages/sshdump.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wireshark : guide et aide-mémoire

## L'essentiel en 3 lignes
- Wireshark **capture et décode** le trafic réseau : c'est l'outil pour voir ce qui passe vraiment sur le câble.
- Deux langages à ne pas confondre : le **filtre de capture** (`tcp port 80`) et le **filtre d'affichage** (`tcp.port == 80`) [S3] [S1].
- Une capture contient des **données sensibles** : autorisation avant, protection pendant, suppression après.

## Fonctionnement
### Quand l'utiliser

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Question | Wireshark y répond-il ? |
|---|---|
| Le serveur répond-il, et en combien de temps ? | ✅ Oui |
| Qui coupe la connexion : client, pare-feu ou serveur ? | ✅ Oui |
| Quel processus envoie ce trafic ? | ❌ Non : voir le poste (`netstat`, EDR) |
| Que dit une page HTTPS ? | ⚠️ Seulement avec les clés de session [S7] |
| Surveiller un réseau en continu ? | ❌ Non : c'est le rôle d'une sonde IDS |

### Installer sans tout lancer en administrateur
La version stable est la **5.0.1**, l'ancienne branche la 4.6.11 [S10] ; les essais de cette fiche ont été faits en 4.4.19.

| Système | Installation | Droit de capture |
|---|---|---|
| Debian, Ubuntu | `apt install wireshark` | `dpkg-reconfigure wireshark-common`, puis `usermod -aG wireshark <compte>` |
| Windows | Installeur officiel, qui apporte **Npcap** [S10] | Option Npcap réservant la capture aux administrateurs |
| Serveur sans écran | `tshark` ou `tcpdump` | Voir [[Guide_TShark]] et [[Guide_tcpdump]] |

**Pourquoi ne pas lancer Wireshark en root ?** Il est coupé en deux : le petit programme `dumpcap` capture avec des droits élevés, le reste, qui décode des données non fiables, tourne en simple utilisateur [S8]. Le lancer en root annule cette protection.

### Où se brancher ?
| Point de capture | Ce qu'on voit |
|---|---|
| Sur le poste ou le serveur concerné | Tout son trafic : **le plus simple, à essayer en premier** |
| Port miroir (SPAN) du commutateur | Les ports choisis ; pertes possibles si le port est saturé |
| TAP | Tout le lien, sans rien perturber |
| Un port quelconque | Son propre trafic et les diffusions, **rien d'autre** |

### Première capture en cinq étapes
1. Double-cliquer sur l'interface dont la courbe bouge.
2. Reproduire le problème, **une seule fois**, en notant l'heure.
3. Arrêter (carré rouge) et enregistrer en `.pcapng`.
4. Filtrer : adresse d'abord, protocole ensuite.
5. Clic droit sur une trame, *Suivre › Flux TCP* : l'échange complet s'affiche [S4].

### Lire l'écran
| Zone | Contenu | Astuce |
|---|---|---|
| Liste | Une ligne par trame | *Affichage › Format de l'heure › Secondes depuis le début* |
| Détails | Couches décodées, de la trame à l'application | Clic droit › *Appliquer comme colonne* ou *comme filtre* |
| Octets | Données brutes | Le champ choisi au-dessus y est surligné |

**Le nom d'un champ** s'affiche en bas à gauche quand on clique dessus : c'est la meilleure façon d'apprendre les filtres.

## Aide-mémoire
### Filtres de capture (syntaxe `libpcap`)
À saisir **avant** de capturer ; ce qui est écarté est perdu.

| Besoin | Filtre de capture |
|---|---|
| Une machine | `host 10.10.0.2` |
| Une machine et un port | `host 10.10.0.2 and tcp port 443` |
| Un réseau | `net 10.10.0.0/24` |
| Tout sauf ma session SSH | `not tcp port 22` |
| DNS et DHCP | `port 53 or port 67 or port 68` |

### Opérateurs des filtres d'affichage
| Écriture | Sens |
|---|---|
| `==` `!=` `>` `<` `>=` `<=` | Comparaisons |
| `and` `or` `not` (ou `&&`, `!`) | Combinaisons |
| `contains "texte"` | Contient, **majuscules comprises** |
| `matches "motif"` | Expression rationnelle, sans tenir compte de la casse |
| `in {80, 443, 8000..8100}` | Liste et plages |
| `eth.src[0:3] == 00:50:56` | Tranche : ici le constructeur de la carte |

**Le piège de `!=`.** Une trame a deux adresses et deux ports. Depuis la version 3.6, `ip.addr != 10.10.0.1` signifie « **aucune** des deux n'est 10.10.0.1 » ; dans une version plus ancienne, « l'une des deux est différente », donc presque tout [S2]. L'écriture sûre partout : `not ip.addr == 10.10.0.1`.

### Filtres d'affichage : adresses et TCP
| Filtre d'affichage | Ce qu'il montre |
|---|---|
| `ip.addr == 10.10.0.2` | Trafic d'une machine, dans les deux sens |
| `ip.src == 10.10.0.1 and ip.dst == 10.10.0.2` | Un seul sens |
| `ip.addr == 10.10.0.0/24` | Un réseau |
| `eth.addr == 02:00:00:00:00:01` | Une carte réseau |
| `tcp.port == 443` | Un port, source ou destination |
| `tcp.dstport in {80, 443}` | Vers le Web |
| `tcp.stream == 3` | Une seule conversation |
| `tcp.flags.syn == 1 and tcp.flags.ack == 0` | Demandes d'ouverture |
| `tcp.flags.reset == 1` | Connexions coupées net |
| `tcp.analysis.retransmission` | Paquets renvoyés : perte ou filtrage |
| `tcp.analysis.zero_window` | Destinataire saturé |
| `tcp.analysis.flags` | Tout ce que Wireshark juge anormal en TCP |
| `tcp.time_delta > 1` | Silence de plus d'une seconde dans une conversation |
| `frame.time_relative >= 10 and frame.time_relative <= 20` | Entre la 10e et la 20e seconde |
| `frame contains "erreur"` | Un texte, n'importe où en clair |

### Filtres d'affichage : applications
| Filtre d'affichage | Ce qu'il montre |
|---|---|
| `dns.qry.name contains "intranet"` | Recherches d'un nom |
| `dns.flags.rcode != 0` | Réponses DNS en erreur |
| `dns.time > 0.2` | Réponses DNS lentes |
| `http.request.method == "POST"` | Envois de formulaires |
| `http.response.code >= 400` | Erreurs Web |
| `http.time > 1` | Pages lentes |
| `tls.handshake.type == 1` | Débuts de connexion TLS |
| `tls.handshake.extensions_server_name contains "intranet"` | Site HTTPS demandé (nom visible en clair) |
| `tls.alert_message` | Alertes TLS, souvent un certificat refusé |
| `tls.record.version <= 0x0302 and tls.handshake.type == 2` | Serveur répondant dans une version ancienne |
| `dhcp.option.dhcp == 6` | Refus DHCP (NAK) |
| `arp.duplicate-address-detected` | Deux machines pour une adresse IP |
| `icmp.type == 3` | Destination injoignable |
| `smb2.nt_status != 0` | Erreurs de partage Windows |
| `kerberos.error_code` | Erreurs Kerberos |
| `ldap.resultCode != 0` | Erreurs d'annuaire |
| `radius.code == 3` | Accès réseau refusé |

### Menus à connaître
| Menu | Usage |
|---|---|
| *Statistiques › Hiérarchie des protocoles* | Vue d'ensemble : **commencer par là** |
| *Statistiques › Conversations* | Qui parle à qui, et combien |
| *Statistiques › Graphique d'E/S* | Débit, pics, trous |
| *Analyser › Informations expertes* | Alertes classées de *Chat* à *Error* [S5] |
| *Fichier › Exporter objets › HTTP* | Fichiers transférés en clair |

| Raccourci | Action |
|---|---|
| `Ctrl+E` | Démarrer, arrêter |
| `Ctrl+F` | Rechercher |
| `Ctrl+M` | Marquer la trame |
| `Ctrl+flèche bas` | Trame suivante |
| `Ctrl+Alt+Maj+T` | Suivre le flux TCP |

## Cas d'usage commentés
### « Le site ne répond pas »
Filtrer sur l'adresse du serveur et lire la réponse au `SYN` :

| On voit | Conclusion |
|---|---|
| `SYN` renvoyé 1 s, 2 s, 3 s plus tard, aucune réponse | Paquet **jeté** : pare-feu ou machine éteinte |
| `SYN` puis `RST, ACK` immédiat | Machine joignable, **rien n'écoute** sur ce port |
| `SYN`, `SYN-ACK`, puis plus rien | Réseau bon : regarder l'application |
| Aucun `SYN` | Le problème est avant : DNS, proxy, route locale |

### « C'est lent » : réseau ou serveur ?
- Délai entre `SYN` et `SYN-ACK` : temps de trajet du **réseau**.
- Délai entre la requête et la réponse (`http.time`) : temps du **serveur**.
- Exemple de l'exercice : trajet inférieur à la milliseconde, `http.time` de 1,5 s. Le réseau est hors de cause.

### Lire du HTTPS que l'on maîtrise
1. Définir `SSLKEYLOGFILE` vers un fichier, puis lancer le navigateur ou `curl` : ils y écrivent les secrets de session [S7].
2. *Préférences › Protocols › TLS › (Pre)-Master-Secret log filename* : choisir ce fichier.
3. Le HTTP apparaît en clair.

La clé privée du serveur **ne suffit pas** quand l'échange de clés est de type Diffie-Hellman [S7], cas général aujourd'hui : voir [[Echange_de_cles_et_confidentialite_persistante]].

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Filtre rouge | Syntaxe de capture dans la barre d'affichage | `tcp.port == 80`, pas `port 80` |
| Aucune interface | Droit de capture absent | Groupe `wireshark`, Npcap |
| Sommes de contrôle fausses en émission | Calcul laissé à la carte réseau | Sans gravité : capture faite avant ce calcul |
| Trames plus grandes que 1 500 octets | Regroupement par la carte | Normal sur la machine elle-même |
| « Previous segment not captured » | Trame perdue, sur le réseau **ou par la capture** | Comparer avec une capture de l'autre côté |

### Filtres d'affichage avancés
| Écriture | Sens [S1] |
|---|---|
| `ip.src#1 == 10.10.0.2` | Première couche IP seulement ; `#2` : l'en-tête **intérieur** (tunnel, erreur ICMP) |
| `all ip.addr == 10.10.0.0/16` | **Les deux** adresses sont internes |
| `any tcp.port > 1024` | Au moins un des deux ports |
| `ip.addr === 10.10.0.2` / `!==` | Toutes les valeurs égales / au moins une différente |
| `tcp.flags & 0x02` | Bit `SYN` présent |
| `eth.dst[0] & 1` | Trames multidiffusées |
| `frame[-4:] == 01:02:03:04` | Les quatre derniers octets |
| `len(dns.qry.name) > 50` | Nom DNS très long : fuite possible |
| `count(ip.addr) > 2` | Plusieurs en-têtes IP : tunnel ou erreur ICMP |
| `lower(http.user_agent) contains "curl"` | Sans tenir compte de la casse |
| `string(ip.ttl) matches "^6"` | Traiter un nombre comme du texte |
| `ip.src == ${ip.src}` | Même valeur que la trame **sélectionnée** |
| `frame.comment` | Trames annotées |

### Filtres d'affichage : cas de panne et de sécurité
| Filtre d'affichage | Ce qu'il montre |
|---|---|
| `tcp.completeness == 1` | `SYN` sans aucune réponse |
| `tcp.completeness == 31 or tcp.completeness == 47 or tcp.completeness == 63` | Conversations entières, avec données [S6] |
| `tcp.analysis.initial_rtt > 0.1` | Trajet réseau de plus de 100 ms |
| `tcp.analysis.ack_rtt > 0.2` | Accusés tardifs |
| `tcp.analysis.window_full` | L'émetteur a rempli la fenêtre du destinataire |
| `tcp.window_size_scalefactor == -2` | Facteur d'échelle **désactivé** : débit plafonné sur longue distance |
| `tcp.options.mss_val < 1460` | Tunnel ou VPN sur le trajet |
| `tcp.analysis.reused_ports` | Port source réutilisé trop vite |
| `icmp.type == 3 and icmp.code == 4` / `icmpv6.type == 2` | Paquet trop gros, IPv4 / IPv6 |
| `tls.alert_message.desc == 48` | Autorité de certification **inconnue** du client |
| `tls.handshake.version == 0x0301` | Client TLS annonçant TLS 1.0 |
| `tls.handshake.extensions.supported_version == 0x0304` | TLS 1.3 proposé ou choisi |
| `tls.handshake.ja3` / `tls.handshake.ja4` | Empreinte du client TLS : repérer un logiciel, même chiffré |
| `http2.headers.status >= 400` | Erreurs en HTTP/2, après déchiffrement |
| `dns.qry.name matches "[0-9a-f]{16,}"` | Noms aléatoires en hexadécimal |
| `ntlmssp.auth.username` | Comptes utilisant encore NTLM |
| `kerberos.msg_type == 30` | Erreurs Kerberos |
| `smb2.cmd == 5 and smb2.filename` | Fichiers ouverts sur un partage |
| `wlan.fc.type_subtype == 0x0c` | Désauthentifications Wi-Fi |
| `dhcp.option.dhcp == 1` | Demandes DHCP ; sans `Offer` ensuite : serveur ou relais en cause |

### Ce que Wireshark appelle « anormal » en TCP
Wireshark **déduit** ces étiquettes des trames vues, depuis l'endroit où la capture est faite [S6].

| Étiquette | Condition principale [S6] | Lecture |
|---|---|---|
| *Previous segment not captured* | Un numéro de séquence saute | Perte sur le réseau, **ou** dans la capture |
| *ACKed unseen segment* | Accusé d'une trame jamais vue | **Capture incomplète** : la trame est bien arrivée |
| *Dup ACK* | Accusé répété, sans données | Le destinataire réclame le segment manquant |
| *Fast Retransmission* | Renvoi peu après au moins deux accusés répétés | Perte isolée, réparée vite |
| *Retransmission* | Renvoi sans ces accusés | Attente complète : **ralentissement visible** |
| *Spurious Retransmission* | Renvoi de données déjà accusées | L'accusé s'est perdu ou arrive trop tard |
| *Out-Of-Order* | Segment en retard, délai très court | Plusieurs chemins ; pas une perte |
| *ZeroWindow* | Fenêtre annoncée à 0 | **Le destinataire** est saturé, pas le réseau |
| *Window Full* | L'émetteur a tout rempli | Fenêtre trop petite pour ce débit |
| *Keep-Alive* | 0 ou 1 octet, séquence reculée d'un | Normal |

**Priorité :** une même trame ne porte qu'une étiquette ; *Fast Retransmission* l'emporte sur *Out-Of-Order* et *Retransmission*. La limite entre renvoi et désordre reste une estimation : en cas de doute, capturer des **deux** côtés.

### La complétude d'une conversation
Le champ `tcp.completeness` additionne : `SYN` 1, `SYN-ACK` 2, `ACK` 4, données 8, `FIN` 16, `RST` 32 [S6].

| Valeur | Lecture |
|---|---|
| 1 | Aucune réponse : filtrage ou machine absente |
| 7 | Connexion ouverte, rien d'échangé |
| 15 | Données, pas encore de fin : capture arrêtée trop tôt, ou blocage |
| 31 | Échange normal |
| 37 | `SYN` puis `RST, ACK` : port fermé |
| 47 | Données, puis coupure par `RST` |

### Débit maximal d'une connexion
Une connexion TCP ne peut pas dépasser **fenêtre ÷ temps aller-retour** :

| Fenêtre | Aller-retour | Débit maximal |
|---|---|---|
| 64 Ko (sans facteur d'échelle) | 1 ms | ≈ 524 Mbit/s |
| 64 Ko | 20 ms | ≈ 26 Mbit/s |
| 64 Ko | 100 ms | ≈ 5,2 Mbit/s |
| 4 Mo | 100 ms | ≈ 336 Mbit/s |

Une copie lente entre deux sites, sans perte, vient souvent de là : lire `tcp.window_size` et `tcp.analysis.initial_rtt` avant d'accuser la liaison.

### Graphiques utiles
| Graphique | Question |
|---|---|
| *Statistiques › Graphique d'E/S* | Quand ? Une courbe par filtre : trafic total, et `tcp.analysis.flags` en rouge |
| … avec `MAX(tcp.time_delta)` ou `AVG(dns.time)` | Quand la réponse se dégrade-t-elle ? [S11] |
| *Graphiques des flux TCP › Séquence (tcptrace)* | Pertes, accusés sélectifs, fenêtre, d'un coup d'œil [S12] |
| *… › Temps aller-retour* | La latence monte-t-elle avec la charge ? |
| *… › Échelle de fenêtre* | Données en vol contre fenêtre offerte |
| *Statistiques › Graphique des flux* | Échange dessiné, à joindre à un rapport |

Un clic sur un point du graphique mène à la trame correspondante [S11].

### Lire le protocole malgré un port inhabituel
*Analyser › Décoder comme…* associe un port à un protocole : HTTP sur 8088, TLS sur 8443. L'association est enregistrée dans le profil [S13]. En ligne de commande : `-d tcp.port==8088,http`.

### Profils : un Wireshark par métier
`Maj+Ctrl+A` ouvre les profils [S14]. Un profil garde colonnes, couleurs, filtres enregistrés et préférences.

| Profil | Colonnes conseillées | Boutons de filtre |
|---|---|---|
| Panne TCP | `tcp.stream`, `tcp.time_delta`, `tcp.len`, `tcp.window_size` | `tcp.analysis.flags`, `tcp.flags.reset == 1` |
| Web et TLS | `tls.handshake.extensions_server_name`, `http.host`, `http.time` | `tls.alert_message`, `http.response.code >= 400` |
| DNS et DHCP | `dns.qry.name`, `dns.time`, `dhcp.option.dhcp` | `dns.flags.rcode != 0` |
| Industriel | `modbus.func_code`, `s7comm.param.func` | Écritures : voir [[Analyser_le_trafic_OT_avec_Wireshark]] |

**Cinq réglages à vérifier**
1. Heure en **UTC** pour croiser avec d'autres journaux.
2. Résolution des noms **désactivée** pendant une enquête : elle émet des requêtes.
3. *Numéros de séquence relatifs* : à couper pour comparer deux captures.
4. *Réassemblage TCP* : l'activer pour lire un message découpé ; le résultat s'affiche dans la **dernière** trame du groupe [S15].
5. Vérification des sommes de contrôle TCP : à laisser inactive, sinon les trames locales restent sans réassemblage.

### Capturer à distance
L'interface **SSH remote capture** (`sshdump`) lance la capture sur une machine distante et l'affiche en direct [S16]. L'équivalent manuel :
```bash
ssh admin@serveur "sudo tcpdump -i eth0 -U -w - 'not port 22'" | wireshark -k -i -
```
Rien n'est écrit sur le serveur ; il faut un compte autorisé à lancer `tcpdump`, et **un filtre qui exclut la session SSH**.

### Méthode complète d'une analyse
| Étape | Action | Question |
|---|---|---|
| 1 | *Propriétés du fichier de capture* | Durée, pertes, point de capture ? |
| 2 | *Hiérarchie des protocoles* | Un protocole inattendu ? |
| 3 | *Conversations*, tri par durée puis par volume | Laquelle est la bonne ? |
| 4 | Filtre `tcp.stream == n` | Isoler |
| 5 | Ouverture : `SYN`, `SYN-ACK`, options | Délai réseau, MSS, échelle |
| 6 | `tcp.time_delta` décroissant | Où est le silence, et **qui** devait parler ? |
| 7 | Fin : `FIN` ou `RST`, envoyé par qui ? | Fermeture normale ? |
| 8 | Conclusion en une phrase, avec numéros de trames | Preuve jointe |

La question 6 désigne le responsable : celui qui se tait alors que c'est son tour.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Capturer sans droit | Atteinte au secret des correspondances, faute professionnelle | Accord écrit, périmètre et durée : [[Cadre_legal_et_autorisations]] |
| Fichier de capture mal rangé | Mots de passe, cookies, données personnelles exposés | Dossier restreint, chiffrement, suppression datée |
| Capture envoyée à un support externe | Fuite d'adresses et de contenus | Réduire à une conversation, tronquer les trames |
| Fichier de clés TLS oublié | Tout le HTTPS capturé devient lisible | Le supprimer et retirer la variable |
| Capture piégée | Les décodeurs ont eu des failles, publiées régulièrement [S9] | Mettre à jour ; ouvrir les fichiers inconnus dans une VM |

Côté défense, une capture montre aussi les **protocoles en clair** à supprimer : `telnet or ftp or http.authbasic`.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Droits de capture donnés à `dumpcap`, jamais Wireshark en root | Essentiel | Recommandation | [S8] |
| Mise à jour à chaque avis de sécurité | Essentiel | Avis | [S9] |
| Accord écrit fixant périmètre, durée et conservation | Essentiel | Avis | — |
| Captures stockées dans un dossier restreint, supprimées à date fixe | Essentiel | Avis | — |
| Filtre de capture limité au besoin | Renforcé | Avis | [S3] |
| Fichiers reçus de l'extérieur ouverts dans une machine isolée | Renforcé | Avis | [S9] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** les filtres d'affichage ont tous été validés par `tshark` 4.4.19 ; les menus et raccourcis de l'interface graphique n'ont pas été rejoués.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des services **simulés**. Ne rien lancer vers un réseau réel sans accord écrit.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y tshark tcpdump dnsmasq openssl curl bind9-dnsutils nftables iproute2 python3
mkdir -p ~/lab && cd ~/lab
```

Le script crée un « client » et un « serveur » sur la même machine, puis provoque : une page lente, une erreur 404, un port fermé, un port filtré et une connexion HTTPS.

**`serveur.py`**
```python
import http.server, time
class S(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/lent": time.sleep(1.5)
        code = {"/": 200, "/lent": 200}.get(self.path, 404)
        corps = b"bonjour\n" * 400 if code == 200 else b"absent\n"
        self.send_response(code); self.send_header("Content-Length", str(len(corps))); self.end_headers(); self.wfile.write(corps)
    def do_POST(self): self.rfile.read(int(self.headers["Content-Length"])); self.send_response(302); self.send_header("Location", "/"); self.end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("", 80), S).serve_forever()
```
**`trafic.sh`**
```bash
# deux machines simulées : cli0 (10.10.0.1) et srv0 (10.10.0.2)
ip netns add srv; ip link add cli0 type veth peer name srv0 netns srv
ip addr add 10.10.0.1/24 dev cli0; ip link set cli0 up
ip -n srv addr add 10.10.0.2/24 dev srv0; ip -n srv link set srv0 up; ip -n srv link set lo up
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=intranet.test" -addext "subjectAltName=DNS:intranet.test" -keyout k.pem -out c.pem 2>/dev/null
ip netns exec srv python3 serveur.py &
ip netns exec srv openssl s_server -accept 443 -key k.pem -cert c.pem -www -quiet >/dev/null 2>&1 &
ip netns exec srv dnsmasq -k --no-resolv --no-hosts --user=root --local=/test/ --address=/intranet.test/10.10.0.2 &
ip netns exec srv nft 'table ip f { chain i { type filter hook input priority 0; tcp dport 8443 drop; }; }'
sleep 2; tcpdump -i cli0 -U -w lab.pcap 2>/dev/null & sleep 1
R="--resolve intranet.test:80:10.10.0.2 --resolve intranet.test:443:10.10.0.2 -s -o /dev/null"
dig +noall @10.10.0.2 intranet.test A; dig +noall @10.10.0.2 absent.test A
curl $R http://intranet.test/; curl $R http://intranet.test/lent; curl $R http://intranet.test/perdu
curl $R -d "compte=alice&secret=demo" http://intranet.test/connexion
SSLKEYLOGFILE=cles.txt curl $R --cacert c.pem https://intranet.test/
curl $R http://10.10.0.2:8080/                      # port fermé : RST
curl $R --max-time 4 https://10.10.0.2:8443/        # port filtré : silence
sleep 1; pkill tcpdump; sleep 1; pkill python3; pkill openssl; pkill dnsmasq; echo "capture prête : $(tcpdump -r lab.pcap 2>/dev/null | wc -l) trames"
```
```bash
bash trafic.sh
```
Copier `lab.pcap` et `cles.txt` sur le poste où Wireshark est installé, ou travailler avec `tshark`, qui utilise les mêmes filtres :
```bash
tshark -n -r lab.pcap -Y "http.time > 1" -T fields -e frame.number -e http.time 2>/dev/null
tshark -n -r lab.pcap -Y "tcp.flags.reset == 1 or tcp.analysis.retransmission" 2>/dev/null | cut -c1-90
tshark -n -r lab.pcap -o tls.keylog_file:cles.txt -Y "http.request and tcp.port == 443" 2>/dev/null
```
**Résultat obtenu lors de l'essai** (numéros et ports source varient)
```text
capture prête : 82 trames
30	1.500858000
   76   2.499565    10.10.0.2 → 10.10.0.1    TCP 54 8080 → 41064 [RST, ACK] Seq=1 Ack=
   79   3.515858    10.10.0.1 → 10.10.0.2    TCP 74 [TCP Retransmission] 52582 → 8443 
   81   4.539754    10.10.0.1 → 10.10.0.2    TCP 74 [TCP Retransmission] 52582 → 8443 
   82   5.561458    10.10.0.1 → 10.10.0.2    TCP 74 [TCP Retransmission] 52582 → 8443 
   65   2.494392    10.10.0.1 → 10.10.0.2    HTTP 165 GET / HTTP/1.1
```
**Questions**
1. Quel port est fermé, lequel est filtré ? Comment le voit-on ?
2. La lenteur vient-elle du réseau ?
3. Retrouver le mot envoyé dans le formulaire. Que faut-il en conclure ?

*Réponses :* 1. 8080 est fermé (`RST` immédiat), 8443 filtré (`SYN` répété sans réponse). 2. Non : `http.time` vaut 1,5 s alors que le `SYN-ACK` arrive en moins d'une milliseconde. 3. `secret=demo` se lit dans la trame `POST` : un formulaire doit passer par TLS.

### Exercice 2 : six pannes à reconnaître
Une capture fabriquée contient six conversations, chacune avec un défaut différent, et une adresse IP en double. Rien n'est émis. Essayer d'abord **sans** lire les commentaires du script.
```bash
apt-get install -y python3-scapy tshark
```
**`pannes.py`**
```python
# fabrique pannes.pcap : une panne par conversation, rien n'est émis
from scapy.all import *
C, S = "10.10.0.1", "10.10.0.2"; p = []
MC, MS = "02:00:00:00:00:01", "02:00:00:00:00:02"
class Conv:
    def __init__(s, port, t): s.port, s.t, s.c, s.s = port, t, 1, 1; s.cli(0, "S", a=0); s.srv(.01, "SA", q=0); s.cli(.001, "A")
    def _p(s, x, dt): s.t += dt; x.time = s.t; p.append(x)
    def cli(s, dt, f="A", d=b"", q=None, a=None, w=64240):
        s._p(Ether(src=MC, dst=MS)/IP(src=C, dst=S, flags="DF")/TCP(sport=s.port, dport=80, flags=f, seq=s.c if q is None else q, ack=s.s if a is None else a, window=w, options=[("MSS", 1460)] if "S" in f else [])/d, dt)
        if q is None and d: s.c += len(d)
        if f == "S": s.c, p[-1][TCP].seq = 1, 0
    def srv(s, dt, f="A", d=b"", q=None, a=None, ttl=60):
        s._p(Ether(src=MS, dst=MC)/IP(src=S, dst=C, flags="DF", ttl=ttl)/TCP(sport=80, dport=s.port, flags=f, seq=s.s if q is None else q, ack=s.c if a is None else a, window=64240, options=[("MSS", 1460)] if "S" in f else [])/d, dt)
        if q is None and d: s.s += len(d)
    def get(s): s.cli(.001, "PA", b"GET / HTTP/1.1\r\nHost: intranet.test\r\n\r\n"); s.srv(.01)
    def fin(s): s.cli(.01, "FA"); s.c += 1; s.srv(.01, "FA"); s.s += 1; s.cli(.001)
B = b"x" * 1460; R = b"HTTP/1.1 200 OK\r\nContent-Length: %d\r\n\r\n"
c = Conv(50001, 1000); c.get(); c.srv(.01, "PA", R % 7300); perdu = c.s; c.s += 1460                  # 0 : un segment perdu sur le réseau
for _ in range(4): c.srv(.0001, "A", B); c.cli(.0001, a=perdu)
c.srv(.005, "A", B, q=perdu); c.cli(.001); c.fin()
c = Conv(50002, 1010); c.get(); c.srv(.01, "PA", R % 2920); c.srv(.0001, "A", B); c.cli(.001, w=0)      # 1 : destinataire saturé
c.cli(3, w=64240); c.srv(.01, "A", B); c.cli(.001); c.fin()
c = Conv(50003, 1020); c.get(); q = c.s; c.srv(.01, "A", B)                                             # 2 : les gros paquets n'arrivent pas
for d in (1, 2, 4, 8): c.srv(d, "A", B, q=q)
c = Conv(50004, 1040); c.get(); c.srv(.002, "R", ttl=250)                                               # 3 : coupée par un équipement intermédiaire
c = Conv(50005, 1050); c.get(); c.srv(4, "PA", R % 2 + b"ok"); c.cli(.001); c.fin()                     # 4 : application lente
c = Conv(50006, 1060); c.get(); c.srv(.01, "PA", R % 2920); c.srv(.0001, "A", B); c.s += 1460; c.cli(.001); c.fin()  # 5 : trame absente de la capture
for m in (MS, "02:00:00:00:00:99"): x = Ether(src=m, dst="ff:ff:ff:ff:ff:ff")/ARP(op=2, hwsrc=m, psrc=S, pdst=S); x.time = 1070 + len(p)/1000; p.append(x)
wrpcap("pannes.pcap", p); print(len(p), "trames")
```
**`diagnostic.sh`**
```bash
F=pannes.pcap; T="tshark -n -r $F"
n() { $T -Y "tcp.stream == $1 and ($2)" 2>/dev/null | wc -l; }
echo "flux  perte  doublon-ACK  répétition  rapide  fenêtre-0  absent-de-la-capture  http(s)  fin"
for s in 0 1 2 3 4 5; do
  h=$($T -Y "tcp.stream == $s and http.time" -T fields -e http.time 2>/dev/null | head -1)
  printf '%3s %6s %11s %12s %8s %9s %15s %14.2f    %s\n' $s $(n $s tcp.analysis.lost_segment) $(n $s tcp.analysis.duplicate_ack) $(n $s tcp.analysis.retransmission) \
    $(n $s tcp.analysis.fast_retransmission) $(n $s tcp.analysis.zero_window) $(n $s tcp.analysis.ack_lost_segment) ${h:-0} \
    $($T -2 -Y "tcp.stream == $s" -T fields -e tcp.completeness.str 2>/dev/null | tail -1); done
echo "== flux 2 : tailles et attente entre deux envois"; $T -Y "tcp.stream == 2 and tcp.len > 0 and tcp.srcport == 80" -T fields -e tcp.len -e tcp.time_delta 2>/dev/null
echo "== flux 3 : qui envoie le RST ?"; $T -Y "tcp.stream == 3 and ip.src == 10.10.0.2" -T fields -e tcp.flags.str -e ip.ttl 2>/dev/null
echo "== une adresse, deux cartes"; $T -Y "arp.duplicate-address-detected" -T fields -e arp.src.proto_ipv4 -e arp.src.hw_mac -e arp.duplicate-address-frame 2>/dev/null
```
```bash
python3 pannes.py 2>/dev/null; bash diagnostic.sh
```
**Résultat obtenu lors de l'essai**
```text
72 trames
flux  perte  doublon-ACK  répétition  rapide  fenêtre-0  absent-de-la-capture  http(s)  fin
  0      1           3            1        1         0               0           0.03    ·FDASS
  1      0           0            0        0         1               0           3.03    ·FDASS
  2      0           0            4        0         0               0           0.00    ··DASS
  3      0           0            0        0         0               0           0.00    R·DASS
  4      0           0            0        0         0               0           4.01    ·FDASS
  5      1           0            0        0         0               1           0.00    ·FDASS
== flux 2 : tailles et attente entre deux envois
1460	0.010000000
1460	1.000000000
1460	2.000000000
1460	4.000000000
1460	8.000000000
== flux 3 : qui envoie le RST ?
·······A··S·	60
·······A····	60
·········R··	250
== une adresse, deux cartes
10.10.0.2	02:00:00:00:00:99	71
```
La colonne « fin » se lit de droite à gauche : `S` = `SYN`, `S` = `SYN-ACK`, `A`, `D` = données, `F`, `R`. Le graphique *Séquence (tcptrace)* du flux 0 montre la perte et sa réparation.

**Questions**
1. Associer à chaque flux une cause : perte réseau, destinataire saturé, MTU, équipement intermédiaire, application lente, capture incomplète.
2. Les flux 1 et 4 sont lents tous les deux. Pourquoi ne pas les confier à la même équipe ?
3. Flux 3 : comment sait-on que le serveur n'a pas envoyé le `RST` ?
4. Flux 5 : le réseau a-t-il perdu une trame ?

*Réponses :* 1. 0 perte, 1 saturation, 2 MTU, 3 équipement intermédiaire, 4 application, 5 capture. 2. Flux 1 : le **client** ne lit plus (fenêtre à 0) ; flux 4 : le **serveur** met 4 s à répondre. 3. Son TTL est de 250, contre 60 pour les autres paquets de la même adresse : il part d'une autre machine. 4. Non : elle a été accusée, donc reçue ; c'est la capture qui l'a manquée.

**Piège de `tshark` :** la complétude n'est juste qu'en **deux passes** (`-2`). En une passe, la même capture donnait `··DASS` pour le flux 3 : le `RST` manquait. L'interface de Wireshark, elle, connaît tout le fichier.

## Fiches liées
- [[Guide_TShark]]
- [[Guide_tcpdump]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Modele_OSI_et_TCP_IP]]
- [[Ports_et_protocoles_courants]]
- [[TLS_configuration_et_versions]]
- [[Cadre_legal_et_autorisations]]
- [[Guide_Zeek]]
- [[Wireshark_OT_profil_et_methode]]

## Sources
- [S1] *wireshark-filter - manuel*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/man-pages/wireshark-filter.html
- [S2] *Wireshark User's Guide - Building Display Filter Expressions*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html
- [S3] *Wireshark User's Guide - Filtering while capturing*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/wsug_html_chunked/ChCapCaptureFilterSection.html
- [S4] *Wireshark User's Guide - Following Protocol Streams*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/wsug_html_chunked/ChAdvFollowStreamSection.html
- [S5] *Wireshark User's Guide - Expert Information*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/wsug_html_chunked/ChAdvExpert.html
- [S6] *Wireshark User's Guide - TCP Analysis*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/wsug_html_chunked/ChAdvTCPAnalysis.html
- [S7] *Wireshark Wiki - TLS*, Wireshark, version page consultée, 2026-12-26 — https://wiki.wireshark.org/TLS
- [S8] *Wireshark Wiki - Capture privileges*, Wireshark, version page consultée, 2026-12-26 — https://wiki.wireshark.org/CaptureSetup/CapturePrivileges
- [S9] *Wireshark Security Advisories*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/security/
- [S10] *Download Wireshark*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/download.html
- [S11] *Wireshark User's Guide - I/O Graphs*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/wsug_html_chunked/ChStatIOGraphs.html
- [S12] *Wireshark User's Guide - TCP Stream Graphs*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/wsug_html_chunked/ChStatTCPStreamGraphs.html
- [S13] *Wireshark User's Guide - Control Protocol Dissection*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/wsug_html_chunked/ChCustProtocolDissectionSection.html
- [S14] *Wireshark User's Guide - Configuration Profiles*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/wsug_html_chunked/ChCustConfigProfilesSection.html
- [S15] *Wireshark User's Guide - Packet Reassembly*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/wsug_html_chunked/ChAdvReassemblySection.html
- [S16] *sshdump - manuel*, Wireshark, version page consultée, 2026-12-27 — https://www.wireshark.org/docs/man-pages/sshdump.html
