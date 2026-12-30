---
id: SAV-13-099
titre: "Wireshark - HART-IP"
domaine: 13_Guides_outils
sous_domaine: Analyse_reseau/Wireshark_OT
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-29
sources:
  - titre: "Display Filter Reference - HART_IP Protocol"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/dfref/h/hart_ip.html
  - titre: "One Series 1XTX - HART Command Details"
    organisme: United Electric Controls
    version: "page consultée"
    date: 2026-12-29
    url: https://www.ueonline.com/hart/One%20Series%201XTX%20HART%20Command%20Details.pdf
  - titre: "Kurz HART Reference Guide (B-Series)"
    organisme: Kurz Instruments
    version: "page consultée"
    date: 2026-12-29
    url: https://www.kurzinstruments.com/downloads/generic/Kurz_Hart_Reference_Guide.pdf
  - titre: "tshark(1)"
    organisme: Wireshark
    version: "page consultée"
    date: 2026-12-29
    url: https://www.wireshark.org/docs/man-pages/tshark.html
  - titre: "ICS-Security-Tools - pcaps"
    organisme: GitHub, ITI
    version: "page consultée"
    date: 2026-12-29
    url: https://github.com/ITI/ICS-Security-Tools
  - titre: "Remote System Information Discovery (T0888)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0888/
  - titre: "Point & Tag Identification (T0861)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0861/
  - titre: "Modify Parameter (T0836)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0836/
  - titre: "Device Restart/Shutdown (T0816)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T0816/
  - titre: "Unauthorized Message - Command Message (T1692.001)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-29
    url: https://attack.mitre.org/techniques/T1692/001/
  - titre: "Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)"
    organisme: NIST
    version: "Rev. 3, 2023-09"
    date: 2026-12-29
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2026-12-29
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wireshark : HART-IP

## L'essentiel en 3 lignes
- HART-IP transporte jusqu'aux **capteurs** les commandes HART. Filtre : **`hart_ip`** ; la commande est dans **`hart_ip.pt.command`**.
- En UDP, le port **5094** ne sert parfois qu'à **ouvrir** la session : la suite passe par un autre port, et un filtre sur 5094 manque presque tout.
- Les ordres discrets : changer l'**échelle** (35), l'**amortissement** (34) ou **figer le courant** (40) fausse une mesure sans rien arrêter.

> Le protocole est présenté dans [[Autres_protocoles_constructeurs]]. Ici, on apprend à le **lire**.

## Fonctionnement
### Une enveloppe et une commande
```text
Poste ──HART-IP (Ethernet)──► Passerelle ──HART (boucle 4-20 mA ou sans fil)──► Capteurs
```
| Étage | Champs [S1] | Question |
|---|---|---|
| Enveloppe | `hart_ip.message_type`, `hart_ip.message_id`, `hart_ip.status` | Demande ou réponse ? Session ou commande ? |
| Commande transportée | `hart_ip.pt.command`, `hart_ip.pt.long_address` | Quel ordre, à quel instrument ? |
| Réponse | `hart_ip.pt.response_code`, `hart_ip.pt.device_status`, `hart_ip.pt.rsp.*` | Accepté ? Quel état ? Quelle valeur ? |

L'adresse IP est celle de la **passerelle**. L'instrument est désigné par `hart_ip.pt.long_address`, ici `264e0000d2`. Compter les adresses IP ne donne pas le nombre de capteurs.

### Les messages de l'enveloppe
| `hart_ip.message_id` | Message |
|---|---|
| 0 | Ouverture de session |
| 1 | Fermeture |
| 2 | Maintien |
| **3** | **Commande transportée** (*pass through*) |

`hart_ip.message_type` vaut 0 pour une demande, 1 pour une réponse.

### Les commandes
Numéros relevés dans la documentation de deux constructeurs [S2] [S3] :

