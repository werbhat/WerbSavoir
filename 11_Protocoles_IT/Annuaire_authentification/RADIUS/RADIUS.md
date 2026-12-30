---
id: SAV-11-014
titre: RADIUS
domaine: 11_Protocoles_IT
sous_domaine: Annuaire_authentification/RADIUS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 2865 - Remote Authentication Dial In User Service (RADIUS)"
    organisme: IETF
    version: "RFC 2865"
    date: 2000-06
    url: https://www.rfc-editor.org/rfc/rfc2865.txt
  - titre: "RFC 2866 - RADIUS Accounting"
    organisme: IETF
    version: "RFC 2866"
    date: 2000-06
    url: https://www.rfc-editor.org/rfc/rfc2866.txt
  - titre: "RFC 3579 - RADIUS Support For Extensible Authentication Protocol (EAP)"
    organisme: IETF
    version: "RFC 3579"
    date: 2003-09
    url: https://www.rfc-editor.org/rfc/rfc3579.txt
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "RFC 6614 - Transport Layer Security (TLS) Encryption for RADIUS"
    organisme: IETF
    version: "RFC 6614"
    date: 2012-05
    url: https://www.rfc-editor.org/rfc/rfc6614.txt
  - titre: "Blast-RADIUS"
    organisme: Goldberg, Haller, Heninger, Milano, Shumow, Stevens, Suhl
    version: "2024"
    date: 2026-12-26
    url: https://www.blastradius.fail/
  - titre: "FreeRADIUS - Security notifications"
    organisme: FreeRADIUS
    version: "page consultée"
    date: 2026-12-26
    url: https://www.freeradius.org/security/
  - titre: "RFC 9765 - RADIUS/1.1 - Leveraging ALPN to Remove MD5"
    organisme: IETF
    version: "RFC 9765"
    date: 2025-04
    url: https://www.rfc-editor.org/rfc/rfc9765.txt
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# RADIUS

## L'essentiel en 3 lignes
- RADIUS centralise l'**accès au réseau** : Wi-Fi d'entreprise, prises 802.1X, VPN.
- Il date d'avant la cryptographie moderne : seul le mot de passe est masqué, avec **MD5**.
- Depuis l'attaque **Blast-RADIUS** (2024), exiger l'attribut *Message-Authenticator*, puis passer à **RADIUS sur TLS**.

## Fonctionnement
### Les trois acteurs
```text
[Poste] ──802.1X ou VPN──► [Commutateur, borne, pare-feu] ──RADIUS──► [Serveur RADIUS] ──► [Annuaire]
 demandeur                   client RADIUS (NAS)                         décide
```
Le poste ne parle **pas** RADIUS. Le « client RADIUS » est l'équipement réseau.

### AAA
| Lettre | Question | Port [S4] |
|---|---|---|
| *Authentication* | Qui êtes-vous ? | UDP 1812 |
| *Authorization* | Quels droits, quel VLAN ? | UDP 1812, **dans la même réponse** |
| *Accounting* | Qu'avez-vous fait, combien de temps ? | UDP 1813 [S2] |

D'anciens équipements emploient 1645 et 1646. RADIUS sur TLS (*RadSec*) : **TCP 2083** [S5].

### Les messages
| Message [S1] | Sens |
|---|---|
| `Access-Request` | Demande |
| `Access-Accept` | Oui, avec des attributs |
| `Access-Reject` | Non |
| `Access-Challenge` | Continuez : EAP, second facteur |

### Attributs courants
| N° | Nom | Emploi |
|---|---|---|
| 1 | `User-Name` | Identité |
| 2 | `User-Password` | Masqué, pas chiffré |
| 4 / 32 | `NAS-IP-Address` / `NAS-Identifier` | Quel équipement |
| 26 | `Vendor-Specific` | Attributs du fabricant |
| 31 | `Calling-Station-Id` | Adresse MAC du poste |
| 64, 65, 81 | `Tunnel-*` | **VLAN attribué** |
| 79 | `EAP-Message` | Transport de 802.1X |
| **80** | `Message-Authenticator` [S3] | Signature du message |

### Que protège le secret partagé ?
| Élément | Protégé ? |
|---|---|
| Mot de passe | Masqué par MD5 et le secret |
| Nom, adresse MAC, VLAN | **Non**, en clair |
| Réponse | Empreinte MD5 : **attaquable** [S6] |
| Avec *Message-Authenticator* | Oui, demande et réponse |
| Avec TLS | **Tout** |

Un secret court se devine **hors ligne** à partir d'une capture : 24 caractères aléatoires au moins, **différent par équipement**.

