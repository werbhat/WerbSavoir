---
id: SAV-12-006
titre: OPC UA - fonctionnement et modèle de données
domaine: 12_Protocoles_OT
sous_domaine: Supervision_et_echanges/OPC_UA
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "OPC UA Part 1 - Overview and Concepts"
    organisme: OPC Foundation
    version: "1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/Core/Part1/v105/docs/5
  - titre: "Practical Security Recommendations for building OPC UA Applications"
    organisme: OPC Foundation
    version: "3"
    date: 2018-06
    url: https://opcfoundation.org/wp-content/uploads/2017/11/OPC-UA-Security-Advise-EN.pdf
  - titre: "Service Name and Transport Protocol Port Number Registry"
    organisme: IANA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
  - titre: "APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OPC UA : fonctionnement et modèle de données

## L'essentiel en 3 lignes
- OPC UA fait dialoguer automates, supervision et informatique, **sans dépendre du fabricant** ni de Windows.
- Le serveur ne publie pas des registres mais un **arbre d'objets** décrits : nom, type, unité, droits [S1].
- Port TCP **4840** par défaut [S3]. La sécurité est **prévue** par le protocole, mais elle doit être **activée** : voir [[OPC_UA_securite]].

## Fonctionnement
### Ce qu'il apporte
| | Modbus | OPC UA |
|---|---|---|
| Donnée | Registre 40001 | `Four / Temperature`, type Double |
| Découverte | Notice papier | Parcours de l'arbre par le client |
| Mise à jour | Le client redemande sans cesse | Le serveur **notifie** les changements |
| Identité, chiffrement | Aucun | Certificats, signature, chiffrement, comptes |
| Prix à payer | Très léger | Plus lourd : certificats, processeur, configuration |

### Client, serveur et PubSub
- **Client-serveur** : une session entre deux applications, le cas courant.
- **PubSub** : un émetteur publie, plusieurs récepteurs écoutent [S1]. Utile pour de nombreux destinataires ; la sécurité s'y gère autrement (clés de groupe).

### L'espace d'adressage
Tout est **nœud**, relié par des références [S1] :
```text
Objects
└── Four                     objet
    ├── Temperature          variable, lecture seule   ns=2;i=2
    ├── Consigne             variable, modifiable      ns=2;i=3
    └── Arreter()            méthode : une action, avec paramètres
```
| Classe de nœud | Rôle |
|---|---|
| Objet | Regrouper |
| Variable | Porter une valeur, avec qualité et horodatage |
| Méthode | Déclencher une action |
| Type | Modèle réutilisable (« une pompe a toujours ces variables ») |
| Vue | Sous-ensemble de l'arbre montré à certains clients |

### L'identifiant d'un nœud
`ns=2;i=3` ou `ns=3;s=Four.Consigne`

| Partie | Sens |
|---|---|
| `ns` | Numéro d'**espace de noms** : 0 est réservé à la norme, les autres dépendent du serveur |
| `i=`, `s=`, `g=`, `b=` | Identifiant numérique, texte, GUID ou binaire |

**Piège :** le numéro `ns` peut **changer** après une mise à jour du serveur. Un client robuste demande le numéro à partir de l'adresse de l'espace de noms (`http://…`) au lieu de l'écrire en dur : l'exercice le fait.

### Une valeur n'est jamais seule
| Champ | Exemple | À quoi il sert |
|---|---|---|
| Valeur | 21,5 | |
| **Code d'état** | `Good`, `Uncertain`, `Bad` | Une valeur `Bad` ne doit **pas** être utilisée |
| Horodatage source | 14:32:49.120 | Moment de la mesure |
| Horodatage serveur | 14:32:49.180 | Moment de la réception |

Une supervision qui affiche 21,5 sans montrer que l'état est `Bad` trompe l'opérateur (avis).

### Les étapes d'une connexion
```text
Client                                         Serveur (4840)
  │ ── Hello / Acknowledge ─────────────────────▶ │  tailles de tampon
  │ ── OpenSecureChannel ───────────────────────▶ │  certificats des APPLICATIONS, clés
  │ ── CreateSession, ActivateSession ──────────▶ │  identité de l'UTILISATEUR
  │ ── Browse, Read, Write, Call ───────────────▶ │
  │ ── CreateSubscription, Publish ─────────────▶ │  notifications
  │ ── CloseSession, CloseSecureChannel ────────▶ │
```
**Deux identités différentes :** l'application (canal) et la personne (session). Un poste autorisé ne donne pas les droits à n'importe qui.

### Points d'accès (*endpoints*)
Un même serveur peut proposer plusieurs combinaisons ; le client choisit :

| Point d'accès | Mode | Politique | Identité |
|---|---|---|---|
| 1 | `None` | `None` | Anonyme |
| 2 | `Sign` | `Basic256Sha256` | Compte |
| 3 | `SignAndEncrypt` | `Aes256_Sha256_RsaPss` | Compte ou certificat |

**Le plus faible des points d'accès proposés fait la sécurité du serveur.**

### Abonnement ou lecture répétée ?
| Réglage | Sens | Conseil (avis) |
|---|---|---|
| Intervalle d'échantillonnage | Fréquence de contrôle par le serveur | Adapté au procédé : 1 s suffit pour une température |
| Intervalle de publication | Fréquence d'envoi au client | Supérieur ou égal à l'échantillonnage |
| Bande morte | Variation minimale signalée | Évite le bruit de mesure |
| File d'attente | Valeurs gardées entre deux envois | Plus de 1 si aucune valeur ne doit être perdue |

