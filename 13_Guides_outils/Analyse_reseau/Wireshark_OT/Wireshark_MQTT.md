---
id: SAV-13-097
titre: "Wireshark - MQTT"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - MQ Telemetry Transport Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/m/mqtt.html
  - titre: "MQTT Version 5.0"
    organisme: OASIS
    version: "5.0, 2019-03-07"
    date: 2026-12-29
    url: https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html
  - titre: "mosquitto.conf - manuel"
    organisme: Eclipse Mosquitto
    version: "page consultée"
    date: 2026-12-29
    url: https://mosquitto.org/man/mosquitto-conf-5.html
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "Point & Tag Identification (T0861)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0861/
  - titre: "Valid Accounts (T0859)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0859/
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Denial of Service (T0814)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0814/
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
# Wireshark : MQTT

## L'essentiel en 3 lignes
- Tout passe par le **courtier** : une publication apparaît une fois vers lui, puis une fois **par abonné**. Le port de destination donne le sens.
- Sur le port 1883, **tout se lit** : compte, mot de passe, sujets, ordres.
- Le chiffrement vaut **par connexion** : un ordre publié en TLS peut ressortir **en clair** vers un abonné resté sur 1883.

> Le protocole est décrit dans [[MQTT]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Les messages
| `mqtt.msgtype` [S1] | Nom | Ce qu'on y lit |
|---|---|---|
| **1** | CONNECT | `mqtt.clientid`, `mqtt.username`, `mqtt.passwd`, `mqtt.willtopic` |
| 2 | CONNACK | Accepté ou refusé : `mqtt.conack.val` (3.1.1), `mqtt.connack.reason_code` (5.0) |
| **3** | **PUBLISH** | `mqtt.topic`, `mqtt.msg`, `mqtt.qos`, `mqtt.retain` |
| 4 | PUBACK | Accusé ; en 5.0, `mqtt.puback.reason_code` |
| **8** / 9 | SUBSCRIBE / SUBACK | Sujets demandés |
| 12 / 13 | PINGREQ / PINGRESP | Maintien |
| 14 | DISCONNECT | Départ **propre** |

La version est dans `mqtt.ver` : 4 pour la 3.1.1, 5 pour la 5.0. L'orthographe `conack`, avec un seul « n », est bien celle de Wireshark.

### Qui parle ? Le port répond
| Filtre | Sens |
|---|---|
| `mqtt.msgtype == 3 && tcp.dstport == 1883` | Un client **publie** : c'est l'auteur |
| `mqtt.msgtype == 3 && tcp.srcport == 1883` | Le courtier **distribue** : c'est un destinataire |

**Point clé :** dans un message distribué, **rien n'indique l'auteur**. L'adresse source est celle du courtier. Pour savoir qui a donné un ordre, il faut capturer du côté de l'émetteur, ou lire le journal du courtier.

Le nom du client n'est donné qu'à la connexion. Pour l'attribuer aux messages suivants, suivre le numéro de connexion, `tcp.stream`.

### Le message conservé
| Situation | `mqtt.retain` |
|---|---|
| Publication demandant la conservation | **1** |
| Distribution **immédiate** aux abonnés déjà présents | 0, par défaut [S2] |
| Envoi de l'**ancienne** valeur à un nouvel abonné | **1** |

Le même ordre se présente donc de deux façons. Un abonné qui reçoit `retain = 1` lit un message du **passé**.

### Les refus
| Version | Connexion refusée | Publication refusée |
|---|---|---|
| 3.1.1 | `mqtt.conack.val == 5` : non autorisé | **Aucun signe** |
| 5.0 [S2] | `mqtt.connack.reason_code` : 134 mauvais compte, 135 non autorisé | `mqtt.puback.reason_code == 135`, si QoS 1 |

Un « refus » invisible en 3.1.1 explique bien des pannes : le client croit avoir publié.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout MQTT | `mqtt` |
| Connexions | `mqtt.msgtype == 1` |
| **Mot de passe en clair** | `mqtt.passwd` |
| **Connexion sans compte** ° | `mqtt.msgtype == 1 && mqtt.conflag.uname == 0` |
| Connexion refusée (3.1.1) | `mqtt.conack.val > 0` |
| Connexion refusée (5.0) ° | `mqtt.connack.reason_code >= 128` |
| Publication refusée (5.0) | `mqtt.puback.reason_code >= 128` |
| **Abonnement à tout** | `mqtt.msgtype == 8 && mqtt.topic == "#"` |
| Abonnement large | `mqtt.msgtype == 8 && mqtt.topic contains "#"` |
| **Ordres publiés** | `mqtt.msgtype == 3 && tcp.dstport == 1883 && mqtt.topic contains "ordre"` |
| **Ordres conservés** | `mqtt.msgtype == 3 && mqtt.retain == 1 && mqtt.topic contains "ordre"` |
| Testament déclaré | `mqtt.willtopic` |
| Départ propre | `mqtt.msgtype == 14` |
| Statistiques du courtier ° | `mqtt.topic contains "$SYS"` |
| Connexions chiffrées | `tcp.port == 8883 && tls.handshake.type == 1` |
| MQTT hors du port usuel ° | `mqtt && !(tcp.port == 1883)` |

*Filtres vérifiés sur la capture du laboratoire ci-dessous : aucune capture MQTT publique n'a été trouvée dans les collections consultées. ° : filtre accepté par TShark, aucune trame correspondante.*

Un autre port se décode avec `-d tcp.port==11883,mqtt`. Le mot « ordre » est celui du laboratoire : le remplacer par celui de l'arborescence réelle (`cmd`, `set`, `write`…).

### Commandes prêtes à l'emploi
```bash
# qui se connecte, avec quel compte ? (sans afficher les mots de passe)
tshark -n -r f.pcapng -Y "mqtt.msgtype==1" -T fields -e ip.src -e mqtt.clientid -e mqtt.username -e mqtt.ver | sort | uniq -c

# liste des sujets publiés, par fréquence
tshark -n -r f.pcapng -Y "mqtt.msgtype==3 && tcp.dstport==1883" -T fields -e mqtt.topic | tr ',' '\n' | sort | uniq -c | sort -rn

# qui s'abonne à quoi ?
tshark -n -r f.pcapng -Y "mqtt.msgtype==8" -T fields -e ip.src -e tcp.stream -e mqtt.topic

# contenu d'un sujet, en hexadécimal puis en texte
tshark -n -r f.pcapng -Y 'mqtt.msgtype==3 && mqtt.topic contains "ordre"' -T fields -E occurrence=f -e mqtt.msg | python3 -c "import sys; [print(bytes.fromhex(l.strip()).decode('utf-8','replace')) for l in sys.stdin]"
```

**Confidentialité :** une capture MQTT en clair contient des **mots de passe valides**. La traiter comme un secret, et changer ces mots de passe si elle a circulé.

## Cas d'usage commentés
Les cinq situations viennent du laboratoire décrit plus bas : un courtier Mosquitto 2.0.21, une pompe, une supervision, un curieux.

### 1. Le curieux qui écoute tout
```text
trame   4  curieux se connecte, compte « curieux », mot de passe EN CLAIR
trame   8  curieux s'abonne à #  <- TOUT
```
Un compte en lecture seule paraît inoffensif. Il reçoit pourtant l'arborescence complète, les valeurs et les ordres : la cartographie de l'usine en un abonnement [S5]. Peu de clients légitimes ont besoin de `#` ; un outil d'archivage, peut-être. Chacun doit être connu.

### 2. L'ordre chiffré qui ressort en clair
```text
trame  83  flux 6 : connexion TLS, contenu illisible
trame  96     reçu par pompe1 : usine/pompe1/ordre/vitesse = 900
```
La supervision a publié sur **8883**, en TLS. La pompe, elle, est restée sur **1883** : le courtier déchiffre, puis renvoie l'ordre en clair. Les identifiants de la supervision sont protégés, le contenu ne l'est pas.

Une migration vers TLS n'est terminée que lorsque l'écoute 1883 est **fermée**. Le vérifier par la capture : `mqtt` ne doit plus rien afficher.

### 3. L'arrêt d'hier rejoué aujourd'hui
```text
trame  45  supervision publie usine/pompe1/ordre/marche = ARRET  <- CONSERVÉ
trame 110     reçu par curieux : usine/pompe1/ordre/marche = ARRET  <- ANCIEN message conservé, rejoué
```
À chaque nouvel abonnement, le courtier renvoie l'ordre. Une pompe qui redémarre reçoit donc un ARRET que personne ne vient de donner. Dans une enquête, c'est une source classique d'erreur : l'ordre porte l'heure de la **reconnexion**, pas celle de la décision. Le bit `retain` lève le doute.

### 4. Deux clients, un seul identifiant
```text
trame  67  curieux se connecte, compte « curieux », mot de passe EN CLAIR  <- IDENTIFIANT DÉJÀ VU
trame 103  curieux se connecte, compte « curieux », mot de passe EN CLAIR  <- IDENTIFIANT DÉJÀ VU
```
Une seconde session avec le même `mqtt.clientid` fait **couper** la première, qui se reconnecte aussitôt. Deux explications :
- une erreur : le même programme lancé deux fois, ou un identifiant copié d'un appareil à l'autre ;
- une malveillance : quelqu'un expulse un client en prenant son nom [S8].

Une reconnexion n'est pas toujours un conflit : la supervision, trame 41, a simplement publié deux messages en deux connexions. Vérifier si la première était encore ouverte.

### 5. Le testament
```text
trame 113     reçu par curieux : usine/pompe1/mesure/etat = HORS-LIGNE
```
La pompe a été tuée sans message DISCONNECT. Le courtier publie alors le message préparé à la connexion. C'est **lui** qui l'émet : ne pas chercher la trame dans laquelle la pompe aurait envoyé `HORS-LIGNE`.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Compter toutes les PUBLISH | Un ordre compté une fois par abonné | Ajouter le port de destination |
| Croire que l'adresse source est l'auteur | On accuse le courtier | Capturer côté émetteur, lire le journal |
| Conclure « pas de refus » en 3.1.1 | Le refus de publication est **muet** | Journal du courtier |
| Lire `mqtt.msg` tel quel | De l'hexadécimal | Convertir, comme ci-dessus |
| Oublier que `mqtt.topic` sert aussi aux abonnements | Publications et abonnements mêlés | Toujours préciser `mqtt.msgtype` |
| Prendre un message rejoué pour un ordre récent | Chronologie fausse | Lire `mqtt.retain` |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| Abonnement à `#` par un inconnu | Identification des points de mesure [S5] |
| Mot de passe lisible, puis réemployé d'ailleurs | Compte valide [S6] |
| Ordre publié par un client inhabituel | Commande non autorisée [S7] |
| Identifiant pris à un autre, connexions en boucle | Déni de service [S8] |

**Ce que la capture ne dit pas :** si l'ordre a été **exécuté**. L'accusé PUBACK vient du courtier, pas de la machine. Seule une mesure publiée ensuite par l'équipement le confirme.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Écoute 1883 fermée, ou limitée à la machine locale | Essentiel | Avis | [S3] |
| TLS sur tout réseau non maîtrisé (R134) | Essentiel | Recommandation | [S10] |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S9] |
| Droits par sujet ; `#` réservé à des clients nommés | Essentiel | Avis | [S3] |
| Aucun ordre en message conservé | Essentiel | Avis | — |
| Détection d'intrusion (R211), avec alerte sur `#` et sur les refus | Renforcé | Recommandation | [S10] |
| Corrélation avec les journaux d'exploitation (R210), dont celui du courtier | Élevé | Recommandation | [S10] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**Limite :** une fois TLS partout, la capture ne montre plus que des connexions, des tailles et des horaires. L'analyse se déplace vers le **journal du courtier**.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root). Tout reste sur l'adresse locale 127.0.0.1.

