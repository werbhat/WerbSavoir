---
id: SAV-14-060
titre: NotPetya, juin 2017 - le faux rançongiciel qui a arrêté des usines
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Petya Ransomware (TA17-181A)"
    organisme: CISA (US-CERT)
    version: "page consultée"
    date: 2017-07-01
    url: https://www.cisa.gov/news-events/alerts/2017/07/01/petya-ransomware
  - titre: "NotPetya (S0368)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0368/
  - titre: "Interim Report Q2 2017"
    organisme: A.P. Møller - Mærsk
    version: "T2 2017"
    date: 2017-08-16
    url: https://investor.maersk.com/news-releases/news-release-details/interim-report-q2-2017
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# NotPetya, juin 2017 : le faux rançongiciel qui a arrêté des usines

## L'essentiel en 3 lignes
- Le **27 juin 2017**, un logiciel destructeur se répand par la **mise à jour** d'un logiciel comptable ukrainien, M.E.Doc [S1].
- Il ressemble à un rançongiciel, mais **rien n'est récupérable**, même en payant [S2].
- Des entreprises du monde entier s'arrêtent, usines comprises, sans avoir été visées.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 27 juin 2017 [S1] |
| Type | Effaceur déguisé en rançongiciel, avec comportement de ver [S2] |
| Entrée | Mise à jour de M.E.Doc, compromis au moins depuis le **14 avril 2017** [S1] |
| Propagation | Comptes volés, PsExec, WMI, EternalBlue, EternalRomance [S1] |
| Attribution | Sandworm [S2] ; armée russe, selon les États-Unis [S1] |
| Effet industriel | Arrêt de production, dont des vaccins [S2] |

### Déroulé
```text
Éditeur de M.E.Doc compromis (avril)
        |
        v
Mise à jour piégée --> premier poste, chez une filiale ou un sous-traitant en Ukraine
        |
        +--> 1. vol des mots de passe en mémoire (Mimikatz modifié)
        +--> 2. exécution à distance avec ces comptes (PsExec, WMI)      <-- le plus efficace
        +--> 3. exploits SMBv1 sur les postes non corrigés
        |
        v
Une heure plus tard : redémarrage programmé, disque illisible
```
| Étape | Détail |
|---|---|
| Vol de comptes | Un seul administrateur du domaine connecté sur un seul poste suffit |
| Déguisement | PsExec copié sous le nom `dllhost.dat` [S2] |
| Traces | Journaux Windows effacés par `wevtutil` [S2] |
| Minuterie | Redémarrage planifié environ une heure après [S2] |
| Destruction | Fichiers chiffrés ; secteur d'amorçage remplacé si les droits le permettent [S1] |

### Pourquoi ce n'est pas un rançongiciel
Le CISA n'a trouvé **aucun lien** entre la clé de chiffrement et l'identifiant montré à la victime : l'auteur lui-même ne pourrait pas déchiffrer [S1]. L'adresse de contact avait en outre été fermée par l'hébergeur.

### Pourquoi les postes à jour sont tombés aussi
Le correctif MS17-010 bloquait la voie 3, pas les voies 1 et 2. Une entreprise parfaitement corrigée, mais dont le même compte administrateur ouvrait tous les postes, était perdue. C'est **la** différence avec [[Attaque_WannaCry_et_industrie]].

### Effets connus
| Victime | Effet | Source |
|---|---|---|
| A.P. Møller - Mærsk | Lignes, terminaux portuaires, Damco ; 200 à 300 millions de dollars attendus | [S3] |
| Fabricant de vaccins | Production arrêtée, demande non satisfaite | [S2] |
| Secteurs touchés | Finance, transport, énergie, commerce, santé | [S1] |

D'autres montants circulent (plusieurs milliards au total). Leur source primaire n'a pas été ouverte : non repris.

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Un logiciel métier qui lance `rundll32.exe` ou un interpréteur | EDR |
| Un même compte ouvrant des sessions sur des dizaines de postes en une minute | Contrôleur de domaine |
| Création d'une tâche de redémarrage | Journal des tâches |
| Effacement des journaux (événement 1102) | Collecte centralisée |