| Commande | Rôle | Vigilance |
|---|---|---|
| 0 | Identité | Normal ; d'un inconnu : inventaire |
| 1, 2, 3, 9 | Mesures, courant | Normal |
| 12, 13, 20 | Message, repère, repère long | Lecture |
| 48 | État détaillé | Diagnostic |
| **6** | Adresse de l'instrument | Le fait « disparaître » |
| **17**, **18**, **22** | Message, **repère**, repère long | Confond deux capteurs |
| **34** | **Amortissement** | Une dérive rapide devient invisible |
| **35**, **36**, **37** | **Échelle de mesure** | Valeur **fausse** affichée |
| 38 | Effacement du témoin « configuration modifiée » | Efface une **trace** |
| **40** | **Courant figé** | La mesure ne bouge plus |
| **42** | **Redémarrage** | Mesure perdue quelques instants |
| **44** | Unité | Valeur mal interprétée |
| **45**, **46** | Réglage du zéro et du gain du courant | Décalage permanent |
| **71** | Verrouillage | Empêche une intervention |

Au-delà, les numéros sont propres à chaque constructeur : la commande 140, par exemple, modifie les minimums et maximums enregistrés chez l'un d'eux [S2]. Il faut la notice de l'instrument.

### L'état de l'instrument
Chaque réponse porte un octet d'état, `hart_ip.pt.device_status` [S3] :

| Bit | Sens |
|---|---|
| `0x80` | Défaut de l'instrument |
| **`0x40`** | **Configuration modifiée** |
| `0x20` | Vient de redémarrer |
| `0x10` | Autres informations disponibles : commande 48 |
| **`0x08`** | **Courant figé** |
| `0x04` | Courant en butée |
| `0x02` / `0x01` | Mesure hors limites : secondaire / principale |

**C'est le meilleur indice de cette fiche :** `0x40` signale un changement de réglage même si la capture a commencé **après** la modification. Et `0x08` trahit une mesure figée, que l'écran de supervision présente comme parfaitement stable.

## Aide-mémoire
### Filtres
| Question | Filtre |
|---|---|
| Tout HART-IP | `hart_ip && !icmp` |
| Ouverture de session | `hart_ip.message_type == 0 && hart_ip.message_id == 0` |
| Commandes envoyées | `hart_ip.message_type == 0 && hart_ip.pt.command` |
| **Modifications de l'instrument** † | `hart_ip.message_type == 0 && hart_ip.pt.command in {6,17,18,19,22,34,35,36,37,40,44,45,46,71}` |
| **Échelle ou unité changée** † | `hart_ip.message_type == 0 && hart_ip.pt.command in {35,36,37,44}` |
| **Courant figé** † | `hart_ip.message_type == 0 && hart_ip.pt.command == 40` |
| **Redémarrage** † | `hart_ip.message_type == 0 && hart_ip.pt.command == 42` |
| Témoin de modification effacé ° | `hart_ip.message_type == 0 && hart_ip.pt.command == 38` |
| **Configuration modifiée** | `hart_ip.pt.device_status & 0x40` |
| Instrument en défaut | `hart_ip.pt.device_status & 0x80` |
| Courant figé, vu dans l'état ° | `hart_ip.pt.device_status & 0x08` |
| Commande refusée † | `hart_ip.message_type == 1 && hart_ip.pt.response_code != 0` |
| Erreur de session ° | `hart_ip.message_type == 1 && hart_ip.status != 0` |

*† : vérifié sur des trames fabriquées pour l'essai ; la capture publique étudiée ne contient que des lectures. ° : filtre accepté par TShark, aucune trame correspondante.*

`!icmp` n'est pas un détail : un message d'erreur ICMP recopie le début du paquet refusé, et Wireshark décode cette **copie** comme du HART-IP. Dans la capture étudiée, on passe de 48 à 49 trames.

