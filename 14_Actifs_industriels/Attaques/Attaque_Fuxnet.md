---
id: SAV-14-074
titre: Fuxnet, Moscou 2024 - détruire des passerelles de capteurs, et bien lire une revendication
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Unpacking the Blackjack Group's Fuxnet Malware"
    organisme: Claroty Team82
    version: "mise à jour du 2024-04-15"
    date: 2024-04-15
    url: https://claroty.com/team82/research/unpacking-the-blackjack-groups-fuxnet-malware
  - titre: "Fuxnet (S1157)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1157/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Fuxnet, Moscou 2024 : détruire des passerelles de capteurs, et bien lire une revendication

## L'essentiel en 3 lignes
- En **avril 2024**, le groupe Blackjack dit avoir détruit le réseau de capteurs de **Moscollector**, à Moscou [S1].
- Le logiciel, Fuxnet, efface des **passerelles** de capteurs et use leur mémoire jusqu'à la panne physique.
- Les chiffres annoncés n'ont **pas** été confirmés : ce cas apprend autant sur la technique que sur la propagande.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Victime | Moscollector : galeries d'eau, d'égouts et de communications à Moscou [S1] |
| Auteur | Blackjack, estimé lié aux services de renseignement ukrainiens [S1] [S2] |
| Accès | Juin 2023, selon le groupe [S1] |
| Publication | Avril 2024 |
| Matériel | Passerelles AO SBK (types MPSB et TMSB), routeurs iRZ [S1] |
| Confirmation indépendante | **Aucune** [S1] |

### L'architecture visée
```text
Capteurs (gaz, température, fumée)
     |  Meter-Bus, RS-485
     v
Passerelle MPSB ou TMSB   <-- cible de Fuxnet
     |  Internet, par routeur ou modem 3G/4G
     v
Centre de surveillance
```
Une passerelle porte de nombreux capteurs. La détruire rend muets des appareils **intacts**.

### Ce que fait le logiciel
| Étape | Effet [S1] [S2] |
|---|---|
| 1. Couper les accès | SSH, HTTP, Telnet, SNMP arrêtés ; table de routage effacée |
| 2. Effacer | Système de fichiers détruit |
| 3. User la mémoire | Écritures répétées sur la mémoire **NAND** jusqu'à la rendre inutilisable |
| 4. Empêcher le redémarrage | Volume UBI réécrit de façon incohérente |
| 5. Inonder le bus | Données aléatoires sur Meter-Bus, vers les capteurs |

**L'étape 3 est physique.** Une mémoire flash supporte un nombre limité d'écritures. Le logiciel la vieillit de plusieurs années en peu de temps ; aucun effacement ne la répare. Il faut changer la carte.

L'accès se faisait par SSH, et le message d'accueil de l'appareil affichait lui-même le compte par défaut [S1].

### Les chiffres : trois récits
| Sujet | Annonce initiale | Analyse de Claroty | Réponse du groupe |
|---|---|---|---|
| Capteurs | 87 000 endommagés ou détruits | Capteurs sans doute intacts | « Désactivés », pas détruits |
| Passerelles | Non mis en avant | Un peu plus de 500 | 2 659 visées, environ 1 700 atteintes |

Tout provient de [S1]. La différence n'est pas un détail : passer de 87 000 à 500 change l'ampleur de l'événement.

