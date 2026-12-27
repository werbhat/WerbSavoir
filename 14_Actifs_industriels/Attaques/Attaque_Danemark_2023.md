---
id: SAV-14-070
titre: Danemark, mai 2023 : 22 entreprises d'énergie attaquées par leur pare-feu
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "The attack against Danish, critical infrastructure"
    organisme: SektorCERT
    version: "TLP:CLEAR, 11/2023"
    date: 2023-11
    url: https://sektorcert.dk/wp-content/uploads/2023/11/SektorCERT-The-attack-against-Danish-critical-infrastructure-TLP-CLEAR.pdf
  - titre: "ICS Techniques"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/ics/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Danemark, mai 2023 : 22 entreprises d'énergie attaquées par leur pare-feu

## L'essentiel en 3 lignes
- En **mai 2023**, des attaquants entrent dans 22 entreprises danoises du secteur de l'énergie par leurs pare-feu **Zyxel** non corrigés [S1].
- Un **seul paquet** suffisait pour prendre le contrôle du pare-feu ; le correctif existait depuis deux semaines.
- Électricité et chauffage n'ont pas été coupés, grâce à une surveillance **commune** à tout le secteur.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur [S1] |
|---|---|
| Dates | 11 mai, puis 22 au 25 mai 2023 |
| Victimes | 22 entreprises en tout |
| Porte d'entrée | Pare-feu Zyxel : CVE-2023-28771 (9,8) ; sans doute CVE-2023-33009 et CVE-2023-33010 |
| Détecteur | SektorCERT, 270 capteurs chez ses membres |
| Effet | Membres en îlotage, trois sites distants perdus de vue, aucun impact pour les clients |
| Auteurs | Plusieurs, probablement ; aucun désigné avec certitude |

### Chronologie
| Date et heure | Fait [S1] |
|---|---|
| 25 avril | Zyxel publie CVE-2023-28771 et son correctif |
| 1ᵉʳ mai | SektorCERT demande à ses membres de corriger |
| **11 mai** | 16 cibles visées **en même temps** ; 11 compromises |
| 11 mai, nuit | Les 11 pare-feu sont repris |
| 22 mai, 14 h 44 | Deuxième vague : un pare-feu rejoint un réseau d'attaque de type Mirai |
| 24 mai | Zyxel publie deux nouvelles failles, sans doute déjà utilisées |
| 24 mai, 19 h 02 | Un paquet de 1 340 octets part vers une adresse attribuée à Sandworm |
| 25 mai, 1 h 22 | Même signe chez un autre membre, qui perd trois sites distants |
| 30 mai | Code d'attaque public : pluie de tentatives, sans effet sur les membres désormais à jour |

### Première vague : la précision
```text
Un paquet UDP, port 500 (IKE) --> pare-feu --> commandes avec tous les droits, sans mot de passe
                                         '--> la configuration et les noms d'utilisateurs sont envoyés
```
Le port 500 sert à négocier les VPN IPsec : il est ouvert **par nature**. Deux points ont frappé les analystes :
- les attaquants savaient **exactement** qui était vulnérable, sans balayage visible avant ;
- tous frappés à la même heure, les membres n'ont pas pu s'alerter entre eux.

### Seconde vague : le désordre
Les pare-feu servent à attaquer des tiers (déni de service, essais SSH contre une entreprise canadienne). Dans un cas, le trafic est tel que le pare-feu s'effondre, et le réseau du membre avec lui.

### « Pourquoi n'étiez-vous pas à jour ? »
Les réponses recueillies valent toutes les statistiques [S1] :
| Réponse | Le vrai problème |
|---|---|
| « Le pare-feu est neuf, il est à jour » | Neuf ne veut pas dire à jour |
| « Je pensais que le fournisseur s'en occupait » | Contrat muet |
| « La mise à jour est facturée » | Économie mal placée |
| « Nous n'avons pas de Zyxel » | **Si** : installé par le prestataire des caméras |

### Le cas des trois sites perdus
Le pare-feu servait aussi de **routeur interne** du réseau industriel. En tombant, il a coupé la vue sur trois sites **et** le trafic interne. L'équipe s'est déplacée pour conduire à la main, puis a travaillé six jours en îlotage en attendant un pare-feu neuf.

### Sandworm, oui ou non ?
| Pour | Contre |
|---|---|
| Deux paquets vers des adresses attribuées au groupe | Deux paquets, rien d'autre |
| Contexte géopolitique | Style différent selon les vagues |

