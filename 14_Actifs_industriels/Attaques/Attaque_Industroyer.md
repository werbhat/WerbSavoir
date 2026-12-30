---
id: SAV-14-058
titre: Industroyer, Ukraine 2016 - le logiciel qui parle aux disjoncteurs
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Win32/Industroyer - A new threat for industrial control systems"
    organisme: ESET
    version: "2017"
    date: 2017-06-12
    url: https://web-assets.esetstatic.com/wls/2017/06/Win32_Industroyer.pdf
  - titre: "Industroyer2 - Industroyer reloaded"
    organisme: ESET (WeLiveSecurity)
    version: "page consultée"
    date: 2022-04-12
    url: https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
  - titre: "2016 Ukraine Electric Power Attack (C0025)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0025/
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Past and Future of Integrity-Based ICS Attacks"
    organisme: Joe Slowik (Dragos)
    version: "1er trimestre 2019"
    date: 2019-10-31
    url: https://pylos.co/wp-content/uploads/2021/02/Past-and-Future-of-Integrity-Based-ICS-Attacks.pdf
  - titre: "New Clues Show How Russia's Grid Hackers Aimed for Physical Destruction"
    organisme: WIRED (presse)
    version: "page consultée"
    date: 2019-09-12
    url: https://www.wired.com/story/russia-ukraine-cyberattack-power-grid-blackout-destruction/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Industroyer, Ukraine 2016 : le logiciel qui parle aux disjoncteurs

## L'essentiel en 3 lignes
- Un an après l'attaque de 2015, un logiciel ouvre lui-même les disjoncteurs, en parlant **quatre protocoles électriques** [S1].
- Il n'exploite **aucune faille** pour cela : ces protocoles acceptent tout ordre bien formé.
- Un outil séparé vise les relais de protection Siemens **SIPROTEC** par une faille corrigée (CVE-2015-5374).

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 17 décembre 2016 [S1] |
| Lieu | Kiev et sa région [S2] |
| Autre nom | CRASHOVERRIDE (nom donné par Dragos) |
| Auteur | Sandworm [S3] ; six officiers russes de l'unité 74455 du GRU inculpés aux États-Unis en 2020 [S2] |
| Particularité | Premier logiciel public conçu contre le réseau électrique [S4] |
| Protocoles | IEC 60870-5-101, IEC 60870-5-104, IEC 61850, OPC DA [S1] |

ESET précisait en 2017 que le lien direct entre le logiciel et la coupure était « très probable », l'enquête étant en cours [S1]. En 2022, il écrit qu'Industroyer en est responsable [S2].

### Architecture du logiciel
```text
Porte dérobée principale (HTTPS, serveurs Tor)      Porte dérobée de secours (faux Bloc-notes)
          |
          v
      Lanceur  --- date inscrite : 17 et 20 décembre 2016
          |
          +--> charge 101 : liaison série
          +--> charge 104 : TCP/IP
          +--> charge 61850 : MMS, port 102
          +--> charge OPC DA : DCOM
          |
          +--> une ou deux heures après : effaceur (haslo.dat)

Outils à part : scanneur de ports maison, déni de service SIPROTEC
```
| Composant | Détail [S1] |
|---|---|
| Porte dérobée principale | Passe par un serveur mandataire **interne** précis : le logiciel est fait pour une organisation. Peut n'être active qu'à certaines heures |
| Porte dérobée de secours | Vrai Bloc-notes de Windows, qui fonctionne, avec un code ajouté |
| Lanceur | Déclenche la charge à une date donnée |
| Effaceur | Vide la clé `ImagePath` des services : Windows ne redémarre plus. Écrase des fichiers, dont ceux d'ABB et les `.scl`, `.cid`, `.scd` des postes électriques |

### Les quatre charges
| Charge | Méthode [S1] |
|---|---|
| **101** | Arrête le vrai logiciel de communication, ouvre le port série et bloque les deux autres. Parcourt des adresses d'objets (IOA) : arrêt, marche, arrêt |
| **104** | Même idée en TCP. Trois modes : *range* (parcourir une plage pour découvrir les IOA), *shift* (décaler la plage), *sequence* (liste connue). Puis boucle sans fin |
| **61850** | Cherche les équipements sur le port **102**, demande la liste des objets et repère ceux contenant `CSW`, la fonction de commande de disjoncteur |
| **OPC DA** | Énumère les serveurs, cherche des noms comme `ctlSelOn` ou `ctlOperOn`, écrit deux fois la valeur 0x01 |

