---
id: SAV-11-006
titre: OSPF
domaine: 11_Protocoles_IT
sous_domaine: Reseau_et_routage/OSPF
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 2328 - OSPF Version 2"
    organisme: IETF
    version: "STD 54"
    date: 1998-04
    url: https://www.rfc-editor.org/rfc/rfc2328.txt
  - titre: "RFC 5709 - OSPFv2 HMAC-SHA Cryptographic Authentication"
    organisme: IETF
    version: "RFC 5709"
    date: 2009-10
    url: https://www.rfc-editor.org/rfc/rfc5709.txt
  - titre: "RFC 7474 - Security Extension for OSPFv2 When Using Manual Key Management"
    organisme: IETF
    version: "RFC 7474"
    date: 2015-04
    url: https://www.rfc-editor.org/rfc/rfc7474.txt
  - titre: "RFC 5340 - OSPF for IPv6"
    organisme: IETF
    version: "RFC 5340"
    date: 2008-07
    url: https://www.rfc-editor.org/rfc/rfc5340.txt
  - titre: "OSPFv2 - documentation FRRouting"
    organisme: FRRouting
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.frrouting.org/en/latest/ospfd.html
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OSPF

## L'essentiel en 3 lignes
- OSPF permet aux routeurs d'**une même organisation** de se partager la carte du réseau et de contourner une panne en quelques secondes.
- Un faux routeur accepté peut **détourner tout le trafic** : authentifier les voisins, et rendre passives les interfaces vers les postes.
- Employer HMAC-SHA-256 ; ni « sans authentification », ni mot de passe simple, ni MD5.

## Fonctionnement
### Le principe en quatre temps
1. Chaque routeur dit bonjour à ses voisins (*Hello*).
2. Deux voisins comparent puis complètent leur base (*Full*).
3. Tous possèdent **la même carte** de la zone.
4. Chacun calcule les chemins les plus courts, selon le **coût**.

### Repères
| Point | Valeur |
|---|---|
| Transport | Directement sur IP, **protocole 89** [S1] : ni TCP, ni UDP |
| Adresses de groupe | 224.0.0.5 (tous les routeurs), 224.0.0.6 (désignés) |
| *Hello* / *Dead* | 10 s donné en exemple, et environ 4 fois plus [S1] |
| IPv4 / IPv6 | OSPFv2 [S1] / OSPFv3 [S4] |
| Zone centrale | **0**, dite *backbone* [S1] |

### Les cinq messages
| Type | Nom | Rôle |
|---|---|---|
| 1 | *Hello* | Découvrir, vérifier que le voisin vit |
| 2 | *DB Description* | Sommaire de la base |
| 3 | *LS Request* | « Il me manque ceci » |
| 4 | *LS Update* | Les informations |
| 5 | *LS Ack* | Reçu |

### États d'un voisinage
```text
Down → Init → 2-Way → ExStart → Exchange → Loading → Full
              │         └ bloqué ici : MTU différent
              └ normal entre deux routeurs non désignés
```

### Zones
```text
        Zone 0 (centrale)
   [R1]────[R2]────[R3]
    │                │
 Zone 1           Zone 2      toute zone touche la zone 0
```
Une seule zone suffit pour un réseau moyen. Découper sert à limiter les calculs et la propagation d'une instabilité.

### Configuration FRRouting, commentée
| Ligne [S5] | Rôle |
|---|---|
| `ip ospf area 0` | Active OSPF sur l'interface |
| `ip ospf passive` | Annonce le réseau **sans** parler OSPF dessus |
| `ip ospf network point-to-point` | Lien entre deux routeurs : pas de désigné |
| `ip ospf authentication key-chain OSPF` | Authentification par trousseau |
| `cryptographic-algorithm hmac-sha-256` | Algorithme |
| `ospf router-id 1.1.1.1` | Identifiant fixe, **unique** |

### Authentification

**Légende** : ✅ conseillé · ⚠️ ancien · ❌ à refuser

