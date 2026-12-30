---
id: SAV-14-067
titre: Industroyer2, avril 2022 - l'attaque déjouée
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Industroyer2 - Industroyer reloaded"
    organisme: ESET (WeLiveSecurity)
    version: "page consultée"
    date: 2022-04-12
    url: https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
  - titre: "Industroyer2 (S1072)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1072/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Industroyer2, avril 2022 : l'attaque déjouée

## L'essentiel en 3 lignes
- En **avril 2022**, une version réduite d'Industroyer doit couper des postes électriques à haute tension en Ukraine, à heure fixe [S1].
- Les défenseurs l'arrêtent : c'est la preuve qu'une attaque de ce niveau **peut échouer**.
- Des effaceurs pour Windows, Linux et Solaris devaient ralentir la remise en route.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date prévue | 8 avril 2022, 16 h 10 (heure universelle) [S1] |
| Victime | Un fournisseur d'énergie ukrainien [S1] |
| Fichier | `108_100.exe`, compilé le 23 mars 2022 [S1] |
| Protocole | IEC 104 seulement [S1] |
| Auteur | Sandworm, avec une confiance élevée selon ESET [S1] |
| Réponse | CERT-UA, ESET et Microsoft [S1] |
| Entrée | **Inconnue** [S1] |

Compilé deux semaines avant la date : l'attaque était préparée depuis au moins ce temps.

### Industroyer et Industroyer2
| Point | 2016 | 2022 |
|---|---|---|
| Forme | Plusieurs modules | Un seul programme |
| Protocoles | 101, 104, 61850, OPC DA | 104 |
| Configuration | Fichier séparé | **Dans le programme** : à recompiler pour chaque victime |
| Portée | Découverte possible | Huit équipements visés, adresses connues d'avance |
| Journal | Textes lisibles | Codes d'erreur, sans explication |

La liste exacte prouve une chose : l'attaquant **connaissait déjà** les adresses et les objets du réseau.

### Chronologie prévue du 8 avril (heure universelle)
| Heure | Action [S1] |
|---|---|
| 14 h 58 | CaddyWiper sur des postes Windows |
| 16 h 10 | Industroyer2 : ordres aux postes électriques |
| 16 h 20 | CaddyWiper sur la **même machine** qu'Industroyer2 : effacer les traces |

Côté Linux et Solaris, un ver, ORCSHRED, devait diffuser deux effaceurs, SOLOSHRED et AWFULSHRED [S1].

### Le déroulé technique
1. Arrêt du logiciel de communication légitime, puis **renommage** (`.MZ` ajouté) pour qu'il ne redémarre pas.
2. Connexion à chaque équipement, port TCP 2404.
3. Interrogation générale : lire tous les états.
4. Parcours des IOA de la liste ; ordre simple ou double, marche ou arrêt.

Le renommage sert aussi à l'**enquêteur** : un fichier `PServiceControl.exe.MZ` est un indice sans équivoque [S2].

### Pourquoi cela a échoué
Les détails de la détection ne sont pas publiés. Ce que l'on peut constater :
- le défenseur avait vécu 2015 et 2016 ;
- des partenaires techniques étaient déjà sur place ou joignables ;
- l'attaque dépendait d'une **heure programmée**, donc d'un fichier présent à l'avance, donc trouvable.

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Tâche planifiée nouvelle sur un poste de conduite | Journal des tâches |
| Stratégie de groupe modifiée | Contrôleur de domaine |
| Service arrêté puis exécutable renommé | EDR, contrôle d'intégrité |
| Deuxième client IEC 104 | Sonde |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Automated Collection* | T0802 | Connexion à chaque station de la liste |
| *Monitor Process State* | T0801 | Interrogation générale |
| *Remote System Information Discovery* | T0888 | État, adresses, objets |
| *Service Stop* | T0881 | Processus tué puis renommé |
| *Brute Force I/O* | T0806 | Parcours des IOA |
| *Modify Parameter* | T0836 | États marche ou arrêt |
| *Unauthorized Message: Command Message* | T1692.001 | Ordres |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| La préparation est visible | Chercher les tâches planifiées et fichiers **avant** l'heure |
| L'attaquant revient avec une version simple | Garder les détections de l'attaque précédente |
| Le secteur se défend ensemble | Contact établi à l'avance avec le CSIRT et les fournisseurs |
| Linux et Solaris sont visés aussi | Les inclure dans la surveillance et la sauvegarde |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S3] |
| Protocoles non sécurisés désactivés (R153) | Essentiel | Recommandation | [S3] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S3] |
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S3] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S3] |
| Vulnérabilités non corrigées recensées (R170) | Essentiel | Recommandation | [S3] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S3] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S3] |
| Contrôle quotidien des tâches planifiées des serveurs de conduite | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : comparer l'état d'un serveur à une référence et trouver une attaque **avant** qu'elle ne parte.