### Quelle méthode EAP ?
| Méthode | Preuve | Avis |
|---|---|---|
| **EAP-TLS** | Certificat des deux côtés | **La meilleure** |
| PEAP, EAP-TTLS | Mot de passe dans un tunnel TLS | Correct **si** le poste vérifie le certificat du serveur |
| EAP-MD5 | Mot de passe, sans tunnel | À supprimer |
| MAB (adresse MAC) | Aucune preuve réelle | Imprimantes, VLAN très limité |

Le piège classique : un poste qui accepte n'importe quel certificat donne son mot de passe à une **fausse borne**. Imposer autorité et nom du serveur par stratégie. Voir [[Wi_Fi_WPA2_WPA3_802_1X]].

### FreeRADIUS : où est quoi
| Fichier | Contenu |
|---|---|
| `clients.conf` | Équipements autorisés, secrets |
| `mods-enabled/` | Annuaire, EAP, fichiers |
| `sites-enabled/default` | Étapes du traitement |
| `mods-config/files/authorize` | Comptes de test |

| Commande | Usage |
|---|---|
| `freeradius -XC` | Contrôler la configuration |
| `freeradius -X` | Suivre **tout** en direct : le meilleur outil de diagnostic |
| `radtest` ou `radclient` | Simuler une demande |

### Diagnostic
| Symptôme | Piste |
|---|---|
| Aucune réponse | Adresse absente de `clients.conf`, **secret faux** : le serveur se tait |
| Refus | Mot de passe, règle, groupe |
| Accepté, mais mauvais VLAN | Attributs `Tunnel-*`, VLAN absent du commutateur |
| Échec EAP soudain pour tous | **Certificat du serveur expiré** |
| Lent | Serveur principal injoignable, délai avant le secours |

## Risques et attaques
### Blast-RADIUS
| Point [S6] | Détail |
|---|---|
| Qui | Un attaquant placé **entre** l'équipement et le serveur |
| Quoi | Il transforme un **refus en acceptation**, et ajoute des attributs |
| Comment | Collision MD5 sur la réponse |
| Concerné | Toute authentification **sans EAP**, sur UDP |
| Ne permet pas | De lire le mot de passe |

| Correction [S6] | Terme |
|---|---|
| *Message-Authenticator* envoyé **et exigé**, dans les deux sens | Immédiat |
| Mise à jour des serveurs, puis des équipements | Immédiat |
| RADIUS dans un tunnel chiffré | Long terme |

**Le mode automatique de FreeRADIUS n'est pas une cible finale** : la configuration livrée précise que le réglage doit être passé à `yes` à la main pour être définitif.

| Autre risque | Parade |
|---|---|
| Secret unique partout | Un par équipement |
| Serveur unique en panne : plus de réseau | Deux serveurs, comportement de secours défini |
| MAB : adresse MAC copiée | VLAN restreint, profil surveillé |
| Commutateur volé | Changer **son** secret |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S9] |
| *Message-Authenticator* exigé des deux côtés | Essentiel | Recommandation | [S6] |
| Serveurs et équipements à jour contre Blast-RADIUS | Essentiel | Recommandation | [S6] [S7] |
| Secret long, aléatoire et différent par équipement | Essentiel | Avis | — |
| EAP-TLS pour les postes gérés | Renforcé | Avis | — |
| RADIUS sur TLS hors réseau maîtrisé, puis partout | Renforcé | Recommandation | [S6] [S5] |
| RADIUS/1.1, sans MD5, quand il sera disponible | Élevé | Avis | [S8] |
| Journaux d'accès centralisés, refus en série signalés | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y freeradius freeradius-utils tshark tcpdump python3
mkdir -p ~/lab && cd ~/lab
```

```bash
C=/etc/freeradius/3.0
cat > $C/clients.conf <<'EOF'
client commutateur {
  ipaddr = 127.0.0.1
  secret = Secret-long-du-lab-2026
  require_message_authenticator = yes
  shortname = sw-01
}
EOF
cat > $C/mods-config/files/authorize <<'EOF'
alice  Cleartext-Password := "Mot-de-passe-lab"
       Tunnel-Type = VLAN, Tunnel-Medium-Type = IEEE-802, Tunnel-Private-Group-Id = "20"