### Comment lire une revendication
| Question | Ici |
|---|---|
| Qui parle, et dans quel intérêt ? | Une partie au conflit |
| Quel élément est vérifiable ? | Fichiers, captures, code |
| Le mot est-il précis ? | « Capteur » ou « passerelle » ? |
| Un tiers a-t-il vérifié ? | Oui pour le code, non pour l'effet |
| La victime confirme-t-elle ? | Pas dans les sources ouvertes ici |

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Connexion SSH venant d'Internet vers une passerelle | Opérateur, pare-feu |
| Même compte sur des centaines d'appareils | Journaux, s'ils sortent de l'appareil |
| Écritures permanentes, appareil lent | Supervision technique |
| Capteurs muets **par grappes** | Centre de surveillance |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Internet Accessible Device*, *External Remote Services* | T0883, T0822 | Passerelles joignables |
| *Data Destruction* | T0809 | Mémoire NAND usée |
| *Denial of Service* | T0814 | Services et routes supprimés |
| *Brute Force I/O* | T0806 | Bus inondé |
| *Loss of View* | T0829 | Surveillance perdue |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Un logiciel peut détruire du matériel | Prévoir des cartes de rechange, pas seulement des sauvegardes |
| Le même mot de passe partout = tout perdre en une fois | Un secret par appareil |
| La passerelle bon marché est vitale | L'inclure dans l'analyse de risques |
| La sécurité des personnes en dépend | Détection de gaz : alarme **locale**, sans réseau |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S3] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S3] |
| Liaisons entre sites maîtrisées (R136) | Renforcé | Recommandation | [S3] |
| Protocoles non sécurisés désactivés (R153) | Essentiel | Recommandation | [S3] |
| Équipements dans des armoires à accès contrôlé (R68) | Essentiel | Recommandation | [S3] |
| Équipements raccordés identifiés et validés (R188) | Essentiel | Recommandation | [S3] |
| Intégrité des logiciels et programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S3] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S3] |
| Mot de passe propre à chaque passerelle | Essentiel | Avis | WerbSavoir |
| Alarme locale de gaz ou d'incendie indépendante de la liaison | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : confronter une annonce aux données publiées par l'attaquant. Les nombres du fichier sont ceux relevés par Claroty [S1].

**`fuite.csv`**
```text
type;famille;nombre
MPSB;passerelle;424
TMSB;passerelle;93
IBZ;routeur;93
Windows 10;poste;9
Windows 7;poste;1
Windows XP;poste;1
```

**`annonces.csv`**
```text
annonce;famille;nombre
capteurs détruits;capteur;87000
passerelles atteintes;passerelle;1700
```

**`verifier.py`**
```python
# verifier.py fuite.csv annonces.csv : ce que les données montrent, et ce qu'elles ne montrent pas
import csv, sys
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
vu = {}
for l in lire(sys.argv[1]): vu[l["famille"]] = vu.get(l["famille"], 0) + int(l["nombre"])
print("Présents dans la fuite :", vu)
for a in lire(sys.argv[2]):
    n, d = vu.get(a["famille"], 0), int(a["nombre"])
    e = "aucun élément : affirmation non étayée" if n == 0 else f"{n} éléments, soit {100 * n / d:.0f} % de l'annonce"
    print(f"« {a['annonce']} » ({d}) : {e}")
```

```bash
python3 verifier.py fuite.csv annonces.csv
```

Résultat obtenu :
```text
Présents dans la fuite : {'passerelle': 517, 'routeur': 93, 'poste': 11}
« capteurs détruits » (87000) : aucun élément : affirmation non étayée
« passerelles atteintes » (1700) : 517 éléments, soit 30 % de l'annonce
```

Données **fictives**.

**Questions**
1. L'annonce des 1 700 passerelles est-elle fausse ? *On ne peut pas le dire : le groupe affirme n'avoir publié qu'un échantillon. Elle est **non étayée**.*
2. Quelle formule employer dans un rapport ? *« Le groupe revendique… ; les données publiées en montrent 517. »*

## Fiches liées
- [[Attaque_AcidRain_KA_SAT]]
- [[Attaque_Unitronics_CyberAv3ngers]]
- [[Liaisons_serie_RS232_RS422_RS485_UART]]
- [[SSH_securite]]
- [[Durcir_un_automate]]

## Sources
- [S1] *Unpacking the Blackjack Group's Fuxnet Malware*, Claroty Team82, version mise à jour du 2024-04-15, 2024-04-15 — https://claroty.com/team82/research/unpacking-the-blackjack-groups-fuxnet-malware
- [S2] *Fuxnet (S1157)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S1157/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