**`reference.csv`**
```text
type;nom;valeur
tache;Sauvegarde;22:00 sauvegarde.exe
tache;Rapport;06:00 rapport.exe
service;ComIEC;demarre
fichier;com104.exe;e3a1
```

**`jour.csv`**
```text
type;nom;valeur
tache;Sauvegarde;22:00 sauvegarde.exe
tache;Rapport;06:00 rapport.exe
tache;MajPilote;16:10 108_x.exe
tache;Nettoyage;16:20 n.exe
service;ComIEC;arrete
fichier;com104.exe.MZ;e3a1
```

**`avant.py`**
```python
# avant.py reference.csv jour.csv : écarts entre deux relevés d'un serveur
import csv, sys
def lire(f): return {(l["type"], l["nom"]): l["valeur"] for l in csv.DictReader(open(f, encoding="utf-8"), delimiter=";")}
a, b = lire(sys.argv[1]), lire(sys.argv[2])
for c in sorted(b.keys() - a.keys()):
    meme = [x[1] for x, v in a.items() if v == b[c] and x[0] == "fichier"]
    print(f"NOUVEAU  {c[0]} {c[1]} = {b[c]}" + (f"  <-- c'est {meme[0]} RENOMMÉ" if c[0] == "fichier" and meme else ""))
for c in sorted(a.keys() - b.keys()): print(f"DISPARU  {c[0]} {c[1]}")
for c in sorted(a.keys() & b.keys()):
    if a[c] != b[c]: print(f"MODIFIÉ  {c[0]} {c[1]} : {a[c]} -> {b[c]}")
```

```bash
python3 avant.py reference.csv jour.csv
```

Résultat obtenu :
```text
NOUVEAU  fichier com104.exe.MZ = e3a1  <-- c'est com104.exe RENOMMÉ
NOUVEAU  tache MajPilote = 16:10 108_x.exe
NOUVEAU  tache Nettoyage = 16:20 n.exe
DISPARU  fichier com104.exe
MODIFIÉ  service ComIEC : demarre -> arrete
```

Données **fictives**.

**Questions**
1. Relevé à 15 h 00. Que faire ? *Isoler le serveur, prévenir la conduite, conserver les fichiers. Une heure reste.*
2. Pourquoi comparer l'empreinte et pas le nom ? *Le nom change, l'empreinte non.*

## Fiches liées
- [[Attaque_Industroyer]]
- [[Attaque_Ukraine_2022_MicroSCADA]]
- [[IEC_104_securite]]
- [[Journaux_d_evenements_Windows]]
- [[Gestion_d_un_incident]]
- [[Attaques_sur_les_automates_et_lecons]]

## Sources
- [S1] *Industroyer2: Industroyer reloaded*, ESET (WeLiveSecurity), version page consultée, 2022-04-12 — https://www.welivesecurity.com/2022/04/12/industroyer2-industroyer-reloaded/
- [S2] *Industroyer2 (S1072)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S1072/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