### Lire un ordre IEC 104
Pour commander, l'usage est en **deux temps** : sélectionner, puis exécuter.
```text
68 0E 00 00 00 00 | 2D 01 06 00 01 00 | 0A 00 00 | 81
démarrage, long.    type 45, cause 6,   IOA 10     0x81 = sélection + « marche »
                    station 1
```
| Champ | Sens |
|---|---|
| Type 45 (0x2D) | Commande simple, `C_SC_NA_1` |
| Type 46 (0x2E) | Commande double, `C_DC_NA_1` |
| Bit de poids fort du dernier octet | 1 = sélection, 0 = exécution |

Rien n'indique **qui** envoie l'ordre : ni compte, ni signature. Voir [[IEC_104_fonctionnement]] et [[IEC_104_securite]].

### Le module SIPROTEC
Un seul paquet UDP de 18 octets vers le port **50000** fige le relais jusqu'à un redémarrage manuel [S1]. Or un relais de protection coupe la ligne en cas de surcharge ou de court-circuit. Le neutraliser puis remettre la ligne sous tension expose à une **destruction de matériel**.

Dans la fiche MITRE, cet outil est décrit comme laissant la ligne sans protection [S4]. À Kiev, il **n'a pas fonctionné** : selon l'analyse de Dragos, une erreur de développement l'a rendu inerte [S6]. Les paquets sont partis vers de mauvaises adresses IP [S7]. L'intention supposée par Dragos : priver la ligne de protection au moment où les opérateurs la remettent sous tension [S7]. C'est une analyse, pas un aveu des attaquants.

### Avant l'attaque : dans le réseau
| Action | Détail [S3] |
|---|---|
| Déplacement | Comptes valides, VPN, machines à deux réseaux |
| Pivot | Serveur **MS-SQL**, avec `xp_cmdshell` |
| Vol de comptes | Mimikatz, lancé en mémoire par PowerShell |
| Comptes créés | `admin` et `система` (« système ») |
| Discrétion | Exécutables renommés en `.txt` ; journaux Windows désactivés |

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Client IEC 104 **nouveau**, ou deux clients pour une même station | Réseau du poste |
| Parcours régulier d'IOA voisines | Réseau du poste |
| Connexions au port 102 vers **toutes** les adresses d'un sous-réseau | Sonde |
| Processus de communication arrêté puis port série repris | Passerelle |
| Commande sans sélection correspondante dans la supervision | Comparaison des journaux |
| `notepad.exe` qui sort sur Internet | Pare-feu |

### Comparaison avec 2015
| | 2015 | 2016 |
|---|---|---|
| Qui ouvre les disjoncteurs ? | Des humains, à la souris | Un programme, à heure fixe |
| Protocoles | Ceux de l'IHM | Quatre, natifs |
| Passage à l'échelle | Limité par le nombre d'opérateurs | Copie possible sur d'autres sites, après configuration |

## Risques et attaques
### Techniques, selon MITRE [S4]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Remote System Discovery: Port Scan* | T0846.001 | Recherche sur le port 102 |
| *Remote System Information Discovery* | T0888 | Listes MMS et OPC |
| *Brute Force I/O* | T0806 | Parcours des IOA |
| *Unauthorized Message: Command Message* | T1692.001 | Ordres d'ouverture |
| *Block Communications: Serial COM* | T1695.001 | Ports série occupés |
| *Denial of Service*, *Loss of Protection* | T0814, T0837 | Relais SIPROTEC visés ; l'outil n'a pas fonctionné [S6] |
| *Activate Firmware Update Mode* | T0800 | Relais placé en mode de mise à jour |
| *Manipulation of View* | T0832 | État faux par OPC |
| *Data Destruction* | T0809 | Fichiers de configuration, dont ABB PCM600 |
| *Service Stop* | T0881 | Arrêt du logiciel légitime |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Un protocole sans authentification obéit à tous | N'accepter que la bonne adresse, sur un réseau séparé, avec contrôle du contenu |
| L'apprentissage se fait sur votre réseau | Tout balayage dans un poste électrique est un incident |
| La sécurité électrique est elle-même visée | Corriger les relais, protéger leur accès d'ingénierie |
| L'effacement suit l'attaque | Fichiers de configuration des postes sauvegardés **hors ligne** |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S5] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S5] |
| Protocoles non sécurisés désactivés (R153) | Essentiel | Recommandation | [S5] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S5] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S5] |
| Équipements raccordés identifiés et validés (R188) | Essentiel | Recommandation | [S5] |
| Modifications de paramètres journalisées (R206) | Essentiel | Recommandation | [S5] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S5] |
| Filtrage du contenu IEC 104 : types d'ordres et IOA autorisés par source | Renforcé | Avis | WerbSavoir |
| Relais SIPROTEC corrigés contre CVE-2015-5374 | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : décoder des trames IEC 104 enregistrées et reconnaître un parcours d'adresses. Aucun paquet n'est envoyé.