Objectif : fabriquer une capture contenant les cinq situations, puis l'analyser.

**Préparation** (Internet nécessaire, puis couper le réseau) :
```bash
apt-get install -y mosquitto mosquitto-clients openssl tshark python3
mkdir -p ~/lab && cd ~/lab
```

**`labo_mqtt.sh`** : courtier, comptes, droits, scénario et capture
```bash
umask 077
cat > courtier.conf <<'F'
listener 1883 127.0.0.1
allow_anonymous false
password_file /tmp/comptes
acl_file /tmp/droits
listener 8883 127.0.0.1
cafile /tmp/courtier.crt
certfile /tmp/courtier.crt
keyfile /tmp/courtier.key
F
printf 'user pompe1\ntopic write usine/pompe1/mesure/#\ntopic read usine/pompe1/ordre/#\nuser supervision\ntopic readwrite usine/#\nuser curieux\ntopic read #\n' > /tmp/droits
printf '%s:secret-%s\n' pompe1 pompe1 supervision supervision curieux curieux > /tmp/comptes; mosquitto_passwd -U /tmp/comptes
openssl req -x509 -newkey rsa:2048 -nodes -days 30 -subj "/CN=courtier.labo" -addext "subjectAltName=IP:127.0.0.1" -keyout /tmp/courtier.key -out /tmp/courtier.crt 2> /dev/null
chown mosquitto /tmp/comptes /tmp/droits /tmp/courtier.*
tshark -q -i lo -f "tcp port 1883 or tcp port 8883" -w /tmp/mqtt_labo.pcapng 2> /dev/null & CAP=$!
mosquitto -c courtier.conf > /dev/null 2>&1 & SRV=$!; sleep 2
c() { echo "-h 127.0.0.1 -i $1 -u $1 -P secret-$1"; }
timeout 6 mosquitto_sub $(c curieux) -t '#' > /dev/null & sleep .5
timeout -s KILL 3 mosquitto_sub $(c pompe1) -t 'usine/pompe1/ordre/#' --will-topic usine/pompe1/mesure/etat --will-payload HORS-LIGNE > /dev/null & sleep .5
mosquitto_pub $(c supervision) -t usine/pompe1/ordre/vitesse -m 1450 -q 1; sleep .3
mosquitto_pub $(c supervision) -t usine/pompe1/ordre/marche -m ARRET -r; sleep .3
mosquitto_pub -h 127.0.0.1 -i intrus -u supervision -P essai -t usine/pompe1/ordre/marche -m ARRET 2> /dev/null; sleep .3
mosquitto_pub -V 5 -q 1 $(c curieux) -t usine/pompe1/ordre/marche -m MARCHE 2> /dev/null; sleep .3
mosquitto_pub $(c supervision) -p 8883 --cafile /tmp/courtier.crt -t usine/pompe1/ordre/vitesse -m 900
sleep 3; kill $SRV; sleep .5; kill -INT $CAP; wait; cp /tmp/mqtt_labo.pcapng .
```

