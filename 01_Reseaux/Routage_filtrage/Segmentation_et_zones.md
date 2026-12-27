---
id: SAV-01-010
titre: Segmentation et zones (DMZ, IEC 62443)
domaine: 01_Reseaux
sous_domaine: Routage_filtrage
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "SP 800-82 Rev. 3 - Guide to Operational Technology (OT) Security"
    organisme: NIST
    version: "Rev. 3"
    date: 2023-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Segmentation et zones (DMZ, IEC 62443)

## L'essentiel en 3 lignes
- On regroupe les systèmes aux **besoins de sécurité homogènes** en zones, et on **filtre entre les zones** [S1].
- Les services visibles d'Internet sont placés à part, dans une zone dédiée (**DMZ**) [S1].
- En milieu industriel, la série ISA/IEC 62443 parle de **zones** et de **conduits** [S2].

## Fonctionnement
- Une zone se caractérise par des VLAN et sous-réseaux dédiés, voire par une infrastructure dédiée selon sa criticité [S1].
- Exemples de zones : serveurs d'infrastructure, serveurs métiers, postes utilisateurs, postes d'administration, téléphonie [S1].
- Une **DMZ** est une zone intermédiaire, filtrée côté Internet et côté réseau interne.
- Dans l'industriel, on découpe en zones et on contrôle les communications entre elles (les conduits). Le guide NIST SP 800-82 s'appuie sur ISA 62443-3-2 pour cela [S2]. Le texte de la norme IEC 62443 n'a pas été lu ici.

## Risques et attaques
- **Réseau à plat** : un poste compromis permet de rebondir jusqu'aux serveurs critiques [S1].
- **Zones sans filtrage** : des VLAN routés librement entre eux ne cloisonnent rien.
- **Flux d'administration mêlés** aux flux des utilisateurs [S1].
- **Passerelles cachées** : une machine reliée à deux zones contourne le pare-feu (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Segmenter en zones homogènes et filtrer entre elles (mesure 19) | Essentiel | Recommandation | [S1] |
| Cloisonner les services visibles depuis Internet du reste du système d'information (mesure 23) | Essentiel | Recommandation | [S1] |
| Cloisonner le réseau d'administration (mesure 28) | Essentiel | Recommandation | [S1] |
| Dans l'industriel, définir zones et conduits à partir d'une analyse de risques | Renforcé | Recommandation | [S2] |
| Pour les zones les plus critiques, envisager une séparation physique ou des passerelles unidirectionnelles | Élevé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `nftables`, `python3`, `curl`, `iputils-ping`.

```bash
for n in users fw srv; do ip netns add $n; done
ip link add eth0 netns users type veth peer name users netns fw
ip link add eth0 netns srv type veth peer name srv netns fw
ip -n users addr add 10.10.0.10/24 dev eth0; ip -n fw addr add 10.10.0.1/24 dev users
ip -n srv addr add 10.20.0.10/24 dev eth0; ip -n fw addr add 10.20.0.1/24 dev srv
ip -n users link set eth0 up; ip -n fw link set users up; ip -n fw link set srv up; ip -n srv link set eth0 up
ip -n users route add default via 10.10.0.1; ip -n srv route add default via 10.20.0.1
ip netns exec fw sysctl -qw net.ipv4.ip_forward=1
ip netns exec srv python3 -m http.server 80 >/dev/null 2>&1 &
sleep 1
ip netns exec fw nft -f - <<'R'
table inet zones {
  chain transit {
    type filter hook forward priority 0; policy drop;
    ct state established,related accept
    iifname "users" oifname "srv" tcp dport 80 accept
  }
}
R
ip netns exec users curl -s -m 3 -o /dev/null -w "%{http_code}\n" http://10.20.0.10/   # 200
ip netns exec users ping -c1 -W1 10.20.0.10                                             # bloqué
```

1. Dessinez les zones et la matrice des flux autorisés.
2. Le serveur peut-il ouvrir une connexion vers les postes ? Pourquoi ?
3. Nettoyage : `kill %1; for n in users fw srv; do ip netns del $n; done`

## Fiches liées
- [[VLAN_et_trunk_802_1Q]]
- [[Pare_feu_principes_et_regles]]
- [[IEC_62443_industriel]]
- [[Bastion_d_administration]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *SP 800-82 Rev. 3 - Guide to Operational Technology (OT) Security*, NIST, version Rev. 3, 2023-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