bao    Cleartext-Password := "Autre-mot-de-passe", Auth-Type := Reject
EOF
freeradius -X > serveur.log 2>&1 & sleep 3
tcpdump -i lo -w r.pcap -U udp port 1812 2>/dev/null & sleep 1
t() { radclient -t 2 -r 1 -x 127.0.0.1:1812 auth "${1:-Secret-long-du-lab-2026}" 2>&1 | grep -E "^Received|Tunnel-Private|No reply|incorrect" | sed 's/ from.*//'; }
R='NAS-Identifier = "sw-01", Calling-Station-Id = "02-00-00-00-00-10"'
echo "== 1. Compte valable";   echo "User-Name = alice, User-Password = Mot-de-passe-lab, $R, Message-Authenticator = 0x00" | t
echo "== 2. Mauvais mot de passe"; echo "User-Name = alice, User-Password = faux, $R, Message-Authenticator = 0x00" | t
echo "== 3. Secret partagé faux"; echo "User-Name = alice, User-Password = Mot-de-passe-lab, $R, Message-Authenticator = 0x00" | t mauvais-secret
echo "== 4. Sans Message-Authenticator"
python3 - <<'EOF'
import hashlib, os, socket, struct
s = b"Secret-long-du-lab-2026"; a = os.urandom(16); m = b"Mot-de-passe-lab".ljust(16, b"\0"); at = lambda t, v: bytes([t, len(v) + 2]) + v
c = at(1, b"alice") + at(2, bytes(x ^ y for x, y in zip(m, hashlib.md5(s + a).digest()))) + at(32, b"sw-01")
k = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); k.settimeout(2); k.sendto(struct.pack(">BBH", 1, 7, 20 + len(c)) + a + c, ("127.0.0.1", 1812))
try: print("réponse", k.recv(999)[0])
except TimeoutError: print("aucune réponse")
EOF
grep -o "Packet does not contain required[^.]*" serveur.log | head -1
echo "== 5. Sur le réseau"; sleep 1; kill %2; tshark -n -r r.pcap -T fields -e _ws.col.info -e radius.User_Name -e radius.Calling_Station_Id 2>/dev/null | head -2
echo "avec le secret : $(tshark -n -r r.pcap -o radius.shared_secret:Secret-long-du-lab-2026 -V -c1 2>/dev/null | grep -m1 -i 'User-Password')"
```

Résultat obtenu :
```text
== 1. Compte valable
Received Access-Accept Id 185
	Tunnel-Private-Group-Id:0 = "20"
== 2. Mauvais mot de passe
Received Access-Reject Id 15
== 3. Secret partagé faux
(0) No reply
== 4. Sans Message-Authenticator
aucune réponse
Packet does not contain required Message-Authenticator attribute
== 5. Sur le réseau
Access-Request id=185	alice	02-00-00-00-00-10
Access-Accept id=185		
avec le secret :         AVP: t=User-Password(2) l=18 val=Decrypted: Mot-de-passe-lab
```

**Questions**
1. Pourquoi les essais 3 et 4 restent-ils sans réponse, et non « refusés » ?
2. Que lit un écouteur **sans** le secret ?
3. Le mot de passe est retrouvé avec le secret. Quelle conclusion ?

*Réponses :* 1. Le serveur ne répond pas à une demande qu'il ne peut pas authentifier. 2. Le nom et l'adresse MAC. 3. Le secret partagé vaut tous les mots de passe qui passent.

## Fiches liées
- [[TACACS]]
- [[Wi_Fi_WPA2_WPA3_802_1X]]
- [[VLAN_et_trunk_802_1Q]]
- [[LDAP_fonctionnement]]
- [[Fonctions_de_hachage]]

## Sources
- [S1] *RFC 2865 - Remote Authentication Dial In User Service (RADIUS)*, IETF, version RFC 2865, 2000-06 — https://www.rfc-editor.org/rfc/rfc2865.txt
- [S2] *RFC 2866 - RADIUS Accounting*, IETF, version RFC 2866, 2000-06 — https://www.rfc-editor.org/rfc/rfc2866.txt
- [S3] *RFC 3579 - RADIUS Support For Extensible Authentication Protocol (EAP)*, IETF, version RFC 3579, 2003-09 — https://www.rfc-editor.org/rfc/rfc3579.txt
- [S4] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S5] *RFC 6614 - Transport Layer Security (TLS) Encryption for RADIUS*, IETF, version RFC 6614, 2012-05 — https://www.rfc-editor.org/rfc/rfc6614.txt
- [S6] *Blast-RADIUS*, Goldberg, Haller, Heninger, Milano, Shumow, Stevens, Suhl, version 2024, 2026-12-26 — https://www.blastradius.fail/
- [S7] *FreeRADIUS - Security notifications*, FreeRADIUS, version page consultée, 2026-12-26 — https://www.freeradius.org/security/
- [S8] *RFC 9765 - RADIUS/1.1: Leveraging ALPN to Remove MD5*, IETF, version RFC 9765, 2025-04 — https://www.rfc-editor.org/rfc/rfc9765.txt
- [S9] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