Entre la première machine et la dernière, il s'écoule **moins de temps qu'une réunion**. La détection seule ne suffit pas : c'est le cloisonnement qui décide.

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Exploitation of Remote Services* | T0866 | Passage vers les réseaux industriels par SMBv1 |
| *Lateral Tool Transfer* | T0867 | Copie par SMB |
| *Loss of Productivity and Revenue* | T0828 | Vaccins |
| *OS Credential Dumping: LSASS Memory* | T1003.001 | Comptes en mémoire |
| *Remote Services: SMB/Windows Admin Shares* | T1021.002 | PsExec |
| *Scheduled Task* | T1053.005 | Redémarrage |
| *Data Encrypted for Impact* | T1486 | Fichiers et amorçage |
| *Clear Windows Event Logs* | T1685.005 | Traces effacées |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Une mise à jour officielle peut être l'arme | Logiciel métier imposé dans un pays : le placer dans une zone à part |
| Un compte puissant partagé ouvre tout | Mots de passe locaux uniques, administration en niveaux |
| Une filiale est un pont | Filtrer entre sites comme entre entreprises différentes |
| La destruction est totale | Pouvoir **reconstruire** : images, licences, projets d'automates |
| L'annuaire tombe avec le reste | Une copie du contrôleur de domaine hors ligne |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S4] |
| Équipements obsolètes identifiés et cloisonnés (R107) | Essentiel | Recommandation | [S4] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S4] |
| Intégrité et authenticité des logiciels livrés vérifiées (R165) | Essentiel | Recommandation | [S4] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S4] |
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S4] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S4] |
| Équipements raccordés identifiés et validés (R188) | Essentiel | Recommandation | [S4] |
| Mots de passe locaux uniques par poste | Essentiel | Avis | WerbSavoir |
| Aucun compte de domaine à privilèges sur un poste d'atelier | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Mise en œuvre : [[Comptes_locaux_et_LAPS]] et [[Modele_d_administration_en_niveaux]].

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : calculer jusqu'où vont des comptes volés. Le modèle : un poste tombé livre les comptes qui y sont ouverts ; un compte livre les postes où il est administrateur.

**`sessions.csv`**
```text
poste;compte_ouvert
PC-COMPTA;compta1
PC-COMPTA;admin-local
PC-BUREAU2;admin-local
PC-BUREAU2;adm-domaine
SRV-FICHIERS;adm-domaine
SUPERVISION;adm-domaine
IHM-LIGNE1;op-ligne1
```

**`droits.csv`**
```text
compte;administrateur_de
admin-local;PC-COMPTA,PC-BUREAU2
adm-domaine;PC-COMPTA,PC-BUREAU2,SRV-FICHIERS,SUPERVISION,IHM-LIGNE1
```

**`portee.py`**
```python
# portee.py sessions.csv droits.csv poste_de_depart : modèle, aucune action réelle
import csv, sys
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
ses = [(l["poste"], l["compte_ouvert"]) for l in lire(sys.argv[1])]
dr = {l["compte"]: l["administrateur_de"].split(",") for l in lire(sys.argv[2])}
def perdus(ses, dr):
    p, avant = {sys.argv[3]}, set()
    while p != avant:
        avant = set(p)
        for poste, cpt in ses:
            if poste in p: p |= set(dr.get(cpt, []))
    return sorted(p)
print("Situation actuelle      :", len(perdus(ses, dr)), "postes perdus", perdus(ses, dr))
d2 = {**dr, "admin-local": ["PC-COMPTA"]}
print("Mots de passe uniques   :", len(perdus(ses, d2)), "poste(s) perdu(s)", perdus(ses, d2))
s2 = [s for s in ses if s != ("PC-BUREAU2", "adm-domaine")]
print("Admin domaine hors bureau :", len(perdus(s2, dr)), "poste(s) perdu(s)", perdus(s2, dr))
```

```bash
python3 portee.py sessions.csv droits.csv PC-COMPTA
```

Résultat obtenu :
```text
Situation actuelle      : 5 postes perdus ['IHM-LIGNE1', 'PC-BUREAU2', 'PC-COMPTA', 'SRV-FICHIERS', 'SUPERVISION']
Mots de passe uniques   : 1 poste(s) perdu(s) ['PC-COMPTA']
Admin domaine hors bureau : 2 poste(s) perdu(s) ['PC-BUREAU2', 'PC-COMPTA']
```

Données **fictives**.

**Questions**
1. Pourquoi l'IHM tombe-t-elle alors que personne de la compta n'y a accès ? *Par l'administrateur du domaine, trouvé sur un poste de bureau.*
2. Laquelle des deux mesures appliquer d'abord ? *Les deux sont peu coûteuses ; les mots de passe uniques se déploient le plus vite.*

## Fiches liées
- [[Attaque_WannaCry_et_industrie]]
- [[Attaque_Havex_Dragonfly]]
- [[Comptes_locaux_et_LAPS]]
- [[Modele_d_administration_en_niveaux]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Dependances_et_chaine_d_approvisionnement]]
- [[Tests_de_restauration]]

## Sources
- [S1] *Petya Ransomware (TA17-181A)*, CISA (US-CERT), version page consultée, 2017-07-01 — https://www.cisa.gov/news-events/alerts/2017/07/01/petya-ransomware
- [S2] *NotPetya (S0368)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0368/
- [S3] *Interim Report Q2 2017*, A.P. Møller - Mærsk, version T2 2017, 2017-08-16 — https://investor.maersk.com/news-releases/news-release-details/interim-report-q2-2017
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
