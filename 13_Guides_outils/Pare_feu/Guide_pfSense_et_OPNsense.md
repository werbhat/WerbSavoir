---
id: SAV-13-019
titre: "pfSense et OPNsense - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Pare_feu
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "pfSense - Firewalling Fundamentals"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/firewall/fundamentals.html
  - titre: "pfSense - Rule Methodology"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/firewall/rule-methodology.html
  - titre: "pfSense - Firewall Rule Best Practices"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/firewall/best-practices.html
  - titre: "pfSense - Troubleshooting Firewall Rules"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/troubleshooting/firewall.html
  - titre: "pfSense - Backup and Recovery"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/backup/index.html
  - titre: "pfSense - Troubleshooting Lockouts"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/troubleshooting/locked-out.html
  - titre: "pfSense - Remote Firewall Administration"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/recipes/remote-firewall-administration.html
  - titre: "pfSense - Versions"
    organisme: Netgate
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.netgate.com/pfsense/en/latest/releases/versions.html
  - titre: "OPNsense - Rules"
    organisme: OPNsense
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.opnsense.org/manual/firewall.html
  - titre: "OPNsense - Backup"
    organisme: OPNsense
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.opnsense.org/manual/backups.html
  - titre: "OPNsense - Releases"
    organisme: OPNsense
    version: "26.7"
    date: 2026-12-26
    url: https://docs.opnsense.org/releases.html
  - titre: "pfctl(8)"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://man.openbsd.org/pfctl.8
---
<!-- WerbSavoir – Développé par @WerbHat -->
# pfSense et OPNsense : guide et aide-mémoire

## L'essentiel en 3 lignes
- Deux pare-feu libres cousins, fondés sur FreeBSD et **PF**, administrés par une page Web.
- À retenir : une règle s'écrit sur l'interface où le paquet **entre**, et la **première** qui correspond décide [S1] [S2].
- Ne jamais ouvrir l'administration sur Internet : passer par un VPN [S7].

## Fonctionnement
### Lequel choisir ?
| | pfSense | OPNsense |
|---|---|---|
| Éditeur | Netgate | Deciso et communauté |
| Versions récentes | pfSense Plus 26.07.2, 26.10 [S8] | Série 26.7 [S11] |
| Rythme | Variable | Deux grandes versions par an, correctifs fréquents |
| Interface | Menus classiques | Recherche dans les menus, API |

Les notions sont les mêmes ; les noms de menus changent.

### Lire une règle comme le pare-feu
1. Le paquet arrive par une interface, par exemple **LAN**.
2. Les règles flottantes sont examinées, puis celles des groupes, puis celles de l'interface [S9].
3. La première qui correspond s'applique ; les suivantes sont ignorées. Exception : une règle flottante **sans** `quick`, où la dernière gagne [S9].
4. Aucune ne correspond : **refus** [S1].
5. La réponse passe toute seule : le pare-feu garde un **état** [S1]. Pas de règle de retour à écrire.

**Exemple.** Le poste du LAN veut joindre un serveur de la DMZ : la règle va dans l'onglet **LAN**, pas DMZ.

### Bloquer ou rejeter
| Action | Effet [S1] | Où |
|---|---|---|
| *Block* | Silence | Côté Internet |
| *Reject* | Réponse « refusé » | Réseaux internes : l'utilisateur n'attend pas |

## Bâtir ses règles
### Un jeu de règles pour le LAN
| Ordre | Action | Source | Destination | Port | Pourquoi |
|---|---|---|---|---|---|
| 1 | Autoriser | `Admins` | Pare-feu | 443, 22 | Administration |
| 2 | Bloquer, journaliser | LAN | Pare-feu | 443, 22 | Personne d'autre |
| 3 | Autoriser | LAN | Pare-feu | 53, 123 | DNS et heure internes |
| 4 | Bloquer | LAN | `RFC1918` | tous | Pas d'accès aux autres zones |
| 5 | Autoriser | LAN | tous | 80, 443 | Web |
| — | Refus implicite | | | | Tout le reste |