**`trames.txt`**
```text
10.30.0.10 680E000000002D010600010064000081
10.30.0.10 680E020000002D010600010064000001
10.30.0.66 680E000000002D01060001000A000080
10.30.0.66 680E020000002D01060001000A000000
10.30.0.66 680E040000002D01060001000B000080
10.30.0.66 680E060000002D01060001000B000000
10.30.0.66 680E080000002D01060001000C000080
10.30.0.66 680E0A0000002D01060001000C000000
```

**`lire104.py`**
```python
# lire104.py trames.txt adresse_du_superviseur : décode des commandes IEC 104
import sys
TYPES = {45: "commande simple", 46: "commande double"}
ioas = {}
for l in open(sys.argv[1], encoding="utf-8"):
    src, h = l.split(); b = bytes.fromhex(h)
    assert b[0] == 0x68 and b[1] == len(b) - 2, "trame mal formée"
    typ, cause, station = b[6], b[8] & 0x3F, int.from_bytes(b[10:12], "little")
    ioa, q = int.from_bytes(b[12:15], "little"), b[15]
    phase = "sélection" if q & 0x80 else "exécution"
    alerte = "" if src == sys.argv[2] else "  <-- SOURCE INCONNUE"
    print(f"{src} {TYPES.get(typ, typ)} station {station} IOA {ioa} {phase} {'marche' if q & 1 else 'arrêt'}{alerte}")
    ioas.setdefault(src, []).append(ioa)
for src, v in ioas.items():
    u = sorted(set(v))
    if len(u) >= 3 and u == list(range(u[0], u[-1] + 1)):
        print(f"PARCOURS : {src} commande les IOA {u[0]} à {u[-1]} à la suite")
```

```bash
python3 lire104.py trames.txt 10.30.0.10
```

Résultat obtenu :
```text
10.30.0.10 commande simple station 1 IOA 100 sélection marche
10.30.0.10 commande simple station 1 IOA 100 exécution marche
10.30.0.66 commande simple station 1 IOA 10 sélection arrêt  <-- SOURCE INCONNUE
10.30.0.66 commande simple station 1 IOA 10 exécution arrêt  <-- SOURCE INCONNUE
10.30.0.66 commande simple station 1 IOA 11 sélection arrêt  <-- SOURCE INCONNUE
10.30.0.66 commande simple station 1 IOA 11 exécution arrêt  <-- SOURCE INCONNUE
10.30.0.66 commande simple station 1 IOA 12 sélection arrêt  <-- SOURCE INCONNUE
10.30.0.66 commande simple station 1 IOA 12 exécution arrêt  <-- SOURCE INCONNUE
PARCOURS : 10.30.0.66 commande les IOA 10 à 12 à la suite
```

Données **fictives**.

**Questions**
1. La sélection avant exécution protège-t-elle d'un attaquant ? *Non : elle protège d'une erreur de manipulation.*
2. Un pare-feu qui autorise le port 2404 bloque-t-il cette attaque ? *Oui si la source est inconnue, non si l'attaquant tient le superviseur.*

## Fiches liées
- [[Attaque_Industroyer2]]
- [[Attaque_Ukraine_2015_BlackEnergy]]
- [[IEC_104_securite]]
- [[IEC_61850_securite]]
- [[OPC_Classic]]
- [[DCOM_securite_et_evolutions]]
- [[Attaques_sur_les_automates_et_lecons]]

## Sources
- [S1] *Win32/Industroyer: A new threat for industrial control systems*, ESET, version 2017, 2017-06-12 — https://web-assets.esetstatic.com/wls/2017/06/Win32_Industroyer.pdf
- [S2] *Industroyer2: Industroyer reloaded*, ESET (WeLiveSecurity), version page consultée, 2022-04-12 — https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
- [S3] *2016 Ukraine Electric Power Attack (C0025)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0025/
- [S4] *Industroyer (S0604)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S6] *Past and Future of Integrity-Based ICS Attacks*, Joe Slowik (Dragos), version 1er trimestre 2019, 2019-10-31 — https://pylos.co/wp-content/uploads/2021/02/Past-and-Future-of-Integrity-Based-ICS-Attacks.pdf
- [S7] *New Clues Show How Russia's Grid Hackers Aimed for Physical Destruction*, WIRED (presse), version page consultée, 2019-09-12 — https://www.wired.com/story/russia-ukraine-cyberattack-power-grid-blackout-destruction/