| Type | Valeur | Avis |
|---|---|---|
| Aucune | 0 | ❌ Non |
| Mot de passe simple | 1 | ❌ **Non** : lisible dans chaque message |
| Cryptographique, MD5 | 2 | ⚠️ Ancien |
| Cryptographique, **HMAC-SHA** | 2 | ✅ **Oui** [S2] |

La RFC 7474 renforce la protection contre le rejeu avec des clés posées à la main [S3]. OSPF authentifie mais **ne chiffre pas** : la carte du réseau reste lisible sur le lien.

**Changer une clé sans coupure** : ajouter la nouvelle clé avec un nouveau numéro des deux côtés, vérifier, puis retirer l'ancienne.

### Commandes
| Besoin | FRR, IOS |
|---|---|
| Voisins | `show ip ospf neighbor` |
| Réglages d'une interface | `show ip ospf interface e1` |
| Routes apprises | `show ip route ospf` |
| La carte | `show ip ospf database` |

### Pas de voisin ? Liste de contrôle
| À comparer des deux côtés | Doit être |
|---|---|
| Sous-réseau et masque | Identique |
| Zone | Identique |
| *Hello* et *Dead* | Identiques |
| Authentification, numéro de clé | Identiques |
| MTU | Identique |
| `router-id` | **Différent** |
| Interface passive | Non |
| Pare-feu | Protocole 89 autorisé |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Faux voisin** qui annonce de meilleures routes | Interface OSPF ouverte sur un réseau de postes | Passif, authentification |
| Lecture de la carte | Écoute sur le lien | Liens réservés aux routeurs |
| Voisinage coupé | Messages falsifiés | HMAC, filtrage |
| Rejeu | Ancienne clé manuelle | RFC 7474, rotation |
| Erreur humaine : route par défaut annoncée | Aucun filtre | Filtrage à la redistribution |

