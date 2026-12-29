---
id: SAV-14-075
titre: Pologne, 29 décembre 2025 - trente parcs éoliens et solaires sabotés le même jour
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Energy Sector Incident Report - 29 December 2025"
    organisme: CERT Polska
    version: "2026"
    date: 2026-01-30
    url: https://cert.pl/uploads/docs/CERT_Polska_Energy_Sector_Incident_Report_2025.pdf
  - titre: "2025 Poland Wiper Attacks (C0063)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0063/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Pologne, 29 décembre 2025 : trente parcs éoliens et solaires sabotés le même jour

## L'essentiel en 3 lignes
- Le **29 décembre 2025**, au moins **30** parcs éoliens et solaires, une grande centrale de chauffage et une usine sont attaqués en Pologne [S1].
- Les automates de télégestion sont détruits avec des comptes **d'usine**, par des VPN sans second facteur.
- La production n'a **pas** cessé, et la centrale a été sauvée par son outil de détection.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur [S1] |
|---|---|
| Date | 29 décembre 2025, matin et après-midi, par grand froid |
| Cibles | Au moins 30 parcs, une centrale de cogénération (chaleur pour près d'un demi-million de clients), une entreprise industrielle |
| But | Destruction seule ; aucune rançon |
| Effet sur les parcs | Liaison avec le gestionnaire de réseau perdue ; production maintenue |
| Effet sur la centrale | Effacement stoppé sur plus de 100 machines |
| Stabilité du réseau électrique | Non affectée |

### Où l'attaque a frappé
Le **poste de raccordement** relie le parc au réseau électrique. Personne n'y travaille à demeure ; tout se fait à distance.
```text
Internet --> FortiGate (VPN + pare-feu) --> RTU ---- liaison série ----> gestionnaire du réseau
                                        |-> relais de protection
                                        |-> IHM locale (Windows)
                                        '-> convertisseurs série Moxa
```
### Ce qui a été détruit, et pourquoi c'était possible
| Équipement | Action | Faiblesse [S1] |
|---|---|---|
| Automate Hitachi **RTU560** | Micrologiciel corrompu : 240 octets 0xFF au point d'entrée ; redémarrages en boucle | Compte par défaut ; vérification de signature présente mais **non activée** |
| Automate **Mikronika** | Tous les fichiers effacés | SSH, compte `root` d'usine |
| Relais Hitachi **Relion 650** v1.1 (deux cas) | Fichiers vitaux effacés | FTP actif par défaut, compte d'usine |
| **IHM** Windows 10 | Effaceur DynoWiper | Administrateur local par défaut |
| Convertisseurs **Moxa NPort 6xxx** | Remise à zéro, mot de passe changé, adresse 127.0.0.1 | Compte par défaut |
| **FortiGate** | Remise à zéro d'usine | VPN exposé, sans second facteur |

Trois détails comptent :
- là où le mot de passe de l'IHM avait été **changé**, l'IHM n'a **pas** été détruite ;
- là où le relais était installé selon le guide du fabricant, le compte FTP aurait été désactivé ;
- le mécanisme de signature du RTU560 avait lui-même une faille, CVE-2024-2617, corrigée en 13.7.7.

### Un mot de passe pour plusieurs parcs
Le rapport note une pratique courante du secteur : **mêmes comptes** d'un site à l'autre. Un seul mot de passe perdu, et trente sites s'ouvrent.

### Chronologie des parcs
| Date | Fait [S1] |
|---|---|
| 8 décembre | IHM préparée : partages activés, règle de pare-feu nommée « Microsoft Update » ouvrant le port 445 |
| 25 décembre | Balayages et essais de connexion vers les automates Mikronika |
| 29 décembre, matin | Destruction, en partie automatisée, par adresses IP **croissantes** |

Il y avait donc **trois semaines** pour voir la préparation.

### La centrale : un autre scénario
| Étape | Détail [S1] |
|---|---|
| Mars à juillet 2025 | Présence dans le réseau ; intérêt pour les machines dont le nom contient « scada » |
| Juillet | Base de l'annuaire extraite |
| Fin 2025 | Retour par le VPN SSL, comptes sans second facteur, signets RDP contenant des mots de passe |
| 29 décembre | Effaceur diffusé par stratégie de groupe |
| Arrêt | L'EDR détecte la modification de **fichiers leurres** et bloque |

L'antivirus n'avait pas reconnu le fichier. C'est le **comportement** qui a trahi l'attaque. Il n'est pas certain que les deux périodes soient l'œuvre du même acteur.

### L'usine
Cible d'opportunité, sans lien avec les autres. L'effaceur, LazyWiper, est un script PowerShell dont une partie semble **écrite par une intelligence artificielle** [S1].

### Qui ?
| Source | Position |
|---|---|
| CERT Polska | L'infrastructure recoupe largement celle de *Static Tundra*, dit aussi *Berserk Bear* ou *Dragonfly* [S1] ; ressemblances avec les outils de Sandworm trop faibles pour conclure |
| MITRE | Campagne soutenue par l'État russe [S2] |

Pour *Dragonfly*, voir [[Attaque_Havex_Dragonfly]] : connu pour l'espionnage, ce serait sa première destruction décrite publiquement [S1].

### Pourquoi la production a continué
L'automate de télégestion **transmet** ; il ne fait pas tourner les éoliennes. Mais avec le niveau d'accès obtenu, un arrêt était possible [S1]. Le bon résultat tient en partie au choix de l'attaquant.

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *External Remote Services*, *Valid Accounts* | T0822, T0859 | VPN FortiGate |
| *Insecure Credentials: Default Credentials* | T1694.001 | RTU, relais, convertisseurs |
| *Modify Firmware: System Firmware* | T1693.001 | RTU560 |
| *Device Restart/Shutdown* | T0816 | Redémarrages en boucle |
| *Data Destruction* | T0809 | RTU Mikronika, relais, IHM |
| *Change Credential* | T0892 | Moxa |
| *Loss of Control*, *Loss of View* | T0827, T0829 | Parcs injoignables |
| *Theft of Operational Information* | T0882 | Préparation |
| *Group Policy Modification* | T1484.001 | Effaceur, à la centrale |
| *Obtain Capabilities: Artificial Intelligence* | T1588.007 | Script généré |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Dix ans après l'Ukraine, mêmes portes | VPN avec second facteur, comptes d'usine supprimés |
| Une option de sécurité éteinte ne protège pas | Vérifier que la signature est **activée** |
| Le même mot de passe multiplie la perte | Secret différent par parc |
| La petite production compte, additionnée | Exigences dès le raccordement |
| Des leurres et un EDR arrêtent un effaceur | Aussi sur les serveurs de conduite, après essais |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S3] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S3] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S3] |
| Mécanismes de sécurité de l'automate activés (R162) | Essentiel | Recommandation | [S3] |
| Intégrité et authenticité des logiciels livrés vérifiées (R165) | Essentiel | Recommandation | [S3] |
| Protocoles non sécurisés désactivés (R153) | Essentiel | Recommandation | [S3] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S3] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S3] |
| Mise à jour signée activée **et** micrologiciel RTU560 en 13.7.7 ou plus récent | Essentiel | Avis | [S1] |
| Compte distinct par site et par prestataire | Essentiel | Avis | WerbSavoir |
| Fichiers leurres surveillés sur les serveurs | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : contrôler le relevé de plusieurs parcs et compter combien tombent avec **un** secret volé.

