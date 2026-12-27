---
id: SAV-01-005
titre: VLAN et trunk 802.1Q
domaine: 01_Reseaux
sous_domaine: Commutation
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 2.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)"
    organisme: ANSSI
    version: "1.0"
    date: 2016-06-24
    url: https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
  - titre: "RFC 5517 - Cisco Systems' Private VLANs"
    organisme: IETF
    version: "Informational"
    date: 2010-02
    url: https://www.rfc-editor.org/rfc/rfc5517.txt
  - titre: "IEEE 802.1Q - Bridges and Bridged Networks (page de présentation)"
    organisme: IEEE
    version: "802.1Q-2022"
    date: 2022-12-22
    url: https://standards.ieee.org/ieee/802.1Q/10323/
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# VLAN et trunk 802.1Q

## L'essentiel en 3 lignes
- Un **VLAN** découpe un même commutateur en plusieurs réseaux locaux séparés.
- Un lien **trunk** transporte plusieurs VLAN en marquant chaque trame (802.1Q).
- Le VLAN sépare **logiquement** ; la sécurité vient du **filtrage entre VLAN** et d'une configuration stricte des ports.

## Fonctionnement
### Le principe
Sans VLAN, toutes les prises d'un commutateur forment un seul domaine de diffusion. Avec des VLAN, le commutateur se comporte comme plusieurs commutateurs indépendants. L'ANSSI rappelle que cette technique n'a **pas été conçue pour la sécurité**, et que le cloisonnement physique reste le plus sûr [S1].

