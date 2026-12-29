---
id: SAV-14-073
titre: FrostyGoop, janvier 2024 - 600 immeubles sans chauffage, par Modbus
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Impact of FrostyGoop ICS Malware on Connected OT Systems"
    organisme: Dragos
    version: "07/2024"
    date: 2024-07-01
    url: https://hub.dragos.com/hubfs/Reports/Dragos-FrostyGoop-ICS-Malware-Intel-Brief-0724_r2.pdf
  - titre: "FrostyGoop Incident (C0041)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0041/
  - titre: "FrostyGoop (S1165)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1165/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# FrostyGoop, janvier 2024 : 600 immeubles sans chauffage, par Modbus

## L'essentiel en 3 lignes
- En **janvier 2024**, en Ukraine, plus de **600 immeubles** perdent le chauffage pendant près de deux jours, par températures négatives [S1].
- Des ordres **Modbus** ordinaires ont faussé les mesures de régulateurs ENCO.
- Le programme utilisé, écrit en Go, n'était reconnu par **aucun** antivirus lors de sa découverte.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | Janvier 2024 ; logiciel découvert en avril 2024 [S1] |
| Victime | Entreprise municipale de chauffage, Ukraine [S1] |
| Cible | Régulateurs **ENCO**, protocole Modbus TCP, port 502 |
| Durée | Près de deux jours [S1] |
| Auteur | Non désigné dans les sources ouvertes ici |
| Particularité | Premier logiciel connu à **nuire** par Modbus TCP [S1] |

### Déroulé
```text
Routeur exposé, faille non déterminée --> webshell --> vol de comptes (SAM)
      --> réseau à plat : serveurs, routeurs et régulateurs ensemble
            --> micrologiciel des régulateurs ramené à une version SANS surveillance
            --> écritures Modbus --> mesures fausses --> le chauffage s'arrête
```
| Étape | Détail [S2] |
|---|---|
| Installation | Webshell dérivé de ReGeorg |
| Connexions | L2TP vers des adresses à Moscou |
| Aveuglement | Micrologiciel ancien, sans fonction de surveillance |
| Effet | Paramètres modifiés, mesures incorrectes |

### Le programme
Il ne fait que trois choses [S1] :
| Code Modbus | Fonction |
|---|---|
| 3 | Lire des registres |
| 6 | Écrire un registre |
| 16 | Écrire plusieurs registres |

Il reçoit une adresse, un registre, une valeur, ou un fichier JSON ; un second fichier peut fixer une heure de départ. Il s'appuie sur une bibliothèque Modbus publique. **C'est un outil d'automaticien** : rien, dans le programme lui-même, n'est malveillant. Voilà pourquoi l'antivirus se tait.

### Ce que voit la sonde
```text
00 01 | 00 00 | 00 06 | FE | 06 | 00 2A | 02 58
 n°     zéro    long.   unité  écrire reg. 42  600
```
Rien n'indique l'expéditeur, son nom ou son droit. Voir [[Modbus_securite]].

### Pourquoi ce fut si long à réparer
1. Les régulateurs sont **nombreux et dispersés**.
2. Les mesures étaient fausses : il fallait les vérifier sur place.
3. Le micrologiciel avait changé : la surveillance ne revenait pas d'elle-même.
4. Dans une ville gelée, l'eau immobile dans les tuyaux menace le réseau lui-même. *(Avis de l'auteur.)*

### Points discutés
| Sujet | État |
|---|---|
| Usage de FrostyGoop dans cette attaque | **Évaluation** de Dragos ; confiance modérée sur le ciblage des régulateurs ENCO [S1] |
| Rôle du fichier trouvé | Exemple nommé `task_test`, d'abord pris pour un essai [S1] |
| Port 502 exposé | Dragos compte plus de 46 000 équipements Modbus visibles sur Internet [S1] |

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Écriture Modbus depuis une adresse jamais vue | Sonde |
| Micrologiciel qui **recule** | Inventaire régulier des versions |
| Connexion L2TP sortante | Pare-feu |
| Température affichée incohérente avec le retour d'eau | Conduite |