### Commandes prêtes à l'emploi
```bash
# quelles commandes, vers quels instruments ?
tshark -n -r f.pcap -Y "hart_ip.message_type==0 && hart_ip.pt.command && !icmp" -T fields -e ip.src -e ip.dst -e hart_ip.pt.long_address -e hart_ip.pt.command | sort | uniq -c | sort -rn

# instruments identifiés : fabricant, version HART
tshark -n -r f.pcap -Y "hart_ip.pt.rsp.hart_univ_rev" -T fields -e ip.src -e hart_ip.pt.rsp.manufacturer_Id -e hart_ip.pt.rsp.hart_univ_rev | sort -u

# instruments dont la configuration a changé
tshark -n -r f.pcap -Y "hart_ip.pt.device_status & 0x40" -T fields -e ip.src -e hart_ip.pt.long_address -e hart_ip.pt.device_status | sort | uniq -c

# session UDP commencée avant la capture : forcer le décodage du port
tshark -n -r f.pcap -d udp.port==5095,hart_ip -Y hart_ip
```

## Cas d'usage commentés
### 1. Le port qui change
`hart_ip.pcap` [S5], première session, en UDP :

| Trame | Échange | Port côté passerelle |
|---|---|---|
| 1 | Ouverture demandée | **5094** |
| 2 | Ouverture acceptée | **5095** |
| 3 et suivantes | Toutes les commandes | **5095** |

La passerelle répond **depuis un autre port**, et le poste poursuit avec lui. Conséquences mesurées :

| Méthode | Trames UDP trouvées |
|---|---|
| `udp.port == 5094` | **1** |
| `udp.port == 5095` | 24 |
| `hart_ip`, capture complète | Toutes |
| `hart_ip`, capture commencée **après** l'ouverture | **0** : Wireshark affiche « UDP » |

Trois leçons :
- un filtre de **capture** `udp port 5094` perdrait la session : filtrer sur l'adresse de la passerelle ;
- une règle de pare-feu ou de détection limitée à 5094 a le même angle mort ;
- si un trafic UDP inconnu entoure une passerelle HART, essayer `-d udp.port==5095,hart_ip`.

La seconde session, en **TCP**, reste sur 5094 de bout en bout.

### 2. L'inventaire d'une passerelle
Dans chaque session, neuf lectures se suivent toutes les 50 ms : 0, 1, 2, 3, 9, 12, 13, 20, 48. Puis plus rien, sauf un maintien 30 secondes plus tard. Tout est lu **une** fois, dans l'ordre : c'est un outil qui se connecte et fait l'inventaire, pas une supervision, qui relirait les mêmes mesures en boucle.

Ce qu'il apprend [S6] :

| Lecture | Valeur |
|---|---|
| Version HART | 7 |
| Fabricant | code 38 |
| Repère long | `wihartgw` |
| Mesure principale | 0, sans unité ; courant : aucune valeur |

Pas de mesure, un repère en « gw » : l'interlocuteur est la **passerelle** elle-même, qui se présente comme un instrument. Les vrais capteurs sont derrière.

### 3. Un état qui mérite une question
Toutes les réponses portent l'état `0xd0`, soit `0x80` + `0x40` + `0x10` : défaut, configuration modifiée, informations complémentaires disponibles. Rien dans la capture n'explique la modification : elle est **antérieure**. Sur un site réel, deux questions suivent : qui a changé quoi, et pourquoi le témoin n'a-t-il pas été remis à zéro après l'intervention ?

À l'inverse, une commande **38** sans intervention prévue efface ce témoin : c'est un geste à surveiller.

### 4. Une écriture d'échelle
Trames fabriquées pour l'essai :
```text
ÉCRITURE 35 : ÉCHELLE de mesure, instrument 264e0000d2
   réponse : REFUS code 7
```
Le code 7 signifie, pour cette commande, « protection en écriture active » [S3]. L'instrument a refusé, la tentative reste. Le sens d'un code dépend de la **commande** : le vérifier dans la notice avant de conclure.

Si l'ordre passe, l'instrument traduit la pression avec sa nouvelle échelle, tandis que l'automate garde l'ancienne. Exemple : échelle 0-150 bar dans l'instrument, 0-100 dans l'automate. À 75 bar, le courant est de 12 mA, et l'automate affiche **50**. Aucune alarme, aucune coupure.