### L'étiquette 802.1Q
Sur un trunk, 4 octets s'insèrent dans la trame Ethernet, après l'adresse source :
```text
[ MAC dest | MAC source | 0x8100 | priorité | VLAN | type | données | contrôle ]
                          └─────── étiquette 802.1Q ──────┘
```
- `0x8100` annonce une trame marquée (visible dans la capture de l'exercice).
- Le numéro va de 1 à **4094** [S2]. La norme en vigueur est l'édition 2022 [S3].
- La trame passe à 1522 octets au plus : un équipement ancien peut la refuser.

### Access, trunk et VLAN natif
| Type de port | Relié à | Trames | VLAN |
|---|---|---|---|
| **Access** | Un terminal | Non marquées | Un seul [S1] |
| **Trunk** | Commutateur, routeur, hyperviseur, borne Wi-Fi | Marquées | Liste autorisée |
| **VLAN natif** du trunk | | **Non marquées** [S1] | Toute trame sans étiquette y tombe |

Cas courant : un poste derrière un téléphone IP. Le port transporte le VLAN des postes sans étiquette et le VLAN voix marqué.

### Deux VLAN à ne pas confondre
- **VLAN par défaut** : celui des ports jamais configurés, en général le VLAN 1. Ne jamais l'utiliser (R28) [S1].
- **VLAN natif** : celui des trames non marquées d'un trunk. Le choisir différent du VLAN par défaut, sans aucun port access, identique partout (R29) [S1].

### Passer d'un VLAN à l'autre
Il faut un équipement de niveau 3. C'est là, et seulement là, que se fait le filtrage :

| Solution | Filtrage | Verdict (avis) |
|---|---|---|
| Pare-feu avec une interface par VLAN | À états, journalisé | **À préférer** entre zones de sensibilité différente |
| Commutateur de niveau 3 avec listes d'accès | Souvent sans état | Correct entre VLAN de même confiance |
| Commutateur de niveau 3 sans liste d'accès | **Aucun** | Segmentation de façade |

L'ANSSI demande de confier ce routage à un équipement de niveau 3, et de le désactiver sur les commutateurs d'accès (R31) [S1].

### Exemple de plan
| VLAN | Nom | Réseau | Peut joindre |
|---|---|---|---|
| 10 | POSTES | 10.20.0.0/24 | Serveurs : 443, 445, services AD ; Internet par mandataire |
| 20 | SERVEURS | 10.20.1.0/25 | Au cas par cas |
| 30 | VOIX | 10.20.1.128/26 | Serveur de téléphonie |
| 40 | ADMIN | 10.20.1.192/27 | Tous, ports d'administration seulement |
| 50 | INVITES | 10.20.2.0/25 | Internet **uniquement** |
| 60 | INDUSTRIEL | Bloc séparé | Rien, sauf échange par zone tampon |
| 666 | QUARANTAINE | Aucun | Rien ; ports inutilisés |
| 999 | NATIF | Aucun | Rien |

Rester sobre : l'ANSSI conseille de **limiter le nombre de VLAN** au strict nécessaire, car la complexité amène l'erreur (R24) [S1].

### Configurer, pas à pas (Cisco IOS)
```text
! VLAN de quarantaine et VLAN natif, sans adresse
vlan 666
 name QUARANTAINE
 shutdown
vlan 999
 name NATIF
! Pas de propagation automatique des VLAN (R25)
vtp mode off
!
! Port de poste : mode forcé, aucune négociation (R26)
interface range GigabitEthernet0/1 - 20
 switchport mode access
 switchport access vlan 10
 switchport nonegotiate
!
! Ports inutilisés : quarantaine ET coupure (R27, R34)
interface range GigabitEthernet0/21 - 46
 switchport mode access
 switchport access vlan 666
 shutdown
!
! Trunk : liste fermée, VLAN natif dédié (R26, R29)
interface GigabitEthernet0/48
 switchport mode trunk
 switchport nonegotiate
 switchport trunk native vlan 999
 switchport trunk allowed vlan none
 switchport trunk allowed vlan add 10,20,30,40
!
! VLAN par défaut inutilisable (R28)
interface vlan 1
 no ip address
 shutdown
```
**Contrôler** : `show vlan brief`, `show interfaces trunk`, `show interfaces switchport`. La dernière commande doit indiquer une négociation coupée (*Negotiation of Trunking: Off*).

Attention, `switchport trunk allowed vlan 50` **sans `add`** remplace toute la liste et coupe les autres VLAN.

### Équivalent Linux et hyperviseurs
```bash
# Interface marquée sur une machine Linux
ip link add link eth0 name eth0.10 type vlan id 10
# Pont qui filtre les VLAN, sans VLAN par défaut
ip link add br0 type bridge vlan_filtering 1 vlan_default_pvid 0
bridge vlan add dev p1 vid 10 pvid untagged      # port access
bridge vlan add dev trunk vid 10                 # port trunk
bridge vlan show
```
Sur un hyperviseur, poser l'étiquette au niveau du **commutateur virtuel**, jamais dans la VM : voir [[Durcissement_d_une_VM]].

### Isoler les postes d'un même VLAN
Deux postes du même VLAN se parlent sans passer par le pare-feu : c'est le chemin favori d'un rançongiciel. Le **VLAN privé** [S2] y répond :

| Type de port | Parle à |
|---|---|
| **Isolé** | La passerelle seulement |
| **Communauté** | Sa communauté et la passerelle |
| **Promiscuité** (*promiscuous*) | Tous : réservé à la passerelle |

L'ANSSI le recommande en mode isolé dès que possible (R30) [S1]. Limite : une passerelle qui réachemine vers le même VLAN annule l'isolation ; y ajouter une règle.

### Dépannage
| Symptôme | Cause probable | Vérification |
|---|---|---|
| Un VLAN passe, pas l'autre, entre deux commutateurs | VLAN absent de la liste du trunk, d'un côté | `show interfaces trunk` des deux côtés |
| Alerte `Native VLAN mismatch` | VLAN natif différent aux deux bouts | Aligner (R29) ; un saut de VLAN est possible en attendant |
| Port en trunk alors qu'un poste y est branché | Négociation active | Forcer `mode access` et `nonegotiate` |
| Même VLAN, pas de dialogue | Réseaux IP différents, port isolé, pare-feu du poste | `ip addr`, table MAC |
| DHCP muet dans un nouveau VLAN | Relais absent sur la passerelle | `ip helper-address`, voir [[DHCP]] |
| Lien coupé après branchement d'un commutateur | Protection du spanning tree | Voir [[Spanning_Tree_risques]] |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| **Usurpation de commutateur** : la machine négocie un trunk et reçoit plusieurs VLAN [S1] | Port en négociation automatique | Mode access forcé, négociation coupée (R26) |
| **Double étiquetage** : la première étiquette (VLAN natif) est retirée, la seconde fait passer dans un autre VLAN ; sens unique [S1] | VLAN natif accessible à l'attaquant | VLAN natif dédié et vide (R29) |
| **Propagation automatique** (VTP, MVRP) : un commutateur ajouté modifie les VLAN [S1] | Protocole actif | Le désactiver (R25) |
| **Prise libre** dans un bureau ou un hall | Port actif | Quarantaine et coupure (R27, R34), 802.1X (R35) |
| **Fausse segmentation** | Routage sans filtrage | Pare-feu entre VLAN |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Segmenter en zones avec VLAN et sous-réseaux dédiés, filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S4] |
| Cloisonner le réseau d'administration, au minimum par VLAN (mesure 28) | Essentiel | Recommandation | [S4] |
| Séparer physiquement le réseau d'administration dès que possible (mesure 28, R2) | Renforcé | Recommandation | [S4][S1] |
| Désactiver la configuration automatique des VLAN (R25) | Essentiel | Recommandation | [S1] |
| Fixer le mode des ports sans négociation ; sur les trunks, n'autoriser que les VLAN nécessaires (R26) | Essentiel | Recommandation | [S1] |
| Ports inutilisés en VLAN de quarantaine (R27) et désactivés (R34) | Essentiel | Recommandation | [S1] |
| Ne jamais utiliser le VLAN par défaut (R28) | Essentiel | Recommandation | [S1] |
| VLAN natif distinct, sans port access, identique partout (R29) | Essentiel | Recommandation | [S1] |
| Isoler les postes entre eux par VLAN privé quand c'est possible (R30) | Renforcé | Recommandation | [S1] |
| Contrôler l'accès aux ports par 802.1X, à défaut par *port security* (R35) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `iputils-ping`, `tcpdump`, `nftables`. Deux ponts Linux jouent les commutateurs, une machine sert de pare-feu.

