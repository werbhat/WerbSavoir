---
id: SAV-12-018
titre: MQTT
domaine: 12_Protocoles_OT
sous_domaine: Supervision_et_echanges/MQTT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "MQTT Version 5.0"
    organisme: OASIS
    version: "5.0"
    date: 2019-03-07
    url: https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "mosquitto.conf - manuel"
    organisme: Eclipse Mosquitto
    version: "page consultée"
    date: 2026-12-26
    url: https://mosquitto.org/man/mosquitto-conf-5.html
  - titre: "mosquitto-tls - manuel"
    organisme: Eclipse Mosquitto
    version: "page consultée"
    date: 2026-12-26
    url: https://mosquitto.org/man/mosquitto-tls-7.html
  - titre: "Display Filter Reference - MQ Telemetry Transport Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/m/mqtt.html
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# MQTT

## L'essentiel en 3 lignes
- MQTT est une messagerie légère : des clients **publient** sur des sujets, un **courtier** distribue aux abonnés.
- Le courtier voit et distribue tout : c'est **lui** qu'il faut protéger, avec TLS, une identité par appareil et des droits par sujet.
- Un courtier ouvert donne tout à lire avec un seul abonnement : `#`.

## Fonctionnement
### Le principe
```text
Capteur ──publie──►  ┌──────────┐  ──distribue──► Supervision (abonnée à usine/+/mesure/#)
 usine/pompe1/mesure │ COURTIER │  ──distribue──► Historique
Supervision ─ordre─► └──────────┘  ──distribue──► Pompe 1 (abonnée à usine/pompe1/ordre/#)
```
Les clients ne se connaissent pas et **se connectent vers** le courtier : aucun port à ouvrir vers les appareils.

### Repères
| Point | Valeur |
|---|---|
| Version actuelle | 5.0 [S1] ; la 3.1.1 reste très répandue |
| Port en clair | 1883 [S2] |
| Port avec TLS | **8883** [S2] |
| Courtier de référence dans cette fiche | Eclipse Mosquitto |

### Sujets et jokers
| Sujet | Reçoit |
|---|---|
| `usine/pompe1/mesure/pression` | Ce sujet |
| `usine/+/mesure/pression` | Un niveau quelconque : toutes les pompes |
| `usine/#` | Tout ce qui est dessous |
| `#` | **Tout**, sauf les sujets commençant par `$` |

Conseil : séparer **mesure** et **ordre** dans l'arborescence ; les droits deviennent simples à écrire. Ni espace, ni accent, ni donnée personnelle dans un nom de sujet.

### Garantie de livraison
| QoS [S1] | Garantie | Emploi |
|---|---|---|
| 0 | Une fois au plus | Mesure fréquente |
| 1 | Au moins une fois : **doublon possible** | Alarme |
| 2 | Exactement une fois | Rare, plus lourd |

Un ordre comme « +1 » avec QoS 1 peut être exécuté deux fois. Envoyer une **valeur cible** (« 5 »), jamais un écart.

### Trois fonctions à connaître
| Fonction | Utilité | Piège |
|---|---|---|
| **Message conservé** (*retained*) | Le nouvel abonné reçoit la dernière valeur | Un **ordre** conservé est rejoué à chaque connexion |
| **Testament** (*will*) | Le courtier prévient si l'appareil disparaît | À prévoir dès la conception |
| **Session persistante** | Messages gardés pendant une coupure | File qui grossit |

### Fichier du courtier : l'essentiel
| Directive [S3] | Effet |
|---|---|
| `listener 8883` | Port d'écoute |
| `cafile`, `certfile`, `keyfile` | Certificats |
| `require_certificate true` | Le client doit prouver son identité |
| `use_identity_as_username true` | Le nom du certificat sert d'identifiant |
| `allow_anonymous false` | Refuse les inconnus |
| `password_file` | Sinon, comptes et mots de passe |
| `acl_file` | Droits par sujet |
| `max_packet_size`, `max_connections` | Limites |

`allow_anonymous` vaut `false` par défaut, **sauf** si aucun `listener` n'est défini [S3]. Le régler toujours explicitement.