**Règle simple** : aucun poste de travail ne doit **jamais** recevoir un *Hello*. En voir un dans une capture sur un port utilisateur est une anomalie de configuration.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Réseau d'administration cloisonné (mesure 28) | Essentiel | Recommandation | [S6] |
| Interfaces passives par défaut, activées une à une | Essentiel | Avis | [S5] |
| Authentification HMAC-SHA-256 sur tous les liens | Renforcé | Avis | [S2] |
| Clés différentes par lien ou par zone, renouvelées | Renforcé | Avis | — |
| Filtrage des routes redistribuées | Renforcé | Avis | — |
| Alerte sur tout changement de voisin | Renforcé | Avis | — |
| Configuration sauvegardée et comparée (mesure 37 pour les sauvegardes) | Essentiel | Recommandation | [S6] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y frr tcpdump tshark iproute2 iputils-ping
mkdir -p ~/lab && cd ~/lab
```

**`ospf.sh`**
```bash
# Deux routeurs FRR dans deux espaces réseau, avec clé HMAC-SHA-256
D=/usr/lib/frr; for r in r1 r2; do ip netns add $r; ip -n $r link set lo up; mkdir -p /etc/frr/$r /var/run/frr/$r; touch /etc/frr/$r/vtysh.conf; done
ip link add e1 netns r1 type veth peer name e2 netns r2
ip -n r1 addr add 10.0.12.1/30 dev e1; ip -n r1 link set e1 up; ip -n r1 addr add 192.168.1.1/24 dev lo
ip -n r2 addr add 10.0.12.2/30 dev e2; ip -n r2 link set e2 up; ip -n r2 addr add 192.168.2.1/24 dev lo
conf() { cat > /etc/frr/$1/frr.conf <<EOF
hostname $1
key chain OSPF
 key 1
  key-string $4
  cryptographic-algorithm hmac-sha-256
interface $2
 ip ospf area 0
 ip ospf network point-to-point
 ip ospf authentication key-chain OSPF
 ip ospf hello-interval 1
 ip ospf dead-interval 4
interface lo
 ip ospf area 0
 ip ospf passive
router ospf
 ospf router-id $3
EOF
}
conf r1 e1 1.1.1.1 "Cle-de-lab-1"; conf r2 e2 2.2.2.2 "${1:-Cle-de-lab-1}"
chown -R frr:frr /etc/frr /var/run/frr
for r in r1 r2; do for d in mgmtd zebra ospfd; do [ -x $D/$d ] && ip netns exec $r $D/$d -N $r -d -A 127.0.0.1 2>/dev/null; done; sleep 1; vtysh -N $r -b >/dev/null 2>&1; done
```

```bash
echo "== 1. Même clé des deux côtés"
bash ospf.sh
ip netns exec r1 tcpdump -i e1 -w o.pcap -U proto ospf 2>/dev/null & sleep 9
vtysh -N r1 -c "show ip ospf neighbor" | awk 'NF {print $1, $3, $6}'
vtysh -N r1 -c "show ip route ospf" | grep "^O>"
ip netns exec r1 ping -c1 -W2 192.168.2.1 | sed -n 2p
sleep 1; kill %1
echo "== 2. Ce que voit un écouteur"
tshark -n -r o.pcap -T fields -e _ws.col.info 2>/dev/null | sort | uniq -c
tshark -n -r o.pcap -c1 -V 2>/dev/null | grep -E "Auth Type|Crypt Data Length"
echo "== 3. Une clé différente sur r2"
vtysh -N r2 -c "configure terminal" -c "key chain OSPF" -c "key 1" -c "key-string Autre-cle" >/dev/null
sleep 6; echo "voisins : $(vtysh -N r1 -c 'show ip ospf neighbor' | grep -c Full)"
```

Résultat obtenu :
```text
== 1. Même clé des deux côtés
Neighbor Pri Time
2.2.2.2 Full/- 10.0.12.2
O>* 192.168.2.1/32 [110/10] via 10.0.12.2, e1, weight 1, 00:00:03
64 bytes from 192.168.2.1: icmp_seq=1 ttl=64 time=0.099 ms
== 2. Ce que voit un écouteur
      5 DB Description
     20 Hello Packet
      4 LS Acknowledge
      2 LS Request
      5 LS Update
        Auth Type: Cryptographic (2)
        Auth Crypt Data Length: 32
== 3. Une clé différente sur r2
voisins : 0
```

**Questions**
1. Que lit l'écouteur malgré l'authentification ?
2. 32 octets de données cryptographiques : quelle fonction ?
3. Combien de temps après le changement de clé la route a-t-elle disparu ?

*Réponses :* 1. Tout le contenu : OSPF ne chiffre pas. 2. SHA-256. 3. Au plus tard après l'intervalle *Dead*, ici 4 secondes.

## Fiches liées
- [[BGP]]
- [[ARP_et_ICMP]]
- [[Segmentation_et_zones]]
- [[VLAN_et_trunk_802_1Q]]

## Sources
- [S1] *RFC 2328 - OSPF Version 2*, IETF, version STD 54, 1998-04 — https://www.rfc-editor.org/rfc/rfc2328.txt
- [S2] *RFC 5709 - OSPFv2 HMAC-SHA Cryptographic Authentication*, IETF, version RFC 5709, 2009-10 — https://www.rfc-editor.org/rfc/rfc5709.txt
- [S3] *RFC 7474 - Security Extension for OSPFv2 When Using Manual Key Management*, IETF, version RFC 7474, 2015-04 — https://www.rfc-editor.org/rfc/rfc7474.txt
- [S4] *RFC 5340 - OSPF for IPv6*, IETF, version RFC 5340, 2008-07 — https://www.rfc-editor.org/rfc/rfc5340.txt
- [S5] *OSPFv2 - documentation FRRouting*, FRRouting, version page consultée, 2026-12-26 — https://docs.frrouting.org/en/latest/ospfd.html
- [S6] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