## Erreurs fréquentes
| Erreur | Conséquence | Correction |
|---|---|---|
| Filtrer sur le port 5094 | Une trame UDP sur 25 vue | Filtrer `hart_ip`, ou l'adresse de la passerelle |
| Commencer la capture en cours de session | « UDP » sans décodage | `-d udp.port==5095,hart_ip` |
| Oublier `!icmp` | Trame fantôme | L'ajouter |
| Confondre passerelle et capteur | Inventaire faux | Lire `hart_ip.pt.long_address` |
| Chercher l'instrument de la toute première commande | Adresse longue absente : l'identité est demandée à l'adresse **courte** | `hart_ip.pt.short_addr` |
| Interpréter un code de réponse sans la commande | Mauvais diagnostic | Notice de l'instrument |

## Risques et attaques
| Observation | Technique MITRE |
|---|---|
| 0, 13, 20, 48 enchaînés par un inconnu | Recherche d'informations [S6] |
| Lecture des repères de tous les instruments | Identification des points de mesure [S7] |
| 34, 35, 36, 37, 44, 45, 46 | Modification de paramètres [S8] |
| 40 | Commande non autorisée : mesure figée [S10] |
| 42 | Redémarrage [S9] |

**Ce que la capture ne dit pas :** la valeur **réelle** du procédé. Un capteur dont l'échelle est faussée répond avec assurance. Comparer avec un second capteur, ou avec un manomètre sur place.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Passerelle joignable depuis le seul système de gestion des instruments, **tous ports** confondus | Essentiel | Avis | — |
| Écoute passive plutôt que balayage actif | Essentiel | Recommandation | [S11] |
| Protection en écriture active sur l'instrument, quand elle existe | Essentiel | Avis | — |
| Contrôle périodique du témoin `0x40` et des échelles de référence | Renforcé | Avis | — |
| Détection d'intrusion (R211) | Renforcé | Recommandation | [S12] |
| Corrélation avec les journaux d'exploitation (R210) | Élevé | Recommandation | [S12] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

Tous les instruments n'ont pas cette protection : la notice Kurz B-Series, par exemple, indique que l'appareil **n'en possède pas** [S3]. Le vérifier modèle par modèle ; à défaut, tout repose sur l'accès au réseau.

**Limite :** une modification faite **sur place**, avec une console branchée sur la boucle, n'apparaît jamais sur Ethernet. Seul l'octet d'état la révèle ensuite.

## Exercice pratique en lab isolé
> Lab isolé uniquement. L'exercice lit un fichier : aucune trame n'est émise.

Objectif : dérouler les deux sessions et comparer leurs **ports**.

**Préparation** (Internet nécessaire, capture publique [S5]) :
```bash
apt-get install -y tshark python3 curl
mkdir -p ~/lab && cd ~/lab
curl -sLO https://github.com/ITI/ICS-Security-Tools/raw/master/pcaps/hart/hart_ip.pcap
```

