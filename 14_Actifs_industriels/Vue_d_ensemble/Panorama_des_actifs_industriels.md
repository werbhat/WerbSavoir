---
id: SAV-14-001
titre: Panorama des actifs industriels
domaine: 14_Actifs_industriels
sous_domaine: Vue_d_ensemble
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "ICS Assets"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/assets/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
  - titre: "Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)"
    organisme: NSA, CISA, FBI, DOE, EPA
    version: "page consultée"
    date: 2026-08-19
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Panorama des actifs industriels

## L'essentiel en 3 lignes
- Un actif industriel **agit sur le monde physique** : une erreur ou une attaque peut blesser, pas seulement voler des données.
- L'automate commande, l'IHM montre, la station d'ingénierie **programme** : c'est elle qui a le plus de pouvoir.
- Première mesure : un **inventaire exact**, avec version, position du commutateur et date de fin de vie.

## Fonctionnement
### Qui fait quoi ?
| Actif [S1] | Rôle | Ce que gagne un attaquant |
|---|---|---|
| **Automate** (PLC, PAC) | Lit des capteurs, exécute un programme en boucle, commande | Le procédé |
| **Contrôleur de sûreté** (SIS) | Arrête l'installation avant l'accident | La dernière barrière : voir [[Automates_de_securite_SIS]] |
| Système de contrôle distribué (DCS) | Pilote une usine entière | Vue et commande d'ensemble |
| Poste de télégestion (RTU) | Automate de site isolé, relié par radio ou 4G | Accès à distance peu surveillé |
| Équipement électrique intelligent (IED) | Protège une ligne, un transformateur | Coupures |
| **Robot** | Déplace, soude, assemble | Mouvement : voir [[Robots_industriels]] |
| Variateur, servo-commande | Vitesse et couple d'un moteur | Casse mécanique |
| Entrées-sorties déportées | Relient capteurs et automate | Fausses mesures |
| **IHM**, SCADA | Montre et commande | Tromper l'opérateur : voir [[IHM_SCADA_et_historisation]] |
| Historisation | Archive les mesures | Passerelle vers le réseau de gestion |
| **Station d'ingénierie** | Programme les automates | **Tout** : voir [[Stations_d_ingenierie]] |
| Passerelle, modem | Relie deux mondes | Porte d'entrée |

### Où se trouvent-ils ?
```text
Niveau 4  Gestion : ERP, messagerie
────────── DMZ industrielle : relais, copie de l'historique, serveur de rebond ──────────
Niveau 3  Exploitation : historisation, gestion de production, station d'ingénierie
Niveau 2  Supervision : SCADA, IHM
Niveau 1  Commande : automates, robots, variateurs      │ SÛRETÉ : SIS, séparé
Niveau 0  Procédé : capteurs, vannes, moteurs           │
```
Aucun flux direct entre le niveau 4 et les niveaux 1 et 2.

### En quoi c'est différent de l'informatique
| | Bureautique | Industriel |
|---|---|---|
| Priorité | Confidentialité | **Sécurité des personnes**, disponibilité |
| Durée de vie | 3 à 5 ans | 15 à 30 ans |
| Mise à jour | Mensuelle | À l'arrêt annuel, après essai |
| Redémarrer | Gênant | Peut être dangereux |
| Balayage réseau | Courant | **Peut arrêter un vieil automate** |
| Panne sûre | Couper l'accès | Dépend du procédé : arrêter n'est pas toujours sûr |

### Anatomie d'un automate
| Partie | Rôle | Point de sécurité |
|---|---|---|
| Unité centrale | Exécute le cycle : lire, calculer, écrire | Micrologiciel |
| **Commutateur RUN / REM / PROG / STOP** | Autorise ou non la modification | **À mettre sur RUN** |
| Module réseau | Ethernet, bus de terrain | Services inutiles, micrologiciel **à part** |
| Carte mémoire | Programme, parfois secrets | Vol, remplacement |
| Alimentation, pile | Conserve programme et heure | Pile morte : programme perdu |

### La fiche d'identité à remplir pour chaque actif
| Groupe | Champs |
|---|---|
| Identité | Repère, lieu, constructeur, référence complète, numéro de série |
| Versions | Micrologiciel de l'unité **et** des modules, logiciel de programmation |
| Réseau | Adresse, VLAN, ports ouverts, correspondants autorisés |
| Rôle | Procédé, conséquence d'un arrêt, conséquence d'une **mauvaise commande** |
| Protection | Position du commutateur, mot de passe, services désactivés |
| Vie | Fin de vente, fin de support, pièces en stock |
| Reprise | Emplacement de la copie, empreinte, date du dernier essai |

Ne pas balayer pour inventorier : partir des armoires, des programmes et d'une **écoute passive** ([[Analyser_le_trafic_OT_avec_Wireshark]]).

