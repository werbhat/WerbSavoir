---
id: SAV-12-012
titre: PROFIBUS DP et PA
domaine: 12_Protocoles_OT
sous_domaine: Terrain_et_automates/PROFIBUS
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "PROFIBUS - présentation de la technologie"
    organisme: PROFIBUS & PROFINET International
    version: "page consultée"
    date: 2026-12-26
    url: https://www.profibus.com/technologies/profibus
  - titre: "Introduction to ProfiBus DP"
    organisme: Acromag
    version: "698A"
    date: 2026-12-26
    url: https://www.acromag.com/wp-content/uploads/2019/06/Acromag_Intro_ProfibusDP_698A.pdf
  - titre: "pyprofibus - fdl.py et dp.py (code source)"
    organisme: M. Büsch
    version: "branche master"
    date: 2026-12-26
    url: https://github.com/mbuesch/pyprofibus/blob/master/pyprofibus/fdl.py
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "Rogue Master (T0848)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0848/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# PROFIBUS DP et PA

## L'essentiel en 3 lignes
- PROFIBUS relie un automate à ses entrées-sorties par un **bus série** ; PROFINET est son successeur sur Ethernet.
- Deux variantes : **DP** sur RS-485, rapide, et **PA** pour les procédés, avec alimentation par le câble [S1].
- Aucune authentification : qui accède au câble peut parler **au nom du maître**.

## Fonctionnement
### Deux variantes
| | PROFIBUS DP | PROFIBUS PA |
|---|---|---|
| Usage | Machines, ateliers | Chimie, eau, zones à risque d'explosion |
| Support | RS-485, de 9,6 kbit/s à **12 Mbit/s** [S1] | MBP : données **et** énergie sur la même paire [S1] |
| Courant fourni | – | 10 à 15 mA par appareil, valeur courante [S1] |
| Lien entre les deux | Coupleur DP/PA [S1] | |

### Le bus en chiffres
| Point | Valeur |
|---|---|
| Stations | 126 au plus [S2] |
| Par segment, sans répéteur | 32 [S2] |
| Adresse 126 | Esclave neuf, en attente d'adresse [S2] |
| Adresse 127 | Diffusion à tous [S2] |
| Vitesse | Fixée par le maître, détectée par les esclaves [S2] |

Plus la vitesse monte, plus le segment autorisé est court. Terminaison aux deux bouts, voir [[Liaisons_serie_RS232_RS422_RS485_UART]].

### Les rôles
| Station [S2] | Rôle |
|---|---|
| **Maître de classe 1** | L'automate : échange cyclique avec ses esclaves |
| **Maître de classe 2** | Console de réglage ou de diagnostic, présente par moments |
| **Esclave** | Entrées-sorties, variateur, capteur : ne parle que si on l'interroge |

Les maîtres se passent un **jeton** ; seul son détenteur peut interroger [S2]. C'est ce qui rend les temps de réponse prévisibles.

### Démarrage d'un esclave
```text
Mise sous tension
   │  Slave_Diag   « es-tu prêt ? »
   ▼
Set_Prm      paramètres : identifiant, chien de garde
   ▼
Chk_Cfg      la configuration prévue est-elle celle du matériel ?
   ▼
Data_Exchange  échange cyclique, jusqu'au défaut ou à l'arrêt
```
Si le numéro d'identification ou la configuration ne correspond pas, l'esclave **refuse** d'entrer en échange : c'est la première cause de panne à la mise en service.

### Lire un télégramme
| Début [S3] | Nom | Forme |
|---|---|---|
| `10` | SD1, sans données | `10 DA SA FC FCS 16` |
| `68` | SD2, longueur variable | `68 LE LE 68 DA SA FC … FCS 16` |
| `DC` | SD4, jeton | `DC DA SA` |
| `E5` | SC, accusé court | `E5` |

| Champ | Sens |
|---|---|
| DA, SA | Destination, source. Bit 7 à 1 : des points d'accès (SAP) suivent [S3] |
| FC | Type de requête |
| FCS | **Somme** des octets, modulo 256 : simple contrôle de transmission |

| Point d'accès [S3] | Service |
|---|---|
| (aucun) | `Data_Exchange` |
| 55 | Changer l'adresse |
| 58 | Commande globale (*Sync*, *Freeze*) |
| 60 / 61 / 62 | Diagnostic / paramètres / contrôle de configuration |

### Fichier GSD
Chaque appareil a un fichier texte `.gsd` qui décrit ses vitesses, modules et longueurs [S2]. L'outil de configuration s'en sert. Le garder avec le projet : le retrouver dix ans après est difficile.

### Le chien de garde
L'esclave surveille le bus. Sans message pendant le délai fixé, ses sorties prennent un **état défini** [S2]. À vérifier : ce délai est-il activé, et l'état choisi est-il sûr pour les personnes ?

### Diagnostic
| Symptôme | Cause fréquente |
|---|---|
| Tout le bus tombe | Terminaison absente, court-circuit, connecteur ouvert au milieu |
| Une station disparaît par moments | Connecteur, dérivation trop longue |
| Voyant « BF » fixe sur l'esclave | Adresse ou configuration fausse |
| Erreurs à haute vitesse seulement | Câble inadapté, segment trop long |

Le connecteur PROFIBUS porte un interrupteur de terminaison : **ON aux deux extrémités, OFF ailleurs**. C'est le premier point à regarder.

## Risques et attaques
| Attaque | Condition | Conséquence |
|---|---|---|
| Maître parasite [S5] | Prise libre dans une armoire | Sorties commandées, bus perturbé |
| Changement d'adresse (SAP 55) | Idem | Esclave perdu |
| Émission continue | Idem | Arrêt de tous les échanges |
| Poste d'ingénierie compromis | Accès au réseau IT | Programme modifié dans l'automate, donc sur le bus |

