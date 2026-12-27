---
id: SAV-14-069
titre: Ukraine, octobre 2022 : couper le courant avec les outils déjà installés
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Sandworm Disrupts Power in Ukraine Using a Novel Attack Against Operational Technology"
    organisme: Mandiant (Google Cloud)
    version: "page consultée"
    date: 2023-11-09
    url: https://cloud.google.com/blog/topics/threat-intelligence/sandworm-disrupts-power-ukraine-operational-technology/
  - titre: "2022 Ukraine Electric Power Attack (C0034)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0034/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Ukraine, octobre 2022 : couper le courant avec les outils déjà installés

## L'essentiel en 3 lignes
- Le **10 octobre 2022**, Sandworm provoque une coupure en utilisant un programme **d'origine** du logiciel de supervision MicroSCADA [S1].
- Pas de logiciel malveillant industriel : seulement un script, dans une **image de CD** présentée à la machine virtuelle.
- La coupure coïncide avec des frappes de missiles sur les infrastructures du pays [S1].

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Accès initial | Au plus tard en juin 2022 [S1] |
| Accès au réseau industriel | Jusqu'à trois mois avant l'effet [S1] |
| Coupure | 10 octobre 2022 [S1] |
| Effacement | 12 octobre 2022, CADDYWIPER côté gestion [S1] |
| Cible | Supervision Hitachi Energy **MicroSCADA**, version en fin de support [S1] |
| Auteur | Sandworm [S2] |

### Déroulé
```text
Serveur exposé --> webshell Neo-REGEORG --> tunnel GOGETTER
      --> hyperviseur qui héberge la supervision
            --> image a.iso « insérée » dans le lecteur virtuel
                  --> lancement automatique : lun.vbs --> n.bat --> scilc.exe
                        --> ordres du fichier s1.txt --> disjoncteurs
```
| Élément | Rôle [S1] |
|---|---|
| `a.iso` | Image de CD contenant les trois fichiers |
| `lun.vbs` | Lance le script |
| `n.bat` | Appelle le programme légitime |
| **`scilc.exe`** | Programme de MicroSCADA qui exécute des commandes SCIL |
| `s1.txt` | Liste des ordres. Contenu non retrouvé |

### La leçon de l'hyperviseur
Le serveur de supervision pouvait être bien protégé côté réseau. L'attaquant n'est pas passé par là : depuis l'**hyperviseur**, il a glissé un CD virtuel. Qui tient l'hyperviseur tient toutes les machines, sans jamais leur envoyer un seul paquet. Voir [[Securite_des_hyperviseurs]].

L'exécution automatique des CD était active ; c'est un réglage de Windows, simple à couper.

### Vivre sur le pays
| Point | Logiciel spécial (Industroyer) | Outils présents (2022) |
|---|---|---|
| Développement | Long, coûteux | Court : Mandiant estime que la partie industrielle a pu être faite en **deux mois** [S1] |
| Antivirus | Peut reconnaître le fichier | Programme connu, **attendu** |
| Portée | Un protocole | Tout ce que la supervision sait faire |
| Défense | Signature | **Comportement** : qui lance quoi, quand |

### Une contradiction intéressante
L'effaceur a touché l'informatique de gestion, pas l'hyperviseur ni la supervision. Mandiant y voit un manque de coordination entre équipes d'attaquants [S1]. Pour l'enquêteur, c'est une chance : les traces industrielles sont **restées**.