### Dépannage
| Message | Cause probable |
|---|---|
| Connexion impossible après la découverte | Le serveur annonce un **nom de machine** que le client ne sait pas résoudre |
| `BadSecurityPolicyRejected` | Politique demandée absente des points d'accès |
| `BadCertificateUntrusted` | Certificat du client pas encore accepté |
| `BadCertificateUriInvalid` | L'URI de l'application diffère de celle du certificat |
| `BadCertificateTimeInvalid` | Certificat expiré, ou **horloge fausse** : voir [[NTP_synchronisation_horaire]] |
| `BadNotWritable` | Variable en lecture seule |
| `BadNodeIdUnknown` | Numéro `ns` changé |
| `BadTooManySessions` | Clients qui ne ferment pas leur session |

## Risques et attaques
- **Mode `None`** : aucune protection, avertit l'OPC Foundation [S2]. Tout circule en clair et n'importe qui peut se connecter.
- **Accès anonyme** avec droit d'écriture : équivaut à Modbus.
- **Arbre trop bavard** : le parcours donne à un attaquant le plan du procédé, en clair et bien nommé.
- **Outil d'attaque dédié** : l'alerte AA22-103A décrit un module qui cherche des serveurs OPC UA, essaie des identifiants par défaut ou volés et peut écrire des variables [S4].
- **Concentrateur** : un serveur OPC UA relié à dix automates donne accès aux dix.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun point d'accès en mode `None` hors essai | Essentiel | Recommandation | [S2] |
| Accès anonyme supprimé, ou limité à des données sans importance | Essentiel | Recommandation | [S2] |
| Variables en lecture seule par défaut, écriture accordée une par une | Essentiel | Avis | — |
| Port 4840 limité aux clients connus (R102) | Essentiel | Recommandation | [S5] |
| Préférer OPC UA à un protocole non sécurisé pour les échanges entre systèmes (R155) | Renforcé | Recommandation | [S5] |
| Afficher et exploiter le code d'état des valeurs | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark tcpdump
python3 -m venv /opt/ot && /opt/ot/bin/pip install asyncua
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Objectif : créer un petit serveur, parcourir l'arbre, écrire, s'abonner, puis constater que **tout est lisible**.

**`serveur.py`**
```python
import asyncio, sys
from asyncua import Server, ua
async def main():
    s = Server(); await s.init()
    s.set_endpoint("opc.tcp://127.0.0.1:4840/four")
    s.set_security_policy([ua.SecurityPolicyType.NoSecurity])
    ns = await s.register_namespace("http://lab.local/four")
    four = await s.nodes.objects.add_object(ns, "Four")
    temp = await four.add_variable(ns, "Temperature", 21.5)
    cons = await four.add_variable(ns, "Consigne", 60.0); await cons.set_writable()
    async with s:
        for i in range(40):
            await asyncio.sleep(0.5); await temp.write_value(21.5 + i % 5 / 10)
asyncio.run(main())
```

**`client.py`**
```python
import asyncio
from asyncua import Client
class Abonne:
    def datachange_notification(self, noeud, valeur, donnees): print("notification", noeud, round(valeur, 1))
async def main():
    async with Client("opc.tcp://127.0.0.1:4840/four") as c:
        ns = await c.get_namespace_index("http://lab.local/four")
        four = await c.nodes.objects.get_child_from_string(f"{ns}:Four")
        for n in await four.get_children(): print((await n.read_browse_name()).Name, n.nodeid.to_string(), await n.read_value())
        cons = await four.get_child_from_string(f"{ns}:Consigne"); await cons.write_value(65.0); print("consigne", await cons.read_value())
        temp = await four.get_child_from_string(f"{ns}:Temperature")
        try: await temp.write_value(99.0)
        except Exception as e: print("écriture de la mesure :", type(e).__name__)
        ab = await c.create_subscription(500, Abonne()); await ab.subscribe_data_change(temp); await asyncio.sleep(1.6); await ab.delete()
asyncio.run(main())
```

```bash
python3 serveur.py 2>/dev/null & sleep 3
tcpdump -i lo -w opcua.pcap tcp port 4840 2>/dev/null & sleep 1
python3 client.py; sleep 1; kill %2; sleep 1
tshark -r opcua.pcap -Y opcua 2>/dev/null | head -20
kill %1
```
**Résultat obtenu lors de l'essai**
```text
Temperature ns=2;i=2 21.6
Consigne ns=2;i=3 60.0
consigne 65.0
écriture de la mesure : BadNotWritable
notification ns=2;i=2 21.7
notification ns=2;i=2 21.8
```
**Questions**
1. Le client a-t-il demandé la température en boucle ? D'où viennent les notifications ?
2. Pourquoi demander `get_namespace_index` au lieu d'écrire `ns=2` ?
3. Dans la capture, retrouvez `WriteRequest`. Que voyez-vous de la valeur ?

*Réponses :* 1. Non, le serveur notifie l'abonné. 2. Le numéro peut changer. 3. Elle est lisible : le mode est `None`.

*Le serveur de démonstration est volontairement en mode `None` : ne jamais le reprendre tel quel.*

## Fiches liées
- [[OPC_UA_securite]]
- [[Comparatif_des_protocoles_OT]]
- [[Modbus_fonctionnement]]
- [[Certificats_en_environnement_industriel]]
- [[NTP_synchronisation_horaire]]
- [[Wireshark_OPC_UA]]

## Sources
- [S1] *OPC UA Part 1 - Overview and Concepts*, OPC Foundation, version 1.05, 2026-12-26 — https://reference.opcfoundation.org/Core/Part1/v105/docs/5
- [S2] *Practical Security Recommendations for building OPC UA Applications*, OPC Foundation, version 3, 2018-06 — https://opcfoundation.org/wp-content/uploads/2017/11/OPC-UA-Security-Advise-EN.pdf
- [S3] *Service Name and Transport Protocol Port Number Registry*, IANA, version page consultée, 2026-12-26 — https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.csv
- [S4] *APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