La conclusion du rapport est exemplaire : impossible de confirmer ou d'écarter. Ne pas transformer ce doute en certitude.

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Un pare-feu qui **télécharge** un fichier par HTTP | Sonde à l'extérieur du pare-feu |
| Un pare-feu qui ouvre des connexions SSH | Sonde |
| Le même paquet reçu par plusieurs entreprises | Seulement avec une vue **sectorielle** |

## Risques et attaques
### Techniques, avis de l'auteur d'après [S1] et [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Exploit Public-Facing Application* | T0819 | Pare-feu Zyxel |
| *Internet Accessible Device* | T0883 | Pare-feu exposé, parfois inconnu |
| *Loss of View* | T0829 | Trois sites distants |
| *Loss of Control* | T0827 | Conduite manuelle sur place |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| L'équipement de protection est la cible | Le corriger en **premier**, sous quelques jours |
| Une seule barrière ne suffit pas | Un deuxième filtrage, d'une autre nature, devant les automates |
| L'inventaire inclut les prestataires | Caméras, alarme, climatisation |
| Seul, on ne voit rien | Rejoindre un groupe d'échange sectoriel |
| L'îlotage peut durer une semaine | Personnel, véhicules, consignes |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Cartographie du système industriel établie et tenue à jour (R5, R6) | Essentiel | Recommandation | [S3] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S3] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S3] |
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S3] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S3] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S3] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S3] |
| Contrat précisant **qui** met à jour chaque équipement | Essentiel | Recommandation | [S1] |
| Relever toutes les entrées du réseau, y compris celles des prestataires | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : à partir d'un inventaire, calculer le **retard de correction** des équipements exposés.

**`parc.csv`**
```text
equipement;pose_par;expose;correctif_publie;correctif_pose;responsable
fw-siege;informatique;oui;2023-04-25;2023-04-28;informatique
fw-poste3;integrateur;oui;2023-04-25;;
fw-cameras;prestataire video;oui;2023-04-25;;
sw-atelier;informatique;non;2023-04-25;;informatique
```

**`retard.py`**
```python
# retard.py parc.csv date : équipements non corrigés, par ordre d'urgence
import csv, sys
from datetime import date
jour, L = date.fromisoformat(sys.argv[2]), []
for e in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    if e["correctif_pose"]:
        d = date.fromisoformat(e["correctif_pose"]) - date.fromisoformat(e["correctif_publie"])
        print(f"{e['equipement']} : corrigé en {d.days} jours"); continue
    r = (jour - date.fromisoformat(e["correctif_publie"])).days
    L.append((e["expose"] != "oui", bool(e["responsable"]), -r, e))
for _, _, r, e in sorted(L, key=lambda x: x[:3]):
    print(f"{'URGENT' if e['expose'] == 'oui' else 'à planifier'} {e['equipement']} : {-r} jours de retard"
          + ("" if e["responsable"] else f", AUCUN RESPONSABLE (posé par : {e['pose_par']})"))
```

```bash
python3 retard.py parc.csv 2023-05-11
```

Résultat obtenu :
```text
fw-siege : corrigé en 3 jours
URGENT fw-poste3 : 16 jours de retard, AUCUN RESPONSABLE (posé par : integrateur)
URGENT fw-cameras : 16 jours de retard, AUCUN RESPONSABLE (posé par : prestataire video)
à planifier sw-atelier : 16 jours de retard
```

Données **fictives**.

**Questions**
1. Quel est le premier appel à passer ? *Aux deux poseurs : qui corrige, aujourd'hui ?*
2. Un équipement non exposé peut-il attendre ? *Oui, mais avec une date.*

## Fiches liées
- [[Attaque_Pologne_2025]]
- [[Attaque_Volt_Typhoon]]
- [[Attaque_Ukraine_2015_BlackEnergy]]
- [[VPN_IPsec]]
- [[Pare_feu_principes_et_regles]]
- [[Gestion_des_correctifs]]
- [[Directive_NIS2]]

## Sources
- [S1] *The attack against Danish, critical infrastructure*, SektorCERT, version TLP:CLEAR, 11/2023, 2023-11 — https://sektorcert.dk/wp-content/uploads/2023/11/SektorCERT-The-attack-against-Danish-critical-infrastructure-TLP-CLEAR.pdf
- [S2] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