Les mots de passe `secret-…` sont des valeurs de démonstration : ne jamais les réemployer.

**`mqtt_bilan.py`**, qui s'appuie sur `tshark` [S4]
```python
import subprocess, sys
REFUS = {"4": "identifiants mal formés", "5": "NON AUTORISÉ", "134": "MAUVAIS COMPTE", "135": "NON AUTORISÉ"}
c = ["frame.number", "tcp.stream", "tcp.dstport", "mqtt.msgtype", "mqtt.clientid", "mqtt.username", "mqtt.passwd", "mqtt.topic", "mqtt.msg", "mqtt.retain", "mqtt.conack.val", "mqtt.connack.reason_code",
     "mqtt.puback.reason_code", "mqtt.willtopic", "tls.handshake.type"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "mqtt || tls.handshake.type == 1", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    qui, vus = {}, {}; print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        n, flux, port, typ, cid, user, mdp, sujet, msg, ret, r3, r5, rp, will, tls = l.split("\t"); vers = port in ("1883", "8883"); t = f"trame {n:>3}  "
        texte = bytes.fromhex(msg).decode("utf-8", "replace") if msg else ""
        if tls: print(t + f"flux {flux} : connexion TLS, contenu illisible")
        elif typ == "1":
            qui[flux] = cid; print(t + f"{cid} se connecte, compte « {user} »" + (", mot de passe EN CLAIR" if mdp else "") + (f", testament sur {will}" if will else "") + ("  <- IDENTIFIANT DÉJÀ VU" if cid in vus else "")); vus[cid] = 1
        elif typ == "2" and (r3 or r5) not in ("", "0"): print(t + f"   connexion de {qui.get(flux)} REFUSÉE : {REFUS.get(r3 or r5, r3 or r5)}")
        elif typ == "4" and rp not in ("", "0"): print(t + f"   publication de {qui.get(flux)} REFUSÉE : {REFUS.get(rp, rp)}")
        elif typ == "8": print(t + f"{qui.get(flux)} s'abonne à {sujet}" + ("  <- TOUT" if sujet == "#" else ""))
        elif typ == "3":
            sens = f"{qui.get(flux)} publie" if vers else f"   reçu par {qui.get(flux)} :"
            print(t + f"{sens} {sujet} = {texte}" + ("" if ret != "True" else "  <- CONSERVÉ" if vers else "  <- ANCIEN message conservé, rejoué"))
```