### Points non établis
| Question | État |
|---|---|
| Vecteur d'entrée | Inconnu ; première trace : un webshell sur un serveur exposé, en juin 2022 [S1] |
| Durée et étendue de la coupure | Non publiées par [S1] |
| Lien entre missiles et cyberattaque | Coïncidence dans le temps ; coordination possible, non prouvée [S1] |
| Contenu de `s1.txt` | Inconnu |

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Montage d'une image ISO sur la machine de supervision | Journal de l'hyperviseur |
| `scilc.exe` lancé par `cmd.exe` ou `wscript.exe` | EDR, Sysmon |
| Service systemd nouveau sur un serveur Linux | Contrôle d'intégrité |
| Tunnel TLS permanent sortant | Pare-feu |
| Stratégie de groupe créant une tâche sur tous les postes | Contrôleur de domaine |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Server Software Component: Web Shell* | T1505.003 | Neo-REGEORG |
| *Protocol Tunneling* | T1572 | GOGETTER |
| *Autorun Image* | T0895 | CD virtuel |
| *Command and Scripting Interpreter: Visual Basic*, *Windows Command Shell* | T1701.004, T1701.002 | `lun.vbs`, `n.bat` |
| *System Binary Proxy Execution* | T0894 | `scilc.exe` |
| *Unauthorized Message: Command Message* | T1692.001 | Ordres SCIL |
| *Group Policy Modification* | T1484.001 | Diffusion de l'effaceur |
| *Data Destruction* | T1485 | CADDYWIPER |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'hyperviseur appartient à la zone qu'il héberge | Pas de mutualisation entre bureau et conduite |
| Un programme légitime peut être l'arme | Règles sur le **parent** du processus |
| Fin de support = porte ouverte | Remplacer, ou isoler et surveiller |
| La cyberattaque accompagne la guerre | En période de crise, relever la vigilance et réduire les accès |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S3] |
| Équipements obsolètes identifiés et cloisonnés (R107) | Essentiel | Recommandation | [S3] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S3] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S3] |
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S3] |
| Plan de gestion de l'obsolescence (R59) | Renforcé | Recommandation | [S3] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S3] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S3] |
| Désactiver l'exécution automatique des supports | Essentiel | Avis | WerbSavoir |
| Interfaces de l'hyperviseur accessibles depuis un réseau d'administration seulement | Essentiel | Avis | WerbSavoir |
| Interface SCIL-API désactivée ; elle l'est par défaut depuis MicroSCADA 9.4 (2014) | Essentiel | Recommandation | [S1] |

La victime utilisait une version où cette interface était ouverte par défaut. Mandiant renvoie au guide de sécurité de Hitachi Energy pour les exploitants qui doivent la garder [S1].

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : écrire une règle sur la **filiation** des processus.

**`processus.csv`**
```text
heure;parent;programme;chemin_script
08:00;services.exe;supervision.exe;
08:01;supervision.exe;scilc.exe;C:\sc\prog\etat.txt
14:22;explorer.exe;wscript.exe;D:\lun.vbs
14:22;wscript.exe;cmd.exe;D:\n.bat
14:22;cmd.exe;scilc.exe;D:\s1.txt
```

**`regles.csv`**
```text
programme;parents_attendus
scilc.exe;supervision.exe
supervision.exe;services.exe
```

**`parents.py`**
```python
# parents.py processus.csv regles.csv : filiation inattendue et lancement depuis un lecteur amovible
import csv, sys
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
ok = {r["programme"]: r["parents_attendus"].split(",") for r in lire(sys.argv[2])}
for p in lire(sys.argv[1]):
    m = []
    if p["programme"] in ok and p["parent"] not in ok[p["programme"]]: m.append(f"parent inattendu {p['parent']}")
    if p["chemin_script"][:2] in ("D:", "E:"): m.append("lancé depuis un lecteur amovible ou une image")
    if m: print(f"{p['heure']} {p['programme']} {p['chemin_script']} : {' ; '.join(m)}")
```

```bash
python3 parents.py processus.csv regles.csv
```

Résultat obtenu :
```text
14:22 wscript.exe D:\lun.vbs : lancé depuis un lecteur amovible ou une image
14:22 cmd.exe D:\n.bat : lancé depuis un lecteur amovible ou une image
14:22 scilc.exe D:\s1.txt : parent inattendu cmd.exe ; lancé depuis un lecteur amovible ou une image
```

Données **fictives**.

**Questions**
1. Le programme `scilc.exe` est connu et attendu. Pourquoi l'alerte est-elle juste ? *C'est son lanceur qui n'est pas normal.*
2. À 14 h 22 tout est joué en une minute. Quel signal venait avant ? *Le montage de l'image, dans le journal de l'hyperviseur.*

## Fiches liées
- [[Attaque_Industroyer]]
- [[Attaque_Industroyer2]]
- [[Attaque_Pologne_2025]]
- [[Securite_des_hyperviseurs]]
- [[IHM_SCADA_et_historisation]]
- [[Journaux_d_evenements_Windows]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *Sandworm Disrupts Power in Ukraine Using a Novel Attack Against Operational Technology*, Mandiant (Google Cloud), version page consultée, 2023-11-09 — https://cloud.google.com/blog/topics/threat-intelligence/sandworm-disrupts-power-ukraine-operational-technology/
- [S2] *2022 Ukraine Electric Power Attack (C0034)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0034/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