```bash
for n in sw1 sw2 h1 h2 h3 h4 pf; do ip netns add $n; done
for s in sw1 sw2; do
  ip -n $s link add br0 type bridge vlan_filtering 1 vlan_default_pvid 0; ip -n $s link set br0 up
done

# acces <machine> <commutateur> <vlan> <adresse>
acces() {
  ip link add eth0 netns $1 type veth peer name $1 netns $2
  ip -n $2 link set $1 master br0; ip -n $2 link set $1 up
  ip netns exec $2 bridge vlan add dev $1 vid $3 pvid untagged
  ip -n $1 addr add $4 dev eth0; ip -n $1 link set eth0 up
}
acces h1 sw1 10 192.168.10.11/24; acces h2 sw2 10 192.168.10.12/24
acces h3 sw1 20 192.168.20.13/24; acces h4 sw2 20 192.168.20.14/24

# Trunk entre les deux commutateurs
ip link add trunk netns sw1 type veth peer name trunk netns sw2
for s in sw1 sw2; do
  ip -n $s link set trunk master br0; ip -n $s link set trunk up
  for v in 10 20; do ip netns exec $s bridge vlan add dev trunk vid $v; done
done
ip netns exec sw1 bridge vlan show

# 1. Voir l'étiquette sur le trunk
ip netns exec sw1 timeout 4 tcpdump -i trunk -nn -e -c 4 vlan &
sleep 1; ip netns exec h1 ping -c 1 -W 1 192.168.10.12        # réponse ; « 802.1Q (0x8100) … vlan 10 »
sleep 4

# 2. Pare-feu entre VLAN : une interface marquée par VLAN
ip link add eth0 netns pf type veth peer name pf netns sw1
ip -n sw1 link set pf master br0; ip -n sw1 link set pf up; ip -n pf link set eth0 up
for v in 10 20; do
  ip netns exec sw1 bridge vlan add dev pf vid $v
  ip -n pf link add link eth0 name eth0.$v type vlan id $v
  ip -n pf addr add 192.168.$v.1/24 dev eth0.$v; ip -n pf link set eth0.$v up
done
ip netns exec pf sysctl -qw net.ipv4.ip_forward=1
for h in h1 h2; do ip -n $h route add default via 192.168.10.1; done
for h in h3 h4; do ip -n $h route add default via 192.168.20.1; done
ip netns exec h1 ping -c 1 -W 1 192.168.20.14                 # réponse : routé, donc NON protégé

ip netns exec pf nft -f - <<'N'
table inet filtre {
  chain transit {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    iifname "eth0.10" oifname "eth0.20" tcp dport 443 accept
  }
}
N
ip netns exec h1 ping -c 1 -W 1 192.168.20.14                 # plus de réponse : filtré

# 3. La panne classique : VLAN oublié sur un trunk
ip netns exec sw1 bridge vlan del dev trunk vid 20
ip netns exec h3 ping -c 1 -W 1 192.168.20.14                 # échec, alors que le VLAN 10 passe toujours

for n in sw1 sw2 h1 h2 h3 h4 pf; do ip netns del $n; done
```

1. À l'étape 2, à quel moment précis les deux VLAN sont-ils devenus **réellement** cloisonnés ?
2. Écrivez la règle qui laisse le VLAN d'administration joindre les serveurs en SSH, et rien d'autre.

*Exécuté le 2026-12-26 dans un conteneur jetable sans réseau. Configuration Cisco non exécutée : commandes tirées des exemples de la note DAT-NT-25 (2016), à adapter à votre version.*

## Fiches liées
- [[Adressage_IPv4_et_sous_reseaux]]
- [[Segmentation_et_zones]]
- [[Securite_des_switchs]]
- [[Spanning_Tree_risques]]
- [[Pare_feu_principes_et_regles]]
- [[Durcissement_d_une_VM]]

## Sources
- [S1] *Recommandations pour la sécurisation d'un commutateur de desserte (DAT-NT-25)*, ANSSI, version 1.0, 2016-06-24 — https://messervices.cyber.gouv.fr/documents-guides/nt_commutateurs.pdf
- [S2] *RFC 5517 - Cisco Systems' Private VLANs*, IETF, version Informational, 2010-02 — https://www.rfc-editor.org/rfc/rfc5517.txt
- [S3] *IEEE 802.1Q - Bridges and Bridged Networks (page de présentation)*, IEEE, version 802.1Q-2022, 2022-12-22 — https://standards.ieee.org/ieee/802.1Q/10323/
- [S4] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