## Risques et attaques
### Techniques, selon MITRE [S2] [S3]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Exploit Public-Facing Application* | T1190 | Routeur, sans doute |
| *Server Software Component: Web Shell* | T1505.003 | Maintien |
| *OS Credential Dumping: SAM* | T1003.002 | Comptes locaux |
| *Commonly Used Port* | T0885 | TCP 502 |
| *Monitor Process State* | T0801 | Lecture de registres |
| *Modify Parameter* | T0836 | Écriture de registres |
| *Modify Firmware: System Firmware* | T1693.001 | Retour à une version ancienne |
| *Loss of View* | T0829 | Surveillance perdue |
| *Loss of Availability* | T0826 | Chauffage arrêté |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Modbus obéit à tous | N'autoriser que le superviseur ; écritures bloquées ailleurs |
| L'antivirus ne verra rien | Surveiller les **ordres**, pas les fichiers |
| Une version plus ancienne est une alarme | Bloquer ou signaler tout retour en arrière |
| Le réseau à plat donne tout | Séparer routeur, serveurs et régulateurs |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S4] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S4] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S4] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S4] |
| Intégrité des logiciels et programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S4] |
| Liaisons entre sites maîtrisées (R136) | Renforcé | Recommandation | [S4] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S4] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S4] |
| Pare-feu industriel : code 3 permis, codes 6 et 16 réservés au superviseur | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : décoder des trames Modbus enregistrées et appliquer une politique d'écriture. Rien n'est envoyé.

**`trames.txt`**
```text
10.8.0.5 00010000000601030010000A
10.8.0.5 00020000000601060010003C
10.8.0.99 00010000000601030000007D
10.8.0.99 000200000006010600100000
10.8.0.5 0003000000060106001001F4
```

**`politique.json`**
```text
{"ecrivains": ["10.8.0.5"], "bornes": {"16": [30, 90]}}
```

**`modbus_lire.py`**
```python
# modbus_lire.py trames.txt politique.json : qui écrit quoi, et a-t-il le droit ?
import json, sys
P = json.load(open(sys.argv[2], encoding="utf-8"))
NOM = {3: "lire", 6: "écrire un registre", 16: "écrire plusieurs registres"}
for l in open(sys.argv[1], encoding="utf-8"):
    src, h = l.split(); b = bytes.fromhex(h)
    assert b[2:4] == b"\0\0" and int.from_bytes(b[4:6], "big") == len(b) - 6, "trame mal formée"
    f, reg, v = b[7], int.from_bytes(b[8:10], "big"), int.from_bytes(b[10:12], "big")
    m = []
    if f in (6, 16) and src not in P["ecrivains"]: m.append("ÉCRITURE NON AUTORISÉE")
    if f == 6 and str(reg) in P["bornes"]:
        a, z = P["bornes"][str(reg)]
        if not a <= v <= z: m.append(f"valeur hors de {a}-{z}")
    if f == 3 and v > 100: m.append(f"lecture large de {v} registres : inventaire ?")
    print(f"{src} {NOM.get(f, f)} {reg} = {v}" + (f"  <-- {', '.join(m)}" if m else ""))
```

```bash
python3 modbus_lire.py trames.txt politique.json
```

Résultat obtenu :
```text
10.8.0.5 lire 16 = 10
10.8.0.5 écrire un registre 16 = 60
10.8.0.99 lire 0 = 125  <-- lecture large de 125 registres : inventaire ?
10.8.0.99 écrire un registre 16 = 0  <-- ÉCRITURE NON AUTORISÉE, valeur hors de 30-90
10.8.0.5 écrire un registre 16 = 500  <-- valeur hors de 30-90
```

Données **fictives**.

Pour une lecture, la dernière valeur est le **nombre** de registres demandés.

**Questions**
1. La dernière trame vient du bon poste. Pourquoi alerter ? *500 est hors des bornes : poste compromis ou erreur, l'effet est le même.*
2. Quelle trame annonce l'attaque ? *La troisième : un inconnu lit 125 registres d'un coup, le maximum du protocole.*

## Fiches liées
- [[Modbus_securite]]
- [[Attaque_Pologne_2025]]
- [[Attaque_Unitronics_CyberAv3ngers]]
- [[Attaque_INCONTROLLER_PIPEDREAM]]
- [[Segmentation_et_zones]]
- [[Durcir_un_automate]]

## Sources
- [S1] *Impact of FrostyGoop ICS Malware on Connected OT Systems*, Dragos, version 07/2024, 2024-07-01 — https://hub.dragos.com/hubfs/Reports/Dragos-FrostyGoop-ICS-Malware-Intel-Brief-0724_r2.pdf
- [S2] *FrostyGoop Incident (C0041)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0041/
- [S3] *FrostyGoop (S1165)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S1165/
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