**`hartip_journal.py`**, qui s'appuie sur `tshark` [S4]
```python
import subprocess, sys
N = {0: "identité", 1: "mesure principale", 2: "courant de boucle", 3: "mesures et courant", 6: "ADRESSE", 9: "variables avec état", 12: "message", 13: "repère, description, date", 17: "MESSAGE", 18: "REPÈRE, description, date",
     20: "repère long", 22: "REPÈRE LONG", 34: "AMORTISSEMENT", 35: "ÉCHELLE de mesure", 36: "HAUT D'ÉCHELLE", 37: "BAS D'ÉCHELLE", 38: "effacement du témoin de changement", 40: "COURANT FIGÉ ou libéré", 41: "autotest", 42: "REDÉMARRAGE", 44: "UNITÉ",
     45: "RÉGLAGE du zéro du courant", 46: "RÉGLAGE du gain du courant", 48: "état détaillé", 71: "VERROUILLAGE"}
ECRIT = {6, 17, 18, 19, 22, 34, 35, 36, 37, 38, 40, 41, 42, 44, 45, 46, 47, 59, 71}
MSG = {"0": "OUVERTURE de session", "1": "fermeture de session", "2": "maintien"}
c = ["frame.time_relative", "ip.src", "udp.dstport", "tcp.dstport", "hart_ip.message_type", "hart_ip.message_id", "hart_ip.pt.long_address", "hart_ip.pt.short_addr", "hart_ip.pt.command", "hart_ip.pt.response_code", "hart_ip.pt.rsp.pv", "hart_ip.pt.rsp.tag",
     "hart_ip.pt.rsp.hart_univ_rev", "hart_ip.pt.rsp.manufacturer_Id"]
for f in sys.argv[1:]:
    a = ["tshark", "-n", "-r", f, "-Y", "hart_ip && !icmp", "-T", "fields", "-E", "occurrence=f"] + [x for y in c for x in ("-e", y)]
    print("==", f)
    for l in subprocess.run(a, capture_output=True, text=True).stdout.splitlines():
        t, s, pu, pt, typ, mid, adr, court, cmd, code, pv, tag, rev, fab = l.split("\t"); tete = f"{float(t):7.2f} s  {s:14} " + (f"UDP -> {pu:5}" if pu else f"TCP -> {pt:5}")
        if mid in MSG:
            if typ == "0": print(tete, MSG[mid])
        elif cmd:
            n = int(cmd); nom = N.get(n, "commande")
            if typ == "0": print(tete, f"{'ÉCRITURE' if n in ECRIT else 'lecture'} {n} : {nom}, instrument {adr or 'à l’adresse courte ' + court}")
            else:
                info = [x for x in (f"mesure {pv}" if pv else "", f"repère « {tag} »" if tag else "", f"HART {rev}, fabricant {fab}" if rev else "", f"REFUS code {code}" if code not in ("", "0") else "") if x]
                if info: print(tete, "   réponse :", " ; ".join(info))
```

```bash
python3 hartip_journal.py hart_ip.pcap
```
**Résultat obtenu lors de l'essai** (TShark 4.4.19)
```text
== hart_ip.pcap
   0.00 s  192.168.0.101  UDP -> 5094  OUVERTURE de session
   0.05 s  192.168.0.101  UDP -> 5095  lecture 0 : identité, instrument 264e0000d2
   0.05 s  192.168.0.10   UDP -> 49905    réponse : HART 7, fabricant 38
   0.10 s  192.168.0.101  UDP -> 5095  lecture 1 : mesure principale, instrument 264e0000d2
   0.10 s  192.168.0.10   UDP -> 49905    réponse : mesure 0
   0.15 s  192.168.0.101  UDP -> 5095  lecture 2 : courant de boucle, instrument 264e0000d2
   0.20 s  192.168.0.101  UDP -> 5095  lecture 3 : mesures et courant, instrument 264e0000d2
   0.21 s  192.168.0.10   UDP -> 49905    réponse : mesure 0
   0.26 s  192.168.0.101  UDP -> 5095  lecture 9 : variables avec état, instrument 264e0000d2
   0.31 s  192.168.0.101  UDP -> 5095  lecture 12 : message, instrument 264e0000d2
   0.36 s  192.168.0.101  UDP -> 5095  lecture 13 : repère, description, date, instrument 264e0000d2
   0.36 s  192.168.0.10   UDP -> 49905    réponse : repère « @@@@@@@@ »
   0.41 s  192.168.0.101  UDP -> 5095  lecture 20 : repère long, instrument 264e0000d2
   0.42 s  192.168.0.10   UDP -> 49905    réponse : repère « wihartgw »
   0.46 s  192.168.0.101  UDP -> 5095  lecture 48 : état détaillé, instrument 264e0000d2
  30.47 s  192.168.0.101  UDP -> 5095  maintien
  34.71 s  192.168.0.101  UDP -> 5095  fermeture de session
  36.73 s  192.168.0.101  TCP -> 5094  OUVERTURE de session
  36.78 s  192.168.0.101  TCP -> 5094  lecture 0 : identité, instrument à l’adresse courte 0
  36.78 s  192.168.0.10   TCP -> 49559    réponse : HART 7, fabricant 38
  36.83 s  192.168.0.101  TCP -> 5094  lecture 1 : mesure principale, instrument 264e0000d2
  36.84 s  192.168.0.10   TCP -> 49559    réponse : mesure 0
  36.88 s  192.168.0.101  TCP -> 5094  lecture 2 : courant de boucle, instrument 264e0000d2
  36.94 s  192.168.0.101  TCP -> 5094  lecture 3 : mesures et courant, instrument 264e0000d2
  36.94 s  192.168.0.10   TCP -> 49559    réponse : mesure 0
  36.99 s  192.168.0.101  TCP -> 5094  lecture 9 : variables avec état, instrument 264e0000d2
  37.04 s  192.168.0.101  TCP -> 5094  lecture 12 : message, instrument 264e0000d2
  37.09 s  192.168.0.101  TCP -> 5094  lecture 13 : repère, description, date, instrument 264e0000d2
  37.10 s  192.168.0.10   TCP -> 49559    réponse : repère « @@@@@@@@ »
  37.14 s  192.168.0.101  TCP -> 5094  lecture 20 : repère long, instrument 264e0000d2
  37.15 s  192.168.0.10   TCP -> 49559    réponse : repère « wihartgw »
  37.20 s  192.168.0.101  TCP -> 5094  lecture 48 : état détaillé, instrument 264e0000d2
  67.20 s  192.168.0.101  TCP -> 5094  maintien
  70.83 s  192.168.0.101  TCP -> 5094  fermeture de session
```