La règle 4 **avant** la 5 : sinon « tous » inclurait les autres réseaux internes. C'est l'erreur la plus fréquente (avis). La règle livrée « LAN vers partout » est pratique au départ, mais déconseillée à long terme [S3].

### Alias
Un alias regroupe des adresses, des réseaux ou des ports : `Admins`, `RFC1918`, `Ports_Web`. Changer l'alias met à jour **toutes** les règles qui l'utilisent. Un nom clair vaut une documentation.

### Publier un serveur
1. *NAT › Port Forward* (pfSense) ou *Destination NAT* (OPNsense) : WAN, port 443, vers `10.20.0.2`.
2. Vérifier la règle de filtrage associée : elle vise l'adresse **interne**, car la traduction a lieu avant le filtrage.
3. Placer le serveur dans une DMZ, sans accès vers le LAN.
4. Tester **depuis l'extérieur**.

## Aide-mémoire
### Où trouver quoi
| Besoin | pfSense | OPNsense |
|---|---|---|
| Journal du filtrage | *Status › System Logs › Firewall* [S4] | *Firewall › Log Files › Live View* |
| Connexions en cours | *Diagnostics › States* [S4] | *Firewall › Diagnostics › States* |
| Capture | *Diagnostics › Packet Capture* | *Interfaces › Diagnostics › Packet capture* |
| Sauvegarde | *Diagnostics › Backup & Restore* [S5] | *System › Configuration › Backups* [S10] |

### En console
| Commande | Effet |
|---|---|
| `pfctl -s rules` (ou `-sr`) | Règles chargées [S12] |
| `pfctl -s states` (ou `-ss`) | États [S12] |
| `pfctl -s info` | Compteurs [S12] |
| `pfctl -k 10.10.0.5` | Couper les états d'une machine [S12] |
| `tcpdump -nn -i pflog0` | Paquets journalisés, en direct |
| `tcpdump -nn -i <carte> host 10.10.0.5` | Trafic d'une carte |
| `easyrule pass wan tcp <source> <destination> 443` | pfSense : ajouter une règle de secours [S6] |
| `pfctl -d` | **Désactive tout le filtrage** : dernier recours, console sur place [S6] |

### « Ça ne passe pas » : méthode
1. Journal du filtrage : le paquet y est-il en rouge ? Lire la règle citée.
2. Rien dans le journal ? Vérifier que la règle de refus journalise, puis capturer sur l'interface d'**entrée**.
3. Le paquet entre, mais ne ressort pas : mauvais onglet, mauvais ordre, route.
4. Il ressort sans réponse : le serveur, sa passerelle ou son pare-feu local.
5. Règle corrigée, mais rien ne change : **l'ancien état existe encore**. Supprimer les états de la machine.

| Piège | Explication |
|---|---|
| Port **source** rempli au lieu du port de destination | Le port source est presque toujours au hasard : laisser *any* |
| Règle TCP pour du DNS | Le DNS demande UDP **et** TCP |
| Réponses par un autre chemin | Routage asymétrique : états incomplets, paquets refusés |
| Deux machines du même réseau | Leur trafic **ne passe pas** par le pare-feu : voir [[VLAN_et_trunk_802_1Q]] |

