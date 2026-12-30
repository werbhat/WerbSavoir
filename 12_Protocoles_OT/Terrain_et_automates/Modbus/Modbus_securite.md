---
id: SAV-12-003
titre: Modbus - sécurité et durcissement
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/Modbus
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "MODBUS/TCP Security Protocol Specification"
    organisme: Modbus Organization
    version: "v36"
    date: 2021-07-30
    url: https://www.modbus.org/file/secure/modbussecurityprotocol.pdf
  - titre: "MODBUS Messaging on TCP/IP Implementation Guide"
    organisme: Modbus Organization
    version: "V1.0b"
    date: 2006-10-24
    url: https://www.modbus.org/file/secure/messagingimplementationguide.pdf
  - titre: "FrostyGoop Incident (C0041)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0041/
  - titre: "FrostyGoop (S1165)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1165/
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0836/
  - titre: "Exploitation of Unitronics PLCs (AA23-335A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modbus : sécurité et durcissement

## L'essentiel en 3 lignes
- Modbus **obéit à tout le monde** : la sécurité doit être placée **autour** de lui (R154 de l'ANSSI) [S1].
- Trois barrières : **qui** peut joindre l'automate, **quelles fonctions** sont permises, **quelles valeurs** l'automate accepte.
- **Modbus/TCP Security** (port 802) ajoute TLS, certificats des deux côtés et rôles [S2], à condition que l'équipement le prenne en charge.

## Fonctionnement
### Pourquoi le protocole ne se défend pas
| Propriété | Modbus | Conséquence |
|---|---|---|
| Authentification | Absente | Un poste infecté vaut la supervision |
| Autorisation | Absente | Qui peut lire peut écrire |
| Intégrité | CRC en série, somme de contrôle TCP | Recalculables par un attaquant |
| Confidentialité | Absente | Le procédé s'observe avant d'être attaqué |
| Anti-rejeu | Absent | Une trame enregistrée peut être renvoyée |

### Barrière 1 : qui peut joindre l'automate
Filtrage réseau, sur un pare-feu entre supervision et automates :
```bash
table inet ot {
  chain transit {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    ip saddr 192.168.10.21 ip daddr 192.168.20.0/24 tcp dport 502 accept comment "supervision vers automates"
    tcp dport 502 log prefix "MODBUS-REFUS " counter drop
  }
}
```
**Ce que cette barrière ne fait pas :** la supervision autorisée peut encore tout écrire. Si elle est compromise, le filtre ne voit rien. Et deux machines du **même VLAN** ne passent pas par le pare-feu.

L'équipement peut aussi filtrer lui-même : le guide de la Modbus Organization prévoit un contrôle d'accès par adresse IP, où les adresses non déclarées sont refusées [S3].

### Barrière 2 : quelles fonctions
C'est le **filtrage applicatif** demandé par l'ANSSI : n'accepter que les fonctions strictement utiles [S1].

| Source | Fonctions | Registres |
|---|---|---|
| Historisation | 3, 4 | Tous, **lecture seule** |
| Supervision | 3, 4, 6 | Écriture limitée aux consignes |
| Poste de maintenance | 3, 4, 6, 16 | Sur demande, pour une durée limitée |
| Toute autre | Aucune | – |

Un pare-feu industriel à inspection des protocoles sait appliquer ce tableau. À défaut, une **passerelle** joue ce rôle : voir l'exercice.

### Barrière 3 : quelles valeurs
Dernier rempart, **dans le programme de l'automate**. L'ANSSI recommande de limiter les plages de fonctionnement et de vérifier la cohérence des variables (R196) [S1].
```pseudocode
SI consigne_recue < 400 OU consigne_recue > 700 ALORS
    consigne_active := derniere_consigne_valide;   (* 40,0 à 70,0 °C *)
    alarme_consigne := VRAI;
SINON consigne_active := consigne_recue;
FIN_SI
```
Une **sécurité fonctionnelle** (pressostat, arrêt d'urgence, automate de sécurité) ne doit jamais dépendre d'une valeur reçue par Modbus (avis).

### Modbus/TCP Security
| Point | Règle de la spécification [S2] |
|---|---|
| Port | TCP **802**, distinct du 502 |
| Version | TLS 1.2 ou plus récent ; pas de retour à TLS 1.1 ou moins |
| Authentification | **Mutuelle et obligatoire**, par certificats X.509v3 |
| Message Modbus | **Inchangé** à l'intérieur du tunnel |
| Autorisation | **Rôle** inscrit dans le certificat du client (extension `1.3.6.1.4.1.50316.802.1`), un seul par certificat |
| Refus d'un droit | Exception **01** |
| Table rôles vers droits | Définie par le fabricant, configurable, sans rôle figé par défaut |

```text
Client (certificat, rôle « Lecteur »)              Automate, port 802
   │ ── TLS : certificats des deux côtés ───────────▶ │ vérifie l'autorité
   │ ── fonction 3 (lecture) ───────────────────────▶ │ rôle autorisé : valeur
   │ ── fonction 6 (écriture) ──────────────────────▶ │ rôle refusé : exception 01
```
**Trois pièges**
- La spécification admet des suites **sans chiffrement** (`NULL`), pour garder l'authenticité seule [S2]. C'est acceptable sur un réseau maîtrisé, pas ailleurs [S1].
- Elle exige au minimum la courbe **P-256** [S2] : comparer avec les tailles recommandées dans [[Tailles_de_cles_et_algorithmes]].
- Laisser le port **502 ouvert** à côté du 802 annule tout le bénéfice.

### Que choisir ?
| Situation | Solution |
|---|---|
| Matériel neuf compatible | Modbus/TCP Security, port 502 désactivé |
| Matériel ancien, même site | VLAN dédié, pare-feu, filtrage des fonctions |
| Matériel ancien, sites distants | **VPN** entre sites, voir [[VPN_IPsec]] |
| Modbus RTU | Armoire et câble protégés ; passerelle filtrante vers TCP |
| Donnée utile à la bureautique | Copie en DMZ, jamais d'accès direct à l'automate |

### Détecter
Le trafic Modbus est **régulier** : mêmes adresses, mêmes fonctions, même cadence. Tout écart se voit.

| Alerte | Filtre ou indice | Priorité |
|---|---|---|
| Écriture depuis une adresse inconnue | `modbus.func_code in {5,6,15,16} && !(ip.src == 192.168.10.21)` | **Haute** |
| Nouveau client sur le port 502 | Comparaison à la liste connue | Haute |
| Demande d'identification | `modbus.func_code == 43` | Moyenne |
| Rafale d'exceptions 01 ou 02 | `modbus.exception_code` | Moyenne : exploration probable |
| Écriture hors des heures d'exploitation | Horodatage | Moyenne |

### En cas d'écriture suspecte
1. **Prévenir l'exploitation d'abord** : elle seule sait si le procédé est en danger.
2. Passer en conduite locale si nécessaire ; ne pas éteindre l'automate sans son accord.
3. Isoler la **source**, pas l'automate.
4. Conserver capture et journaux, voir [[Preservation_des_preuves]].
5. Comparer programme et consignes à la version de référence, puis suivre [[Gestion_d_un_incident]].

## Risques et attaques
### Le cas FrostyGoop
- **Fait :** en janvier 2024, un exploitant municipal de chauffage urbain en Ukraine est attaqué ; des habitants perdent le chauffage [S4].
- **Entrée :** probablement un service exposé à Internet, puis récupération de comptes Windows [S4].
- **Action :** un programme lit et écrit des registres de maintien par Modbus TCP, port 502 [S5]. Les régulateurs renvoient alors des **mesures fausses** [S4].
- **Leçon :** les commandes étaient **valides**. Un antivirus ou un correctif sur l'automate n'y aurait rien changé ; le cloisonnement et l'alerte sur écriture, oui (avis).

### Techniques et parades
| Technique | Sur Modbus | Parade principale |
|---|---|---|
| Modification d'un paramètre (T0836) [S6] | Fonctions 6 et 16 | Filtrage des fonctions, bornes dans l'automate |
| Lecture de l'état du procédé | Fonctions 1 à 4 | Filtrage par adresse |
| Interception entre client et serveur | Réponses modifiées | TLS mutuel ou VPN, protection du commutateur |
| Saturation des connexions | Port 502 | Limiter les sources |

### Erreurs fréquentes (avis)
- Passerelle série vers Ethernet installée avec son **mot de passe par défaut** : elle ouvre tout le bus.
- Accès de télémaintenance du fournisseur ouvert en permanence.
- Historisation qui dispose du droit d'écriture alors qu'elle ne fait que lire.
- Équipement oublié : compteur d'énergie, onduleur, climatisation parlent souvent Modbus.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S1] |
| Zone dédiée et filtrage par adresse, refus par défaut (R101, R102) | Essentiel | Recommandation | [S1] |
| Changer les mots de passe par défaut des passerelles et automates | Essentiel | Recommandation | [S7] |
| Protéger en intégrité et authenticité les flux sur réseau non maîtrisé (R134) | Essentiel | Recommandation | [S1] |
| Restreindre les adresses autorisées sur l'automate, si possible (R162) | Renforcé | Recommandation | [S1] |
| Contrôle de cohérence et de plage dans l'automate (R196) | Renforcé | Recommandation | [S1] |
| Journaliser les changements de paramètres et de mode (R206) | Renforcé | Recommandation | [S1] |
| Tunnel VPN et filtrage des fonctions (R154) | Renforcé | Recommandation | [S1] |
| Modbus/TCP Security : authentification mutuelle par certificats | Renforcé | Norme | [S2] |
| Droits par rôle porté dans le certificat | Élevé | Norme | [S2] |
| Sonde de détection sur les interconnexions (R139, R211) | Élevé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout tourne sur **une** machine Linux de test (root), avec des automates **simulés**. Ne jamais lancer ces essais vers un automate réel : une simple écriture agit sur une machine physique.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y tshark tcpdump iproute2 nftables openssl
mkdir -p ~/lab && cd ~/lab
```

Objectif : protéger un vieil automate par une **passerelle** : TLS mutuel sur le port 802, droits selon le rôle, puis Modbus ordinaire vers l'automate. Reprendre `automate.py` et `client.py` de [[Modbus_fonctionnement]].

**`passerelle.py`**
```python
import socket, ssl, struct
LECTURE = {1, 2, 3, 4}; DROITS = {"Lecteur": LECTURE, "Operateur": LECTURE | {6}}
OID = bytes.fromhex("2b060104018389 0c862201")   # 1.3.6.1.4.1.50316.802.1
def role(der):
    if OID not in der: return None
    x = der.split(OID)[1]                         # 04 <longueur> 0c <longueur> <texte UTF-8>
    return x[4:4 + x[3]].decode()
ctx = ssl.create_default_context(ssl.Purpose.CLIENT_AUTH, cafile="ca.pem")
ctx.load_cert_chain("srv.pem", "srv.key"); ctx.verify_mode = ssl.CERT_REQUIRED
ctx.minimum_version = ssl.TLSVersion.TLSv1_2
ecoute = socket.create_server(("127.0.0.1", 802))
while True:
    brut, _ = ecoute.accept()
    try:
        with ctx.wrap_socket(brut, server_side=True) as c:
            qui = role(c.getpeercert(True)); d = c.recv(260); f = d[7]
            if f in DROITS.get(qui, set()):
                with socket.create_connection(("127.0.0.1", 502), 3) as a: a.sendall(d); c.sendall(a.recv(260))
                print("ACCEPTÉ", qui, "fonction", f, flush=True)
            else:
                c.sendall(d[:4] + struct.pack(">HBBB", 3, d[6], f | 0x80, 1)); print("REFUSÉ ", qui, "fonction", f, flush=True)
    except (ssl.SSLError, OSError) as e: print("CONNEXION REFUSÉE", getattr(e, "reason", e), flush=True)
```

**`client_tls.py`**
```python
import socket, ssl, struct, sys
from client import demande
def lien(nom):
    c = ssl.create_default_context(cafile="ca.pem")
    if nom: c.load_cert_chain(nom + ".pem", nom + ".key")
    return c.wrap_socket(socket.create_connection(("127.0.0.1", 802), 3), server_hostname="automate.lab")
for nom in ("lecteur", "operateur", None):
    for pdu in (struct.pack(">BHH", 3, 1, 1), struct.pack(">BHH", 6, 1, 700)):
        print("---", nom, "fonction", pdu[0])
        try: demande(pdu, s=lien(nom))
        except OSError as e: print("échec :", getattr(e, "reason", e))
```

Certificats, puis essai :
```bash
ec() { openssl req -new -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes "$@" 2>/dev/null; }
ec -x509 -days 30 -subj "/CN=AC lab OT" -addext keyUsage=critical,keyCertSign -keyout ca.key -out ca.pem
certif() { ec -subj "/CN=$1" -keyout "$1.key" -out "$1.csr"; openssl x509 -req -in "$1.csr" -CA ca.pem -CAkey ca.key -days 30 -extfile <(printf "authorityKeyIdentifier=keyid\n%s\n" "$2") -out "$1.pem" 2>/dev/null; }
certif srv "subjectAltName=DNS:automate.lab"
certif lecteur "1.3.6.1.4.1.50316.802.1=ASN1:UTF8String:Lecteur"
certif operateur "1.3.6.1.4.1.50316.802.1=ASN1:UTF8String:Operateur"
openssl x509 -in lecteur.pem -noout -text | grep -A1 50316
python3 automate.py & python3 passerelle.py > journal.txt & sleep 1
python3 client_tls.py; echo "=== journal"; cat journal.txt
kill %1 %2
```
**Journal obtenu lors de l'essai**
```text
ACCEPTÉ Lecteur fonction 3
REFUSÉ  Lecteur fonction 6
ACCEPTÉ Operateur fonction 3
ACCEPTÉ Operateur fonction 6
CONNEXION REFUSÉE PEER_DID_NOT_RETURN_A_CERTIFICATE
```
**À observer**
- Le lecteur qui tente d'écrire reçoit `86 01` : fonction 6 refusée, exception 01, comme le veut la spécification.
- Sans certificat, la connexion TLS échoue : **aucune trame** n'atteint l'automate.
- L'automate, lui, n'a pas changé. Il reste vulnérable à qui le joint directement : la passerelle doit être le **seul chemin**.

*Cette passerelle est pédagogique : une connexion à la fois, une demande par connexion. Ne pas l'utiliser en production.*

**Questions**
1. Que se passe-t-il si un poste atteint directement le port 502 ? Quelle règle ajouter ?
2. Le certificat de l'opérateur est volé. Que faut-il prévoir ? Voir [[Revocation_CRL_et_OCSP]].
3. Où ajouter un contrôle de la **valeur** écrite ?

## Fiches liées
- [[Durcir_un_automate]]
- [[Schneider_Modicon_M340]]
- [[Schneider_Modicon_M580]]
- [[Modbus_fonctionnement]]
- [[Comparatif_des_protocoles_OT]]
- [[Authentification_mutuelle_TLS]]
- [[Certificats_en_environnement_industriel]]
- [[Segmentation_et_zones]]
- [[VPN_IPsec]]
- [[Gestion_d_un_incident]]
- [[IEC_62443_industriel]]
- [[Guide_Zeek]]
- [[Wireshark_Modbus]]

## Sources
- [S1] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S2] *MODBUS/TCP Security Protocol Specification*, Modbus Organization, version v36, 2021-07-30 — https://www.modbus.org/file/secure/modbussecurityprotocol.pdf
- [S3] *MODBUS Messaging on TCP/IP Implementation Guide*, Modbus Organization, version V1.0b, 2006-10-24 — https://www.modbus.org/file/secure/messagingimplementationguide.pdf
- [S4] *FrostyGoop Incident (C0041)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0041/
- [S5] *FrostyGoop (S1165)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S1165/
- [S6] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0836/
- [S7] *Exploitation of Unitronics PLCs (AA23-335A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