## Risques et attaques
| Faiblesse courante | Conséquence |
|---|---|
| Protocole sans authentification ([[Modbus_securite]], [[S7comm_securite]]) | Toute machine du réseau peut commander |
| Automate joignable depuis Internet | Première cause des attaques de 2026 [S3] |
| Prestataire avec accès permanent | Accès oublié, compte partagé |
| Matériel en fin de vie | Failles sans correctif |
| Même mot de passe partout | Un site compromis les compromet tous |

Le détail des attaques réelles est dans [[Attaques_sur_les_automates_et_lecons]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S2] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S2] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S2] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S2] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S3] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S3] |
| Inventaire tenu à jour, versions et fins de vie comprises | Essentiel | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`parc.csv`**
```text
nom;gamme;firmware;commutateur;internet;copie_verifiee;mot_de_passe
API-01;S7-1500;3.1.4;RUN;non;oui;oui
API-02;S7-1200;4.4.0;-;non;oui;oui
API-03;S7-300;3.3.10;RUN;non;non;oui
API-04;M340;3.50;-;oui;non;non
API-05;M580;4.20;-;non;oui;oui
API-06;M241;5.2.11.18;RUN;non;oui;non
API-07;CompactLogix;33.011;REM;non;oui;oui
API-08;SLC500;-;PROG;non;non;non
API-09;S7-200SMART;2.8;-;non;oui;oui
```

**`audit_parc.py`**
```python
# audit_parc.py parc.csv : ordre de traitement d'un parc d'automates
import csv, sys
# version minimale corrigée et avis d'origine ; None : aucun correctif de micrologiciel prévu
REF = {"S7-1500": ("2.9.2", "SSA-568427"), "S7-1200": ("4.5.0", "SSA-568427"), "M340": ("3.60", "CVE-2023-6408"),
       "M580": ("4.20", "CVE-2023-6408"), "M241": ("5.2.11.29", "CVE-2024-11737"), "S7-300": (None, "SSA-381684"),
       "S7-200SMART": (None, "SSA-969738"), "CompactLogix": (None, "CVE-2021-22681"), "SLC500": (None, "arrêt de vente")}
v = lambda s: tuple(int(x) for x in s.split("."))
lignes = []
for a in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    p, n = [], 0
    mini, avis = REF[a["gamme"]]
    if a["internet"] == "oui": p.append("DÉBRANCHER D'INTERNET"); n += 100
    if mini is None: p.append(f"pas de correctif ({avis}) : isoler"); n += 20
    elif v(a["firmware"]) < v(mini): p.append(f"mettre à jour vers {mini} ou plus ({avis})"); n += 25
    if a["commutateur"] in ("REM", "PROG"): p.append(f"commutateur sur {a['commutateur']} : passer en RUN"); n += 30
    if a["mot_de_passe"] == "non": p.append("aucun mot de passe"); n += 20
    if a["copie_verifiee"] == "non": p.append("copie du programme non vérifiée"); n += 15
    lignes.append((n, a["nom"], a["gamme"], p))
for n, nom, g, p in sorted(lignes, reverse=True): print(f"{n:3} {nom} {g:12} {' ; '.join(p) or 'rien à signaler'}")
```

```bash
python3 audit_parc.py parc.csv
```

Résultat obtenu :
```text
160 API-04 M340         DÉBRANCHER D'INTERNET ; mettre à jour vers 3.60 ou plus (CVE-2023-6408) ; aucun mot de passe ; copie du programme non vérifiée
 85 API-08 SLC500       pas de correctif (arrêt de vente) : isoler ; commutateur sur PROG : passer en RUN ; aucun mot de passe ; copie du programme non vérifiée
 50 API-07 CompactLogix pas de correctif (CVE-2021-22681) : isoler ; commutateur sur REM : passer en RUN
 45 API-06 M241         mettre à jour vers 5.2.11.29 ou plus (CVE-2024-11737) ; aucun mot de passe
 35 API-03 S7-300       pas de correctif (SSA-381684) : isoler ; copie du programme non vérifiée
 25 API-02 S7-1200      mettre à jour vers 4.5.0 ou plus (SSA-568427)
 20 API-09 S7-200SMART  pas de correctif (SSA-969738) : isoler
  0 API-05 M580         rien à signaler
  0 API-01 S7-1500      rien à signaler
```

Le parc est **fictif** et les poids sont un choix de l'auteur : les adapter à vos conséquences réelles. Les versions minimales viennent des avis cités et corrigent **ces failles-là seulement** : consulter l'avis le plus récent.

**Questions**
1. Pourquoi API-04 passe-t-il devant tous les autres ?
2. API-07 est à jour, et pourtant classé troisième. Pourquoi ?
3. Quelle colonne manque pour décider vraiment ?

*Réponses :* 1. Il est joignable d'Internet. 2. La faille de sa famille n'a pas de correctif ; la clé sur RUN est la parade, et elle est sur REM. 3. La conséquence sur le procédé.

## Fiches liées
- [[Durcir_un_automate]]
- [[Attaques_sur_les_automates_et_lecons]]
- [[Comparatif_des_protocoles_OT]]
- [[IEC_62443_industriel]]
- [[Segmentation_et_zones]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *ICS Assets*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/assets/
- [S2] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S3] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S4] *Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