**Questions**
1. Vers quel port part l'ouverture UDP, et vers lequel partent les commandes suivantes ?
2. Combien de commandes modifient l'instrument ?
3. Pourquoi la première commande TCP n'indique-t-elle pas d'adresse longue ?
4. Une règle de pare-feu n'autorise que UDP 5094 : cet outil fonctionnerait-il ?

*Réponses :* 1. 5094, puis 5095. 2. Aucune : seulement des lectures. 3. Le poste ne connaît pas encore l'instrument ; la réponse à la commande 0 lui donne l'identité. 4. L'ouverture partirait, mais la réponse et la suite, sur 5095, seraient bloquées ; en TCP, avec 5094 ouvert, tout passerait.

## Fiches liées
- [[Wireshark_OT_profil_et_methode]]
- [[Autres_protocoles_constructeurs]]
- [[Wireshark_Modbus]]
- [[Analyser_le_trafic_OT_avec_Wireshark]]
- [[Preservation_des_preuves]]

## Sources
- [S1] *Display Filter Reference - HART_IP Protocol*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/dfref/h/hart_ip.html
- [S2] *One Series 1XTX - HART Command Details*, United Electric Controls, version page consultée, 2026-12-29 — https://www.ueonline.com/hart/One%20Series%201XTX%20HART%20Command%20Details.pdf
- [S3] *Kurz HART Reference Guide (B-Series)*, Kurz Instruments, version page consultée, 2026-12-29 — https://www.kurzinstruments.com/downloads/generic/Kurz_Hart_Reference_Guide.pdf
- [S4] *tshark(1)*, Wireshark, version page consultée, 2026-12-29 — https://www.wireshark.org/docs/man-pages/tshark.html
- [S5] *ICS-Security-Tools - pcaps*, GitHub, ITI, version page consultée, 2026-12-29 — https://github.com/ITI/ICS-Security-Tools
- [S6] *Remote System Information Discovery (T0888)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0888/
- [S7] *Point & Tag Identification (T0861)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0861/
- [S8] *Modify Parameter (T0836)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0836/
- [S9] *Device Restart/Shutdown (T0816)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T0816/
- [S10] *Unauthorized Message - Command Message (T1692.001)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-29 — https://attack.mitre.org/techniques/T1692/001/
- [S11] *Guide to Operational Technology (OT) Security (SP 800-82 Rev. 3)*, NIST, version Rev. 3, 2023-09, 2026-12-29 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-82r3.pdf
- [S12] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2026-12-29 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