**`releve.csv`**
```text
parc;equipement;version;compte_usine;signature_active;empreinte_secret;second_facteur
Nord;vpn;;non;;a91f;non
Nord;rtu;13.5.2;oui;non;0000;
Est;vpn;;non;;a91f;non
Est;rtu;13.7.7;non;oui;77c2;
Sud;vpn;;non;;a91f;non
Sud;rtu;12.7.3;non;;b310;
Ouest;vpn;;non;;5d0e;oui
Ouest;rtu;13.7.7;non;non;c4a8;
```

**`parcs.py`**
```python
# parcs.py releve.csv version_minimale : faiblesses par parc et secrets partagés
import csv, sys
from collections import defaultdict
v = lambda s: tuple(int(x) for x in s.split("."))
part = defaultdict(set)
for l in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    m = []
    if l["compte_usine"] == "oui": m.append("compte d'usine")
    if l["second_facteur"] == "non": m.append("VPN sans second facteur")
    if l["version"] and v(l["version"]) < v(sys.argv[2]): m.append(f"version {l['version']}")
    if l["equipement"] == "rtu" and l["signature_active"] != "oui": m.append("signature non active")
    part[l["empreinte_secret"]].add(l["parc"])
    print(f"{l['parc']:6}{l['equipement']:4}: {', '.join(m) or 'conforme'}")
for e, p in part.items():
    if len(p) > 1: print(f"MÊME SECRET ({e}) sur {len(p)} parcs : {', '.join(sorted(p))}")
```

```bash
python3 parcs.py releve.csv 13.7.7
```

Résultat obtenu :
```text
Nord  vpn : VPN sans second facteur
Nord  rtu : compte d'usine, version 13.5.2, signature non active
Est   vpn : VPN sans second facteur
Est   rtu : conforme
Sud   vpn : VPN sans second facteur
Sud   rtu : version 12.7.3, signature non active
Ouest vpn : conforme
Ouest rtu : signature non active
MÊME SECRET (a91f) sur 3 parcs : Est, Nord, Sud
```

Données **fictives**.

**Questions**
1. Le parc Est a un automate parfait. Est-il protégé ? *Non : son VPN partage le secret de deux autres parcs.*
2. Quelle action unique réduit le plus le risque ? *Le second facteur sur les VPN : le secret volé ne suffit plus.*
3. Pourquoi comparer des empreintes ? *Pour repérer les doublons sans exposer les mots de passe.*

## Fiches liées
- [[Attaque_Ukraine_2015_BlackEnergy]]
- [[Attaque_AcidRain_KA_SAT]]
- [[Attaque_Danemark_2023]]
- [[Attaque_Havex_Dragonfly]]
- [[EDR_et_antivirus]]
- [[VPN_TLS]]
- [[DNP3]]

## Sources
- [S1] *Energy Sector Incident Report - 29 December 2025*, CERT Polska, version 2026, 2026-01-30 — https://cert.pl/uploads/docs/CERT_Polska_Energy_Sector_Incident_Report_2025.pdf
- [S2] *2025 Poland Wiper Attacks (C0063)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0063/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
