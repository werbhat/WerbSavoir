---
id: SAV-14-063
titre: EKANS (Snake), 2020 - un rançongiciel qui connaît les logiciels industriels
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "EKANS (S0605)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0605/
  - titre: "Honda and Enel impacted by cyber attack suspected to be ransomware"
    organisme: Malwarebytes
    version: "page consultée"
    date: 2020-06-09
    url: https://www.malwarebytes.com/blog/news/2020/06/honda-and-enel-impacted-by-cyber-attack-suspected-to-be-ransomware
  - titre: "Ransomware Against the Machine - How Adversaries are Learning to Disrupt Industrial Production"
    organisme: Mandiant (Google Cloud)
    version: "page consultée"
    date: 2020-02-24
    url: https://cloud.google.com/blog/topics/threat-intelligence/ransomware-against-machine-learning-to-disrupt-industrial-production/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# EKANS (Snake), 2020 : un rançongiciel qui connaît les logiciels industriels

## L'essentiel en 3 lignes
- Apparu mi-**décembre 2019**, EKANS arrête une longue liste de programmes avant de chiffrer, dont des logiciels **industriels** [S1].
- Il ne pilote **aucun** automate : il prive l'atelier de ses serveurs Windows.
- Ses échantillons de juin 2020 étaient fabriqués pour **une seule** entreprise à la fois [S2].

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Apparition | Mi-décembre 2019 [S1] |
| Autres noms | Snake (EKANS à l'envers), SNAKEHOSE [S3] |
| Langage | Go [S1] |
| Secteurs | Énergie, santé, automobile [S1] |
| Cas connus | Honda : perte de production temporaire [S1] ; Edesur, filiale d'Enel en Argentine [S2] |
| Auteur | Criminel, non identifié dans les sources ouvertes ici |

### Déroulé
```text
1. Intrusion préalable, par des humains
2. Lancement de « update.exe »
3. Question DNS : le nom INTERNE de la victime existe-t-il ?   non --> arrêt
4. Suppression des copies instantanées (VSS)
5. Arrêt des processus de la liste
6. Règles de pare-feu (netsh) : la machine ne reçoit plus rien
7. Chiffrement, puis demande de contact par courriel
```
| Étape | Détail |
|---|---|
| Vérification de la cible | Nom de machine interne inscrit dans le code ; sans réponse, rien ne se passe [S2] |
| Récupération empêchée | *Volume Shadow Copies* supprimées [S1] |
| Processus arrêtés | Bases de données, sauvegarde, antivirus, logiciels industriels [S1] |
| Isolement | Communications bloquées par `netsh` [S1] |

### La fameuse liste
| Logiciel cité | Rôle |
|---|---|
| GE Proficy [S1] | Historisation, supervision |
| Honeywell [S3] | Logiciels de conduite |

Pourquoi les arrêter ? Un fichier ouvert par un programme ne se chiffre pas. Arrêter l'historisation **libère sa base de données**, qui devient chiffrable.

### Un logiciel « fait pour l'industrie » ?
| Position | Argument |
|---|---|
| Oui, c'est nouveau | Des processus industriels nommés, ce qui montre une intention [S1] |
| À nuancer | Mandiant a extrait la liste complète : **plus de 1 000** processus, et des listes très proches accompagnaient déjà LockerGoga, MegaCortex et Maze [S3] |

La seconde lecture est plus inquiétante : ce n'est pas un outil spécial, c'est une **pratique courante** chez les criminels.

### Chez Honda, juin 2020
| Fait | Source |
|---|---|
| Attaque confirmée par l'entreprise sur les réseaux sociaux | [S2] |
| Un échantillon vérifie un nom interne au domaine de Honda | [S2] |
| Des postes acceptaient RDP depuis Internet ; le lien avec l'intrusion n'est **pas** prouvé | [S2] |
| Perte de production temporaire dans une usine | [S1] |

### Ce que l'on pouvait voir
| Indice | Commentaire |
|---|---|
| Suppression des copies instantanées | Presque jamais légitime sur un serveur d'historisation |
| Dizaines de processus arrêtés en quelques secondes | Signal très fiable |
| `update.exe` hors d'un dossier d'installation | À bloquer par liste d'applications |
| Nouvelles règles `netsh` | Journal du pare-feu Windows |

## Risques et attaques
### Techniques, selon MITRE [S1]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Masquerading* | T0849 | `update.exe` |
| *Network Connection Enumeration* | T0840 | Résolution du nom interne |
| *Service Stop* | T0881 | Liste de processus |
| *Loss of Productivity and Revenue* | T0828 | Usine Honda |
| *Inhibit System Recovery* | T1490 | Copies instantanées supprimées |
| *Data Encrypted for Impact* | T1486 | Fichiers |
| *Disable or Modify Tools* | T1685 | Outils de sécurité arrêtés |
| *Windows Management Instrumentation* | T1047 | Exécution d'opérations |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'historisation et la supervision sont des cibles | Les sauvegarder **hors** de la machine et du domaine |
| Les copies instantanées ne sont pas des sauvegardes | Elles disparaissent avec le poste |
| La phase humaine dure des jours | C'est là qu'il faut détecter |
| RDP ouvert sur Internet est un risque inutile | Accès par passerelle et second facteur |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S4] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S4] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S4] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S4] |
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S4] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S4] |
| Privilèges d'exécution des applications limités (R160) | Essentiel | Recommandation | [S4] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S4] |
| Alerte sur la suppression des copies instantanées | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : écrire la détection la plus rentable contre un rançongiciel d'atelier : arrêts groupés et suppression des copies.

