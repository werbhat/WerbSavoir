---
id: SAV-14-056
titre: Aciérie allemande, 2014 : un haut fourneau hors de contrôle
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Die Lage der IT-Sicherheit in Deutschland 2014"
    organisme: BSI
    version: "2014"
    date: 2014
    url: https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Publikationen/Lageberichte/Lagebericht2014.pdf?__blob=publicationFile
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
# Aciérie allemande, 2014 : un haut fourneau hors de contrôle

## L'essentiel en 3 lignes
- Le BSI, l'agence allemande, décrit en **2014** une attaque ciblée contre une aciérie : un **haut fourneau** n'a pas pu être arrêté normalement [S1].
- Le chemin : courriel piégé, **réseau de bureau**, puis réseau de production.
- Le récit officiel tient en **une page** : beaucoup de détails qui circulent n'ont pas de source.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Publication | Rapport annuel 2014 du BSI, section 3.3.1 [S1] |
| Date de l'attaque | Non donnée |
| Victime | « Une aciérie en Allemagne », non nommée |
| Secteur | Métallurgie |
| Entrée | Courriels ciblés et ingénierie sociale élaborée [S1] |
| Effet physique | « Dommages massifs » à l'installation [S1] |
| Auteur | Non désigné ; compétences jugées **très avancées** [S1] |

### Déroulé, selon le BSI [S1]
| Étape | Ce que dit le rapport |
|---|---|
| 1. Entrée | Courriels ciblés, accès au réseau de bureau |
| 2. Progression | Avancée pas à pas jusqu'aux réseaux de production |
| 3. Étendue | De nombreux systèmes internes, jusqu'à des composants industriels |
| 4. Effet | Pannes de plus en plus fréquentes de commandes, puis d'installations entières |
| 5. Conséquence | Un haut fourneau ne peut plus être arrêté de façon régulée et se retrouve dans un état indéfini |

Le BSI ajoute que les auteurs connaissaient bien l'informatique classique **et** les commandes industrielles ainsi que le procédé.

### Pourquoi un haut fourneau est un cas à part
Un haut fourneau fonctionne en continu pendant des années. L'arrêter demande une procédure longue : baisse du vent, vidange, refroidissement. Perdre la commande au mauvais moment empêche cette procédure, et le métal peut se figer ou la paroi souffrir. *Explication générale de l'auteur, le rapport ne détaille pas le mécanisme.*

La leçon dépasse l'acier : **pour certains procédés, « tout couper » n'est pas une position sûre.**

### Ce que l'on ne sait pas
| Question | État |
|---|---|
| Quel site, quelle entreprise ? | Non publié |
| Quel logiciel malveillant ? | Non publié |
| Quels automates ? | Non publié |
| Le dommage était-il voulu ? | Non précisé : il peut résulter d'une intrusion maladroite |
| Montant des dégâts | Non publié |

Toute fiche ou présentation qui donne un nom d'entreprise, une marque ou un montant doit citer sa source ; aucune n'a été trouvée ici.

### Ce que l'on aurait pu voir
| Moment | Indice |
|---|---|
| Entrée | Courriel très bien ciblé, pièce ouverte sur un poste de bureau |
| Progression | Compte de bureau utilisé vers un serveur de production |
| Avant le dommage | **Pannes qui s'accumulent** sur des commandes sans lien entre elles |

L'accumulation de pannes est le signal clé du récit : elle précède le dommage.

## Risques et attaques
### Techniques, lecture de l'auteur d'après [S1] et [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Spearphishing Attachment* | T0865 | Courriels ciblés (le rapport ne précise pas pièce jointe ou lien) |
| *Remote Services* | T0886 | Passage du bureau à la production, moyen non précisé |
| *Loss of Control* | T0827 | Arrêt régulé impossible |
| *Damage to Property* | T0879 | Installation endommagée |

MITRE n'a pas de page consacrée à cette attaque dans les éléments consultés : ce classement est un **avis**.

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Le bureau est l'antichambre de l'usine | Aucune session directe d'un poste de bureau vers la production |
| Des pannes sans lien sont un signal | Tenir **un seul** registre des pannes, relu aussi sous l'angle cyber |
| L'arrêt sûr doit être possible sans informatique | Procédure manuelle écrite, essayée, avec les outils sur place |
| Un attaquant maladroit est dangereux aussi | La protection ne doit pas parier sur sa compétence |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S3] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S3] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S3] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S3] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S3] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S3] |
| Contrôles de cohérence dans la logique de l'automate (R196) | Renforcé | Recommandation | [S3] |
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S3] |
| Arrêt de repli réalisable sans supervision ni réseau | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : faire sortir du registre des pannes un signal que personne ne voit ligne par ligne : beaucoup d'équipements **différents** en panne dans une même fenêtre.

**`registre.csv`**
```text
jour;equipement;cause_notee
3;soufflante 1;capteur
15;convoyeur A;moteur
29;soufflante 1;capteur
41;refroidissement 2;perte de communication
42;pesage;redémarrage automate
44;convoyeur B;inconnue
45;soufflante 2;perte de communication
46;gueulard;inconnue
60;pesage;capteur
```

**`pannes.py`**
```python
# pannes.py registre.csv fenetre_jours seuil : pannes groupées sur des équipements différents
import csv, sys
F, seuil = int(sys.argv[2]), int(sys.argv[3])
p = [(int(l["jour"]), l["equipement"], l["cause_notee"]) for l in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";")]
best = max((len({e for j, e, _ in p if d <= j < d + F}), -d) for d in {j for j, *_ in p})
n, d = best[0], -best[1]
print(f"Au plus {n} équipements différents en panne sur {F} jours (jours {d} à {d + F - 1})")
if n >= seuil:
    print("ALERTE : demander une analyse cyber en plus de la maintenance")
    for j, e, c in p:
        if d <= j < d + F: print(f"  jour {j} {e} : {c}")
```

```bash
python3 pannes.py registre.csv 7 4
```

Résultat obtenu :
```text
Au plus 5 équipements différents en panne sur 7 jours (jours 41 à 47)
ALERTE : demander une analyse cyber en plus de la maintenance
  jour 41 refroidissement 2 : perte de communication
  jour 42 pesage : redémarrage automate
  jour 44 convoyeur B : inconnue
  jour 45 soufflante 2 : perte de communication
  jour 46 gueulard : inconnue
```

Données **fictives**.

**Questions**
1. Pourquoi compter les équipements différents et non les pannes ? *Un seul capteur capricieux ne doit pas déclencher l'alerte.*
2. Quelles causes notées doivent inquiéter ? *« Inconnue », « perte de communication », « redémarrage » : elles décrivent l'effet, pas la cause.*
3. Qui reçoit l'alerte la nuit ? *À écrire dans la procédure avant d'en avoir besoin.*

## Fiches liées
- [[Attaques_sur_les_automates_et_lecons]]
- [[Segmentation_et_zones]]
- [[Bastion_d_administration]]
- [[Sensibilisation_des_utilisateurs]]
- [[Gestion_d_un_incident]]
- [[Attaque_Ukraine_2015_BlackEnergy]]
- [[Attaque_LockerGoga_Norsk_Hydro]]

## Sources
- [S1] *Die Lage der IT-Sicherheit in Deutschland 2014*, BSI, version 2014, 2014 — https://www.bsi.bund.de/SharedDocs/Downloads/DE/BSI/Publikationen/Lageberichte/Lagebericht2014.pdf?__blob=publicationFile
- [S2] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