### Commandes
| Besoin | Commande |
|---|---|
| S'abonner | `mosquitto_sub -h courtier.example -p 8883 --cafile ca.crt -t 'usine/#' -v` |
| Publier | `mosquitto_pub -h courtier.example -p 8883 --cafile ca.crt -t usine/p1/mesure/temp -m 21.5` |
| Effacer un message conservé | `mosquitto_pub … -t <sujet> -r -n` |
| Créer un compte | `mosquitto_passwd -c /etc/mosquitto/comptes supervision` |

### Filtres Wireshark
| Besoin | Filtre [S5] |
|---|---|
| Connexions | `mqtt.msgtype == 1` |
| Mot de passe **en clair** | `mqtt.passwd` |
| Publications | `mqtt.msgtype == 3` |
| Un sujet | `mqtt.topic contains "ordre"` |
| Abonnement total | `mqtt.topic == "#"` |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Connexion puis déconnexion en boucle | Deux clients avec le **même identifiant** de client |
| Publication sans effet et sans erreur | Droit refusé : en MQTT 3.1.1, le client n'est **pas** prévenu. Essayer avec `-V 5 -q 1` |
| Échec TLS | Nom du courtier absent du certificat, horloge fausse |
| Ordre exécuté au redémarrage | Message conservé |

## Risques et attaques
| Attaque | Condition | Conséquence |
|---|---|---|
| Abonnement à `#` | Courtier ouvert | Toutes les données lues |
| Publication d'un ordre [S6] | Pas de droits par sujet | Machine commandée |
| Lecture du mot de passe | Port 1883 sans TLS | Compte volé |
| Faux courtier | Certificat non vérifié (`--insecure`) | Données et ordres détournés |
| Clé commune à tous les appareils | Un appareil démonté | **Tout** le parc compromis |
| Saturation | Pas de limites | Courtier arrêté, donc tout le système |

**Point unique** : courtier arrêté, échanges arrêtés. Les automates doivent continuer à fonctionner **en sûreté** sans lui.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Courtier non exposé à Internet, ou par une passerelle maîtrisée (R123) | Essentiel | Recommandation | [S7] |
| TLS sur tout réseau non maîtrisé (R134) | Essentiel | Recommandation | [S7] [S4] |
| Accès anonyme refusé | Essentiel | Recommandation | [S3] |
| Une identité **par appareil**, de préférence un certificat | Renforcé | Avis | [S3] |
| Droits par sujet, mesure et ordre séparés | Essentiel | Avis | [S3] |
| Aucun ordre envoyé en message conservé | Essentiel | Avis | — |
| Contrôle de plage dans l'automate (R196) | Renforcé | Recommandation | [S7] |
| Journal des refus surveillé | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y mosquitto mosquitto-clients openssl
mkdir -p ~/lab && cd ~/lab
```

**`ouvert.conf`**
```ini
# ouvert.conf : courtier SANS protection, pour voir le problème
listener 1883 127.0.0.1
allow_anonymous true
```

**`protege.conf`**
```ini
# protege.conf : TLS, certificat client obligatoire, droits par sujet
listener 8883 127.0.0.1
cafile /etc/mosquitto/lab/ca.crt
certfile /etc/mosquitto/lab/courtier.crt
keyfile /etc/mosquitto/lab/courtier.key
tls_version tlsv1.3
require_certificate true
use_identity_as_username true
allow_anonymous false
acl_file /etc/mosquitto/lab/droits.acl
max_packet_size 65536
log_dest stdout
log_type notice
log_type error
```

**`droits.acl`**
```ini
# droits.acl : le nom du certificat (CN) sert d'identifiant
user supervision
topic read usine/+/mesure/#
topic write usine/+/ordre/#

pattern write usine/%u/mesure/#
pattern read usine/%u/ordre/#
```

`%u` est remplacé par le nom du client : chaque pompe n'écrit que **ses** mesures et ne lit que **ses** ordres.
```bash
echo "== 1. Courtier ouvert : un inconnu écoute tout et donne un ordre"
mosquitto -c ouvert.conf >/dev/null 2>&1 & sleep 1
timeout 3 mosquitto_sub -h 127.0.0.1 -t '#' -v & sleep .5
mosquitto_pub -h 127.0.0.1 -t usine/pompe1/mesure/pression -m 4.2
mosquitto_pub -h 127.0.0.1 -t usine/pompe1/ordre/marche -m ARRET
wait %2; kill %1
echo "== 2. Courtier protégé"
D=/etc/mosquitto/lab; mkdir -p $D
openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=CA Lab" -keyout ca.key -out $D/ca.crt 2>/dev/null
for n in courtier supervision pompe1 pompe2; do
  openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=$n" -CA $D/ca.crt -CAkey ca.key \
    -addext basicConstraints=critical,CA:FALSE -addext subjectAltName=IP:127.0.0.1 \
    -keyout $D/$n.key -out $D/$n.crt 2>/dev/null
