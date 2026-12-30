---
id: SAV-12-002
titre: Modbus - fonctionnement et trames
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/Modbus
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "MODBUS Application Protocol Specification"
    organisme: Modbus Organization
    version: "V1.1b3"
    date: 2012-04-26
    url: https://www.modbus.org/file/secure/modbusprotocolspecification.pdf
  - titre: "MODBUS Messaging on TCP/IP Implementation Guide"
    organisme: Modbus Organization
    version: "V1.0b"
    date: 2006-10-24
    url: https://www.modbus.org/file/secure/messagingimplementationguide.pdf
  - titre: "MODBUS over Serial Line Specification and Implementation Guide"
    organisme: Modbus Organization
    version: "V1.02"
    date: 2006-12-20
    url: https://www.modbus.org/file/secure/modbusoverserial.pdf
  - titre: "Display Filter Reference - Modbus"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-26
    url: https://www.wireshark.org/docs/dfref/m/modbus.html
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Modbus : fonctionnement et trames

## L'essentiel en 3 lignes
- Modbus est un dialogue **question-réponse** : un client demande, un serveur (l'automate) répond. Il lit et écrit des bits et des registres de 16 bits [S1].
- Même message, deux transports : **RTU** sur liaison série, **TCP** sur le port 502 [S2].
- Il ne contient **ni identité, ni mot de passe, ni chiffrement** : qui atteint l'automate peut écrire. Voir [[Modbus_securite]].

## Fonctionnement
### Vocabulaire
| Terme | Sens |
|---|---|
| **Client** (ancien « maître ») | Pose les questions : supervision, automate principal |
| **Serveur** (ancien « esclave ») | Répond : automate, variateur, compteur. Il ne parle **jamais** le premier |
| **PDU** | Code de fonction + données : identique sur tous les transports |
| **ADU** | PDU + enveloppe du transport (adresse et CRC, ou en-tête MBAP) |

### Les quatre tables de données
| Table [S1] | Taille | Accès | Exemple |
|---|---|---|---|
| Entrées TOR (*discrete inputs*) | 1 bit | Lecture | Fin de course |
| Bobines (*coils*) | 1 bit | Lecture et écriture | Marche d'une pompe |
| Registres d'entrée (*input registers*) | 16 bits | Lecture | Température mesurée |
| Registres de maintien (*holding registers*) | 16 bits | Lecture et écriture | Consigne |

Chaque table peut compter 65 536 éléments, d'adresses 0 à 65535 [S1].

**Le piège du décalage de 1.** Dans la trame, les adresses partent de **0**, alors que le modèle de données numérote à partir de 1 : le registre 1 s'écrit adresse 0 [S1]. Beaucoup de notices ajoutent un préfixe : `40001` désigne alors le premier registre de maintien, donc **l'adresse 0** (usage courant, pas la norme). Une valeur « presque bonne » ou voisine vient souvent de là.

### Les codes de fonction utiles
| Code | Fonction | Maximum par demande [S1] | Effet |
|---|---|---|---|
| 1 | Lire des bobines | 2000 | Lecture |
| 2 | Lire des entrées TOR | 2000 | Lecture |
| 3 | Lire des registres de maintien | 125 | Lecture |
| 4 | Lire des registres d'entrée | 125 | Lecture |
| **5** | Écrire une bobine | 1 | **Écriture** |
| **6** | Écrire un registre | 1 | **Écriture** |
| **15** | Écrire plusieurs bobines | 1968 | **Écriture** |
| **16** | Écrire plusieurs registres | 123 | **Écriture** |
| 8 | Diagnostic (série) | – | Le sous-code 04 rend l'équipement **muet** |
| 43 / 14 | Identifier l'équipement | – | Marque, modèle, version |

Pour la sécurité, une seule question compte : **lecture (1 à 4) ou écriture (5, 6, 15, 16) ?**

### La trame Modbus TCP, octet par octet
Demande : « équipement 1, lis 2 registres à partir de l'adresse 0 ».
```text
00 01 │ 00 00 │ 00 06 │ 01 │ 03 │ 00 00 │ 00 02
  │       │       │      │    │     │       └ quantité : 2 registres
  │       │       │      │    │     └ adresse de départ : 0
  │       │       │      │    └ code de fonction : 3
  │       │       │      └ identifiant d'unité : 1
  │       │       └ longueur de ce qui suit : 6 octets
  │       └ protocole : toujours 0
  └ transaction : recopiée dans la réponse
```
Réponse :
```text
00 01 │ 00 00 │ 00 07 │ 01 │ 03 │ 04 │ 00 d7 │ 02 58
                                 │      │       └ registre 1 : 0x0258 = 600
                                 │      └ registre 0 : 0x00d7 = 215
                                 └ 4 octets de données
```
- Les sept premiers octets forment l'**en-tête MBAP** ; les nombres sont en **gros-boutiste** [S2].
- La trame fait au plus **260 octets** : PDU de 253 octets + 7 d'en-tête [S1].
- L'**identifiant d'unité** sert surtout derrière une passerelle TCP vers série, pour choisir l'équipement [S2].

### Interpréter une valeur
Modbus ne transporte que des mots de 16 bits. **Le sens est dans la notice, pas dans la trame.**

| Cas | Lecture |
|---|---|
| `0x00D7` = 215, échelle ×0,1 | 21,5 °C |
| `0xFFF6` = 65526 | **−10** si le registre est signé |
| Deux registres `0x41AC 0x0000` | 21,5 en virgule flottante 32 bits |
| Mêmes registres inversés `0x0000 0x41AC` | Même valeur : l'**ordre des mots** varie selon les fabricants |

### Quand l'équipement refuse
Le code de fonction revient avec **son bit de poids fort à 1** (3 devient `83`), suivi d'un code d'exception [S1] :

| Code | Nom | Que vérifier |
|---|---|---|
| 01 | Fonction non prise en charge | Mauvais code, ou droit refusé |
| 02 | Adresse inexistante | **Décalage de 1**, mauvaise table, plage trop longue |
| 03 | Valeur incorrecte | Quantité hors limite |
| 04 | Défaut de l'équipement | État de l'automate |
| 05, 06 | Acquittement, occupé | Réessayer plus tard |
| 0A, 0B | Passerelle : pas de chemin, pas de réponse | **Câble série**, adresse, vitesse derrière la passerelle |

### Modbus RTU, sur liaison série
La même demande devient `01 03 00 00 00 02 c4 0b` : adresse, PDU, puis **CRC** sur 16 bits, octet faible en premier [S3].

| Paramètre [S3] | Valeur |
|---|---|
| Adresses | 1 à 247 ; **0 = diffusion**, sans réponse |
| Séparation des trames | Silence d'au moins **3,5 caractères** |
| Au-delà de 19 200 bit/s | Temporisations fixes : 750 µs entre caractères, 1,75 ms entre trames |
| Vitesse et parité par défaut | 19 200 bit/s, parité **paire** |
| Équipements sans répéteur | 32 toujours admis |
| Longueur à 9600 bauds, câble AWG26 ou plus gros | 1000 m ; dérivations de 20 m au plus |
| Terminaison | Aux **deux extrémités**, jamais sur une dérivation |
| Polarisation | En **un seul** point du bus |

Le CRC détecte une **erreur de transmission**. N'importe qui peut le recalculer : il ne prouve ni l'origine ni l'intégrité face à un attaquant.

### Bien concevoir les échanges
- Regrouper : une lecture de 100 registres coûte bien moins que 100 lectures.
- Garder la connexion TCP ouverte plutôt que d'en ouvrir une par demande [S2].
- Sur liaison série, un seul échange à la fois : le temps de cycle **s'additionne** pour chaque équipement.

### Dépannage
| Symptôme | Cause probable |
|---|---|
| Connexion refusée | Port 502 fermé, mauvais équipement |
| Délai dépassé, connexion TCP établie | Mauvais identifiant d'unité, passerelle sans réponse |
| Exception 02 | Décalage de 1 |
| Valeurs absurdes mais stables | Ordre des mots, signe ou échelle |
| Série : silence total | D0 et D1 inversés, vitesse, parité, adresse |
| Série : erreurs intermittentes | Terminaison ou masse commune absente, deux équipements de même adresse |

### Lire une capture
| But | Filtre Wireshark [S4] |
|---|---|
| Tout Modbus | `modbus` |
| **Toutes les écritures** | `modbus.func_code in {5,6,15,16}` |
| Les refus | `modbus.exception_code` |
| Un registre précis | `modbus.regnum16 == 1` |
| Les réponses lentes | `modbus.response_time > 0.5` |

## Risques et attaques
- **Aucune authentification** : l'automate exécute toute demande bien formée, d'où qu'elle vienne.
- **Aucun chiffrement** : consignes et mesures se lisent en clair.
- **Aucune protection contre le rejeu** : une trame capturée reste valable.
- **Identification facile** : la fonction 43/14 donne marque et modèle.
- **Mise au silence** : la fonction 8, sous-code 04, coupe les réponses d'un équipement série [S1].

L'analyse détaillée, le cas FrostyGoop et les parades sont dans [[Modbus_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Limiter le port 502 aux seules adresses de la supervision (R102) | Essentiel | Recommandation | [S5] |
| Contrôle d'accès par adresse IP sur l'équipement, refus par défaut des adresses non déclarées | Essentiel | Recommandation | [S2] |
| Aucun port 502 joignable depuis Internet (R123) | Essentiel | Recommandation | [S5] |
| Tenir à jour la table des registres : adresse, unité, échelle, lecture ou écriture | Essentiel | Avis | — |
| Borner les consignes dans le programme de l'automate (R196) | Renforcé | Recommandation | [S5] |
| Filtrer les codes de fonction, ou passer à Modbus/TCP Security (R154) | Renforcé | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : tout tourne sur **une** machine Linux de test (root), avec des automates **simulés**. Ne jamais lancer ces essais vers un automate réel : une simple écriture agit sur une machine physique.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y tshark tcpdump iproute2 nftables openssl
mkdir -p ~/lab && cd ~/lab
```

Objectif : construire les trames **à la main**, sans bibliothèque, et les retrouver dans la capture.

**`automate.py`**
```python
import socket, struct, threading
registres = [215, 600, 0, 1] + [0] * 96        # 0 : température x10, 1 : consigne x10
def echange(c):
    with c:
        while (e := c.recv(7, socket.MSG_WAITALL)) and len(e) == 7:
            trans, proto, lg, unite = struct.unpack(">HHHB", e)
            pdu = c.recv(lg - 1, socket.MSG_WAITALL); f = pdu[0]
            a, n = struct.unpack(">HH", pdu[1:5])
            if f not in (3, 6): r = bytes([f | 0x80, 1])                       # fonction inconnue
            elif a + (n if f == 3 else 1) > 100: r = bytes([f | 0x80, 2])      # adresse hors plage
            elif f == 3: r = struct.pack(f">BB{n}H", 3, 2 * n, *registres[a:a + n])
            else: registres[a] = n; r = pdu
            c.sendall(struct.pack(">HHHB", trans, 0, len(r) + 1, unite) + r)
s = socket.create_server(("127.0.0.1", 502))
while True: threading.Thread(target=echange, args=(s.accept()[0],), daemon=True).start()
```

**`client.py`**
```python
import socket, struct, sys
def demande(pdu, port=502, unite=1, trans=1, s=None):
    s = s or socket.create_connection(("127.0.0.1", port), 3)
    trame = struct.pack(">HHHB", trans, 0, len(pdu) + 1, unite) + pdu
    s.sendall(trame); r = s.recv(260); s.close()
    print("demande", trame.hex(" ")); print("réponse", r.hex(" ")); return r[7:]
if __name__ == "__main__":
    r = demande(struct.pack(">BHH", 3, 0, 2)); print("registres 0 et 1 :", struct.unpack(">2H", r[2:]))
    demande(struct.pack(">BHH", 6, 1, 650))      # écrire 650 (65,0 °C) dans le registre 1
    demande(struct.pack(">BHH", 3, 500, 1))      # adresse absente
    demande(bytes([0x2B, 0x0E, 1, 0, 0]))        # fonction non prise en charge
```

```bash
python3 automate.py & sleep 1
tcpdump -i lo -w modbus.pcap tcp port 502 2>/dev/null & sleep 1
python3 client.py; sleep 1; kill %2; sleep 1
tshark -r modbus.pcap -Y modbus -T fields -e modbus.func_code -e modbus.reference_num \
  -e modbus.regnum16 -e modbus.regval_uint16 -e modbus.exception_code -E header=y 2>/dev/null
kill %1
```
**Résultat obtenu lors de l'essai**
```text
registres 0 et 1 : (215, 600)
demande 00 01 00 00 00 06 01 06 00 01 02 8a     écriture de 650 : la réponse est un écho
réponse 00 01 00 00 00 06 01 06 00 01 02 8a
réponse 00 01 00 00 00 03 01 83 02              adresse 500 absente : exception 02
réponse 00 01 00 00 00 03 01 ab 01              fonction 43 absente : exception 01
```
**Questions**
1. Dans `83 02`, d'où vient le `83` ?
2. La consigne est passée de 60,0 à 65,0 °C. Quelle information d'identité l'automate a-t-il demandée ?
3. Modifiez le client pour lire le registre « 40002 » de la notice. Quelle adresse mettre ?
4. Écrivez le filtre Wireshark qui n'affiche que l'écriture.

*Réponses :* 1. `03` avec le bit de poids fort à 1. 2. Aucune. 3. L'adresse 1. 4. `modbus.func_code == 6`.

## Fiches liées
- [[Modbus_securite]]
- [[Comparatif_des_protocoles_OT]]
- [[Modele_OSI_et_TCP_IP]]
- [[Ports_et_protocoles_courants]]
- [[IEC_62443_industriel]]
- [[Wireshark_Modbus]]

## Sources
- [S1] *MODBUS Application Protocol Specification*, Modbus Organization, version V1.1b3, 2012-04-26 — https://www.modbus.org/file/secure/modbusprotocolspecification.pdf
- [S2] *MODBUS Messaging on TCP/IP Implementation Guide*, Modbus Organization, version V1.0b, 2006-10-24 — https://www.modbus.org/file/secure/messagingimplementationguide.pdf
- [S3] *MODBUS over Serial Line Specification and Implementation Guide*, Modbus Organization, version V1.02, 2006-12-20 — https://www.modbus.org/file/secure/modbusoverserial.pdf
- [S4] *Display Filter Reference: Modbus*, Wireshark, version page consultée, 2026-12-26 — https://www.wireshark.org/docs/dfref/m/modbus.html
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