### Avant chaque changement
1. Exporter la configuration, avec un mot de passe : elle contient des secrets [S10].
2. Écrire dans la description : qui, pourquoi, date, fin prévue.
3. Garder un accès console.
4. Tester ce qui doit passer **et** ce qui doit être bloqué.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Administration ouverte sur Internet | Prise de contrôle du réseau | VPN [S7] |
| Règle « tout vers tout » restée | Cloisonnement fictif | Revue, règle datée |
| UPnP actif | Ouvertures automatiques | Désactivé en entreprise |
| Sauvegarde en clair | Clés VPN et mots de passe volés | Chiffrement [S10] |
| Mise à jour retardée | Failles connues | Fenêtre mensuelle, instantané ou second nœud |
| Extensions nombreuses | Surface d'attaque | Le nécessaire seulement |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Refus par défaut, seul le nécessaire autorisé | Essentiel | Recommandation | [S3] |
| Administration par VPN ou réseau dédié, second facteur | Essentiel | Recommandation | [S7] |
| Configuration sauvegardée et chiffrée à chaque changement | Essentiel | Recommandation | [S10] |
| Réseaux internes séparés, règle explicite entre zones | Renforcé | Avis | [S3] |
| Journaux envoyés vers un collecteur externe | Renforcé | Avis | — |
| Règles relues chaque trimestre, compteurs à zéro compris | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : trois machines virtuelles sur des réseaux internes de l'hyperviseur, **sans** pont vers le réseau réel. Voir [[Monter_un_laboratoire_isole]].

**À VÉRIFIER : exercice non exécuté** (il demande d'installer un pare-feu virtuel). Il est écrit d'après la documentation citée.

1. Créer le pare-feu avec trois cartes : WAN (réseau interne « faux Internet »), LAN `10.10.0.0/24`, DMZ `10.20.0.0/24`.
2. Placer un poste dans le LAN, un serveur Web dans la DMZ.
3. Créer les alias `Admins` et `RFC1918`, puis les cinq règles du tableau.
4. Depuis le poste : `nc -zv 10.20.0.2 443`. Attendu : **refusé** par la règle 4.
5. Ajouter, **au-dessus** de la règle 4, « LAN vers `10.20.0.2`, 443 ». Recommencer : attendu, accepté.
6. Couper cette règle. La page se recharge-t-elle ? Supprimer les états, recommencer.
7. Exporter la configuration chiffrée, réinitialiser, restaurer.

**Questions**
1. Pourquoi la règle de l'étape 5 doit-elle être au-dessus de la 4 ?
2. Faut-il une règle dans l'onglet DMZ pour la réponse du serveur ?
3. À l'étape 6, pourquoi la connexion ouverte survit-elle ?

*Réponses :* 1. La première qui correspond décide. 2. Non : l'état laisse passer la réponse. 3. Son état existe toujours ; la règle ne concerne que les nouvelles connexions.

## Fiches liées
- [[Pare_feu_principes_et_regles]]
- [[Segmentation_et_zones]]
- [[NAT]]
- [[Guide_nftables_et_iptables]]
- [[Guide_tcpdump]]
- [[VPN_IPsec]]

## Sources
- [S1] *pfSense - Firewalling Fundamentals*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/firewall/fundamentals.html
- [S2] *pfSense - Rule Methodology*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/firewall/rule-methodology.html
- [S3] *pfSense - Firewall Rule Best Practices*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/firewall/best-practices.html
- [S4] *pfSense - Troubleshooting Firewall Rules*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/troubleshooting/firewall.html
- [S5] *pfSense - Backup and Recovery*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/backup/index.html
- [S6] *pfSense - Troubleshooting Lockouts*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/troubleshooting/locked-out.html
- [S7] *pfSense - Remote Firewall Administration*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/recipes/remote-firewall-administration.html
- [S8] *pfSense - Versions*, Netgate, version page consultée, 2026-12-26 — https://docs.netgate.com/pfsense/en/latest/releases/versions.html
- [S9] *OPNsense - Rules*, OPNsense, version page consultée, 2026-12-26 — https://docs.opnsense.org/manual/firewall.html
- [S10] *OPNsense - Backup*, OPNsense, version page consultée, 2026-12-26 — https://docs.opnsense.org/manual/backups.html
- [S11] *OPNsense - Releases*, OPNsense, version 26.7, 2026-12-26 — https://docs.opnsense.org/releases.html
- [S12] *pfctl(8)*, OpenBSD, version page consultée, 2026-12-26 — https://man.openbsd.org/pfctl.8