done
cp droits.acl $D/; chown -R mosquitto $D; chmod 600 $D/*.key $D/droits.acl
mosquitto -c protege.conf > courtier.log 2>&1 & sleep 1
sub() { timeout 4 mosquitto_sub -h 127.0.0.1 -p 8883 --cafile $D/ca.crt --cert $D/$1.crt --key $D/$1.key -t "$2" -v | sed "s/^/   reçu par $1 : /"; }
pub() { echo "$1 publie $2 $3"; mosquitto_pub -V 5 -q 1 -h 127.0.0.1 -p 8883 --cafile $D/ca.crt --cert $D/$1.crt --key $D/$1.key -t "$2" -m "$3" 2>&1; sleep .3; }
sub supervision 'usine/#' & sub pompe1 'usine/pompe1/ordre/#' & sleep 1
echo "Sans certificat"; mosquitto_pub -h 127.0.0.1 -p 8883 --cafile $D/ca.crt -t usine/pompe1/ordre/marche -m ARRET 2>&1 | tail -1
pub pompe1 usine/pompe1/mesure/pression 4.2
pub pompe2 usine/pompe1/mesure/pression 99
pub pompe2 usine/pompe1/ordre/marche ARRET
pub supervision usine/pompe1/ordre/marche MARCHE
sleep 2; kill $(jobs -p) 2>/dev/null; true
```

Résultat obtenu :
```text
== 1. Courtier ouvert : un inconnu écoute tout et donne un ordre
usine/pompe1/mesure/pression 4.2
usine/pompe1/ordre/marche ARRET
== 2. Courtier protégé
Sans certificat
Error: The connection was lost.
pompe1 publie usine/pompe1/mesure/pression 4.2
pompe2 publie usine/pompe1/mesure/pression 99
Warning: Publish 1 failed: Not authorized.
pompe2 publie usine/pompe1/ordre/marche ARRET
Warning: Publish 1 failed: Not authorized.
supervision publie usine/pompe1/ordre/marche MARCHE
   reçu par supervision : usine/pompe1/mesure/pression 4.2
   reçu par pompe1 : usine/pompe1/ordre/marche MARCHE
```

**Questions**
1. La pompe 2 est un appareil légitime. Pourquoi ses messages sont-ils refusés ?
2. Que se passerait-il avec un seul certificat partagé par toutes les pompes ?
3. Pourquoi `-V 5 -q 1` dans les commandes d'essai ?

*Réponses :* 1. Ses droits portent sur `usine/pompe2/`. 2. Le courtier ne pourrait plus les distinguer. 3. Pour que le refus soit signalé au client.

## Fiches liées
- [[Comparatif_des_protocoles_OT]]
- [[OPC_UA_securite]]
- [[TLS_configuration_et_versions]]
- [[Guide_Wireshark]]
- [[Wireshark_MQTT]]

## Sources
- [S1] *MQTT Version 5.0*, OASIS, version 5.0, 2019-03-07 — https://docs.oasis-open.org/mqtt/mqtt/v5.0/os/mqtt-v5.0-os.html
- [S2] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S3] *mosquitto.conf - manuel*, Eclipse Mosquitto, version page consultée, 2026-12-26 — https://mosquitto.org/man/mosquitto-conf-5.html
- [S4] *mosquitto-tls - manuel*, Eclipse Mosquitto, version page consultée, 2026-12-26 — https://mosquitto.org/man/mosquitto-tls-7.html
- [S5] *Display Filter Reference: MQ Telemetry Transport Protocol*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/m/mqtt.html
- [S6] *Unauthorized Message: Command Message (T1692.001)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T1692/001/
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