```bash
bash labo_mqtt.sh
python3 mqtt_bilan.py mqtt_labo.pcapng
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19, Mosquitto 2.0.21). Les numéros de trames peuvent varier d'un essai à l'autre.
```text
== mqtt_labo.pcapng
trame   4  curieux se connecte, compte « curieux », mot de passe EN CLAIR
trame   8  curieux s'abonne à #  <- TOUT
trame  14  pompe1 se connecte, compte « pompe1 », mot de passe EN CLAIR, testament sur usine/pompe1/mesure/etat
trame  18  pompe1 s'abonne à usine/pompe1/ordre/#
trame  24  supervision se connecte, compte « supervision », mot de passe EN CLAIR
trame  28  supervision publie usine/pompe1/ordre/vitesse = 1450
trame  29     reçu par pompe1 : usine/pompe1/ordre/vitesse = 1450
trame  31     reçu par curieux : usine/pompe1/ordre/vitesse = 1450
trame  41  supervision se connecte, compte « supervision », mot de passe EN CLAIR  <- IDENTIFIANT DÉJÀ VU
trame  45  supervision publie usine/pompe1/ordre/marche = ARRET  <- CONSERVÉ
trame  47     reçu par pompe1 : usine/pompe1/ordre/marche = ARRET
trame  49     reçu par curieux : usine/pompe1/ordre/marche = ARRET
trame  57  intrus se connecte, compte « supervision », mot de passe EN CLAIR
trame  59     connexion de intrus REFUSÉE : NON AUTORISÉ
trame  67  curieux se connecte, compte « curieux », mot de passe EN CLAIR  <- IDENTIFIANT DÉJÀ VU
trame  74  curieux publie usine/pompe1/ordre/marche = MARCHE
trame  75     publication de curieux REFUSÉE : NON AUTORISÉ
trame  83  flux 6 : connexion TLS, contenu illisible
trame  96     reçu par pompe1 : usine/pompe1/ordre/vitesse = 900
trame 103  curieux se connecte, compte « curieux », mot de passe EN CLAIR  <- IDENTIFIANT DÉJÀ VU
trame 107  curieux s'abonne à #  <- TOUT
trame 110     reçu par curieux : usine/pompe1/ordre/marche = ARRET  <- ANCIEN message conservé, rejoué
trame 113     reçu par curieux : usine/pompe1/mesure/etat = HORS-LIGNE
```

Le message `Killed` affiché par le premier script est voulu : il simule la panne de la pompe.

**Questions**
1. Le curieux a tenté de publier MARCHE. Comment sait-on que l'ordre n'est pas passé ? L'aurait-on su en version 3.1.1 ?
2. L'intrus a échoué. Qu'a-t-il tout de même révélé ?
3. L'ordre `vitesse = 900` a-t-il circulé en sécurité ?
4. Qui a envoyé `HORS-LIGNE` ?

*Réponses :* 1. Le PUBACK porte le code 135 et aucun abonné ne reçoit le message ; en 3.1.1, seule l'absence de distribution l'aurait montré. 2. Qu'il connaît le nom du compte `supervision` : c'est un compte à surveiller. 3. Non : chiffré jusqu'au courtier, en clair ensuite. 4. Le courtier, au nom de la pompe disparue.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[MQTT]]
- [[Wireshark_OPC_UA]]
- [[TLS_configuration_et_versions]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - MQ Telemetry Transport Protocol*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/m/mqtt.html
- [S2] *MQTT Version 5.0*, OASIS, version 5.0, 2019-03-07, 2026-12-29 — https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html
- [S3] *mosquitto.conf - manuel*, Eclipse Mosquitto, version page consultée, 2026-12-29 — https://mosquitto.org/man/mosquitto-conf-5.html
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *Point & Tag Identification (T0861)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0861/
- [S6] *Valid Accounts (T0859)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0859/
- [S7] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S8] *Denial of Service (T0814)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0814/
- [S9] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S10] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