**L'exemple à connaître : Stuxnet.** Ce code a visé des automates Siemens par le **poste d'ingénierie**, puis modifié le comportement d'équipements en montrant aux opérateurs des valeurs normales [S4]. L'attaque n'a pas eu besoin de toucher au câble : protéger le bus ne suffit pas, il faut protéger **ce qui le programme**.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Équipements et câbles dans des locaux ou armoires à accès maîtrisé (R184) | Renforcé | Recommandation | [S6] |
| Fonction de console de programmation encadrée (R190) | Essentiel | Recommandation | [S6] |
| Postes d'ingénierie réservés, sans outils de développement en production (R192) | Essentiel | Recommandation | [S6] |
| Prises et connecteurs libres neutralisés (R182) | Essentiel | Recommandation | [S6] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S6] |
| Chien de garde actif, avec un état de repli sûr | Essentiel | Avis | [S2] |
| Schéma du bus, adresses et fichiers GSD conservés avec le projet | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`profibus.py`**
```python
# profibus.py : fabrique et relit des télégrammes PROFIBUS DP (couche 2)
def fcs(d): return sum(d) & 0xFF
def sd1(da, sa, fc): d = bytes([da, sa, fc]); return b"\x10" + d + bytes([fcs(d), 0x16])
def sd2(da, sa, fc, pdu): d = bytes([da, sa, fc]) + pdu; return bytes([0x68, len(d), len(d), 0x68]) + d + bytes([fcs(d), 0x16])
def jeton(da, sa): return bytes([0xDC, da, sa])
SAP = {60: "Slave_Diag", 61: "Set_Prm", 62: "Chk_Cfg", 58: "Global_Control", 59: "Get_Cfg", 56: "RD_Inp", 57: "RD_Outp", 55: "Set_Slave_Add"}
def lire(t):
    if t[0] == 0xDC: return f"jeton        {t[2]:3} -> {t[1]}"
    d = t[1:4] if t[0] == 0x10 else t[4:-2]
    ok = "FCS bon" if fcs(d) == t[-2] else "FCS FAUX"
    da, sa, u = d[0] & 0x7F, d[1] & 0x7F, d[3:]
    if d[0] & 0x80: s = u[0]; return f"{SAP.get(s, 'SAP ' + str(s)):14}{sa:3} -> {da:3}  {u[2:].hex(' ')}  {ok}"
    return f"{'Data_Exchange' if u else 'État demandé':14}{sa:3} -> {da:3}  {u.hex(' ')}  {ok}"
M, S = 2, 5                                                    # maître 2, esclave 5
bus = [jeton(3, 2), sd1(S, M, 0x49),
       sd2(S | 0x80, M | 0x80, 0x6D, bytes([60, 62])),
       sd2(S | 0x80, M | 0x80, 0x5D, bytes([61, 62]) + bytes.fromhex("8814140b809c00")),
       sd2(S | 0x80, M | 0x80, 0x7D, bytes([62, 62]) + b"\x20\x10"),
       sd2(S, M, 0x5D, b"\x01"), sd2(M, S, 0x08, b"\x2a")]
print("Dialogue normal"); [print("  ", lire(t)) for t in bus]
abime = bytearray(bus[5]); abime[7] ^= 1
print("Bruit sur la ligne"); print("  ", lire(bytes(abime)))
print("Appareil étranger se faisant passer pour le maître 2"); print("  ", lire(sd2(S, M, 0x5D, b"\x00")))
```

```bash
python3 profibus.py
```

Résultat obtenu :
```text
Dialogue normal
   jeton          2 -> 3
   État demandé    2 ->   5    FCS bon
   Slave_Diag      2 ->   5    FCS bon
   Set_Prm         2 ->   5  88 14 14 0b 80 9c 00  FCS bon
   Chk_Cfg         2 ->   5  20 10  FCS bon
   Data_Exchange   2 ->   5  01  FCS bon
   Data_Exchange   5 ->   2  2a  FCS bon
Bruit sur la ligne
   Data_Exchange   2 ->   5  00  FCS FAUX
Appareil étranger se faisant passer pour le maître 2
   Data_Exchange   2 ->   5  00  FCS bon
```

Les octets de paramètres et de configuration sont des **exemples** ; un appareil réel impose les siens, décrits dans son fichier GSD.

**Questions**
1. Quelle ligne montre un défaut de transmission ?
2. Qu'est-ce qui distingue la dernière trame d'un ordre légitime du maître 2 ?
3. Pourquoi une sonde réseau placée sur Ethernet ne verrait-elle rien ?

*Réponses :* 1. Celle où le FCS est faux. 2. Rien, dans la trame. 3. Le bus est une liaison série, invisible depuis Ethernet.

## Fiches liées
- [[Liaisons_serie_RS232_RS422_RS485_UART]]
- [[PROFINET_fonctionnement]]
- [[S7comm_securite]]
- [[Comparatif_des_protocoles_OT]]

## Sources
- [S1] *PROFIBUS - présentation de la technologie*, PROFIBUS & PROFINET International, version page consultée, 2026-12-26 — https://www.profibus.com/technologies/profibus
- [S2] *Introduction to ProfiBus DP*, Acromag, version 698A, 2026-12-26 — https://www.acromag.com/wp-content/uploads/2019/06/Acromag_Intro_ProfibusDP_698A.pdf
- [S3] *pyprofibus - fdl.py et dp.py (code source)*, M. Büsch, version branche master, 2026-12-26 — https://github.com/mbuesch/pyprofibus/blob/master/pyprofibus/fdl.py
- [S4] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S5] *Rogue Master (T0848)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0848/
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