**`evenements.csv`**
```text
heure;poste;evenement;detail
02:10:00;HIST-01;arret_processus;historisation.exe
02:55:00;HIST-01;arret_processus;tache_nuit.exe
03:14:07;HIST-01;commande;vssadmin delete shadows /all /quiet
03:14:09;HIST-01;arret_processus;historisation.exe
03:14:09;HIST-01;arret_processus;sqlservr.exe
03:14:10;HIST-01;arret_processus;agent_sauvegarde.exe
03:14:10;HIST-01;arret_processus;antivirus.exe
03:14:11;HIST-01;arret_processus;supervision.exe
```

**`arrets.py`**
```python
# arrets.py evenements.csv fenetre_s seuil
import csv, sys
from collections import defaultdict
F, seuil = int(sys.argv[2]), int(sys.argv[3])
s = lambda h: sum(int(x) * k for x, k in zip(h.split(":"), (3600, 60, 1)))
a = defaultdict(list)
for e in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    if e["evenement"] == "commande" and "delete shadows" in e["detail"]:
        print(f"{e['heure']} {e['poste']} CRITIQUE : copies instantanées supprimées")
    if e["evenement"] == "arret_processus":
        l = a[e["poste"]]; l.append((s(e["heure"]), e["detail"]))
        n = [x for t, x in l if t > s(e["heure"]) - F]
        if len(n) == seuil: print(f"{e['heure']} {e['poste']} CRITIQUE : {seuil} programmes arrêtés en {F} s ({', '.join(n)})")
```

```bash
python3 arrets.py evenements.csv 10 4
```

Résultat obtenu :
```text
03:14:07 HIST-01 CRITIQUE : copies instantanées supprimées
03:14:10 HIST-01 CRITIQUE : 4 programmes arrêtés en 10 s (historisation.exe, sqlservr.exe, agent_sauvegarde.exe, antivirus.exe)
```

Données **fictives**.

**Questions**
1. L'arrêt de 02:10 est-il signalé ? *Non : une maintenance isolée ne déclenche rien.*
2. Combien de secondes pour réagir ? *Trop peu pour un humain : l'isolement doit être automatique, **sauf** sur les postes dont la coupure est dangereuse.*

## Fiches liées
- [[Attaque_LockerGoga_Norsk_Hydro]]
- [[Premiers_reflexes_rancongiciel]]
- [[IHM_SCADA_et_historisation]]
- [[RDP_securite]]
- [[EDR_et_antivirus]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]

## Sources
- [S1] *EKANS (S0605)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0605/
- [S2] *Honda and Enel impacted by cyber attack suspected to be ransomware*, Malwarebytes, version page consultée, 2020-06-09 — https://www.malwarebytes.com/blog/news/2020/06/honda-and-enel-impacted-by-cyber-attack-suspected-to-be-ransomware
- [S3] *Ransomware Against the Machine: How Adversaries are Learning to Disrupt Industrial Production*, Mandiant (Google Cloud), version page consultée, 2020-02-24 — https://cloud.google.com/blog/topics/threat-intelligence/ransomware-against-machine-learning-to-disrupt-industrial-production/
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
