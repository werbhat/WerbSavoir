---
id: SAV-14-054
titre: Stuxnet, 2010 - le ver qui sabotait des centrifugeuses
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "W32.Stuxnet Dossier"
    organisme: Symantec Security Response
    version: "1.4"
    date: 2011-02-11
    url: https://docs.broadcom.com/doc/security-response-w32-stuxnet-dossier-11-en
  - titre: "INCONTROLLER - New State-Sponsored Cyber Attack Tools Target Multiple Industrial Control Systems"
    organisme: Mandiant (Google Cloud)
    version: "page consultée"
    date: 2022-04-13
    url: https://cloud.google.com/blog/topics/threat-intelligence/incontroller-state-sponsored-ics-tool/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Operation Olympic Games - Stuxnet"
    organisme: GlobalSecurity.org
    version: "page consultée"
    date: 2026-11-26
    url: https://www.globalsecurity.org/intell/ops/stuxnet.htm
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Stuxnet, 2010 : le ver qui sabotait des centrifugeuses

## L'essentiel en 3 lignes
- Découvert en **2010**, Stuxnet est le premier logiciel malveillant connu à viser des systèmes industriels [S1] : il modifiait le programme d'automates **Siemens S7-300**.
- Il faisait varier la vitesse de moteurs, tout en **rejouant à l'écran des valeurs normales** [S2].
- Il a atteint des réseaux non reliés à Internet par **clé USB**, partages et fichiers de projet STEP 7.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Découverte publique | 17 juin 2010, par VirusBlokAda [S2] |
| Premier échantillon connu | Juin 2009 [S2] ; certains composants dès novembre 2008 [S1] |
| Cible | Automates S7-315-2 pilotant des variateurs de fréquence en PROFIBUS ; code inachevé pour S7-417 [S2] |
| Postes visés | Windows avec STEP 7 et WinCC [S2] |
| Étendue | Environ 100 000 machines infectées au 29 septembre 2010, dont environ 60 % en Iran [S2] |
| Organisations visées au départ | Cinq, toutes présentes en Iran [S2] |
| Failles Windows non corrigées utilisées | Quatre [S2] |
| Certificats volés | Realtek et JMicron [S2] |

Site et auteurs : Symantec parle d'un système industriel « probablement en Iran » et ne désigne personne. Mandiant écrit que Stuxnet a saboté le programme nucléaire iranien [S3]. L'attribution aux États-Unis et à Israël, sous le nom d'opération « Olympic Games », est largement rapportée ; aucun des deux pays ne l'a reconnue officiellement [S5]. C'est donc une attribution **rapportée, non avouée**.

### Chronologie
| Date | Fait [S2] |
|---|---|
| Juin et juillet 2009 | Première vague : quatre organisations |
| 25 janvier 2010 | Pilote signé avec le certificat de Realtek |
| Mars 2010 | Deuxième vague, la plus contagieuse : 69 % des infections étudiées |
| Avril et mai 2010 | Troisième vague |
| 17 juin 2010 | Signalement par VirusBlokAda |
| 16 juillet 2010 | Certificat Realtek révoqué |
| 17 juillet 2010 | Nouveau pilote, signé JMicron ; révocation le 22 |
| 19 juillet 2010 | Siemens annonce enquêter |
| 2 août 2010 | Microsoft corrige la faille des raccourcis (MS10-046) |
| 6 août 2010 | Symantec décrit la modification cachée de l'automate |
| 14 septembre 2010 | Correctif du spouleur d'impression (MS10-061) |
| 24 juin 2012 | Date d'arrêt inscrite dans le code : plus d'infection ensuite |

### Vue d'ensemble
```text
Clé USB / prestataire
   |
   v
Poste Windows --> partages, imprimantes, base WinCC, projets STEP 7 --> autres postes
   |
   v
Console de programmation (STEP 7)
   |   la bibliothèque s7otbxdx.dll est remplacée
   v
Automate S7-315-2 --> CP 342-5 (PROFIBUS) --> variateurs --> moteurs
   |
   +--> l'écran, lui, reçoit d'anciennes valeurs normales
```

### Étape 1 : entrer et se propager
| Moyen | Détail |
|---|---|
| Clé USB | Faille des raccourcis (CVE-2010-2568) : regarder le dossier suffit. Avant 2010, `autorun.inf` [S1] |
| Spouleur d'impression | MS10-061 [S2] |
| Service Serveur de Windows | MS08-067, corrigé depuis **deux ans** [S2] |
| Partages réseau | Copie et exécution à distance [S2] |
| Base de données WinCC | Mot de passe **écrit en dur** par le constructeur [S1] |
| Projets STEP 7 | Le ver se lance à l'ouverture du projet [S2] |
| Mise à jour de proche en proche | Les copies d'un même réseau échangent leur version, sans Internet [S2] |

Une clé cessait d'infecter après trois machines, et une machine cessait d'infecter des clés après 21 jours [S2] : les auteurs voulaient limiter la contagion. Ils n'y sont pas parvenus.

### Étape 2 : se cacher sur Windows
- Pilotes signés avec des certificats volés : Windows les charge sans avertir.
- Outil de dissimulation (*rootkit*) masquant les fichiers sur la clé.
- Contournement des antivirus, injection dans des programmes de confiance.
- Contact d'un serveur de commande en HTTP, si Internet existe [S1].

### Étape 3 : reconnaître sa cible
Le ver n'agit **pas** partout. Il vérifie [S2] :
1. le type d'automate : 6ES7-**315-2** ;
2. dans les blocs système (SDB), un coupleur PROFIBUS **CP 342-5** ;
3. au moins **33** variateurs portant deux numéros d'identification PROFIBUS précis : l'un de Fararo Paya (Téhéran), l'autre de Vacon (Finlande).

Selon le constructeur majoritaire, il choisit la séquence A ou B. Ailleurs, il se propage sans toucher à l'automate. C'est une **signature de l'installation**, preuve que les auteurs connaissaient les plans.

### Étape 4 : modifier l'automate
| Bloc | Rôle normal | Ce que fait Stuxnet [S2] |
|---|---|---|
| `OB1` | Programme cyclique | Code malveillant ajouté **au début** |
| `OB35` | Tâche périodique (100 ms) | Même ajout ; peut empêcher la suite de s'exécuter |
| `DP_RECV` | Réception PROFIBUS | Remplacé ; l'original est gardé sous `FC1869` |
| 17 blocs supplémentaires | | Machine à états et données |

### Étape 5 : attendre, puis saboter
| État | Action [S2] |
|---|---|
| 1 | Observer les variateurs. La fréquence attendue est entre **807 et 1 210 Hz**. Environ 13 jours la première fois, 27 ensuite |
| 2 | Attendre deux heures |
| 3 et 4 | Envoyer de nouvelles consignes : **1 410 Hz** une fois ; **2 Hz puis 1 064 Hz** la fois suivante. De 15 à 50 minutes |
| 5 | Remettre à zéro et recommencer |
| 0 | En cas d'erreur : attendre cinq heures |

Le sabotage est **rare et bref**. Une usure anormale, des pannes sans cause visible : l'exploitant soupçonne son matériel, pas son informatique.

### Étape 6 : mentir à l'exploitant
Trois mensonges se superposent :
1. **À l'écran** : les fréquences enregistrées avant l'attaque sont rejouées vers WinCC [S2].
2. **Au programmeur** : la fausse `s7otbxdx.dll` renvoie une version propre d'`OB1` et `OB35`, et saute les blocs ajoutés dans la liste. Sur 109 fonctions de la bibliothèque, 16 sont interceptées [S2].
3. **À l'arrêt d'urgence logiciel** : `OB35` modifié empêche l'exécution du code d'origine, donc l'arrêt en douceur qu'il pouvait contenir [S2].

### La seconde charge, pour S7-417
Une « séquence C » visait des S7-417 et six groupes de **164** équipements. Elle enregistrait **21 secondes** d'entrées, puis les rejouait pendant l'action. Une fonction manque : dans la version étudiée, elle ne s'activait pas [S2].

### Ce que l'on pouvait voir
| Où | Indice |
|---|---|
| Poste STEP 7 | Présence de `s7otbxsx.dll` à côté de `s7otbxdx.dll` ; empreinte différente de celle du constructeur |
| Automate, lu depuis un poste **sain** | `OB1` commençant par un appel à `FC1865`, `OB35` par un appel à `FC1874` ; blocs `FC1869`, `DB890` |
| Réseau | Échanges SMB et RPC entre postes qui ne se parlent pas d'habitude |
| Bus de terrain | Consignes envoyées aux variateurs hors de toute commande |
| Procédé | Bruit, vibration ou vitesse mesurés sur place, différents de l'écran |

**À retenir** : comparer depuis le poste infecté ne montre rien. Il faut un second poste, de confiance.

### Idées reçues
| On lit souvent | Réalité |
|---|---|
| « Un réseau isolé est à l'abri » | Clés USB et prestataires traversent l'isolement |
| « Il a détruit des automates » | Il a modifié leur programme ; le dommage visait les moteurs |
| « Il visait tous les Siemens » | Une configuration très précise de S7-315-2 |
| « Il visait aussi les Modicon » | Aucune source ouverte ici ne le montre |
| « Quatre failles inconnues, donc imparable » | Une cinquième, MS08-067, avait un correctif ; un mot de passe était écrit en dur |

## Risques et attaques
### Techniques, selon MITRE [S1]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Replication Through Removable Media* | T0847 | Clés USB |
| *Exploitation of Remote Services* | T0866 | Base WinCC, services Windows |
| *Insecure Credentials: Hardcoded Credentials* | T1694.002 | Mot de passe WinCC |
| *Project File Infection* | T0873.001 | Projets STEP 7 |
| *Masquerading* | T0849 | Fausse `s7otbxdx.dll` |
| *Rootkit* | T0851 | Blocs cachés au programmeur |
| *Hooking* | T0874 | Ouverture des projets détournée |
| *Remote System Information Discovery* | T0888 | Lecture des SDB |
| *Monitor Process State* | T0801 | Surveillance des fréquences |
| *Program Download*, *Modify Program* | T0843, T0889 | Blocs ajoutés |
| *Modify Controller Tasking* | T0821 | `OB1` et `OB35` |
| *Modify Parameter* | T0836 | Consignes des variateurs |
| *I/O Image*, *Manipulate I/O Image* | T0877, T0835 | Enregistrement et interception (séquence C) |
| *Manipulation of Control*, *Manipulation of View* | T0831, T0832 | Procédé faussé, écran rassurant |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| La console de programmation est la porte de l'automate | La traiter comme un équipement critique : [[Stations_d_ingenierie]] |
| L'écran et l'automate peuvent mentir ensemble | Une mesure **indépendante** pour chaque grandeur dangereuse |
| Une signature valide n'est pas une garantie | Liste d'applications autorisées, pas seulement « signé donc bon » |
| L'arrêt d'urgence ne doit pas dépendre du même programme | Chaîne câblée ou automate de sûreté séparé |
| Un sabotage discret ressemble à une usure | Relier maintenance et cybersécurité dans l'analyse des pannes répétées |

### Le même scénario aujourd'hui
La recherche a montré en 2022 que l'on pouvait encore présenter au programmeur un code différent de celui qui s'exécute, sur des automates Rockwell : voir [[Rockwell_ControlLogix_5580]]. Sur les S7-1200 et 1500, une communication protégée par TLS et un mot de passe d'accès compliquent nettement l'étape 4 : [[Siemens_S7_1500]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Station de décontamination des supports amovibles (R174, R176) | Essentiel | Recommandation | [S4] |
| Console de programmation dédiée à son rôle (R190) | Essentiel | Recommandation | [S4] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S4] |
| Intégrité des logiciels et programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S4] |
| Intégrité et authenticité des logiciels livrés vérifiées (R165) | Essentiel | Recommandation | [S4] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S4] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S4] |
| Vulnérabilités non corrigées recensées (R170) | Essentiel | Recommandation | [S4] |
| Contrôles de cohérence dans la logique de l'automate (R196) | Renforcé | Recommandation | [S4] |
| Détection d'intrusion centralisée (R212) | Renforcé | Recommandation | [S4] |
| Mesure indépendante de la grandeur dangereuse, hors automate | Renforcé | Avis | WerbSavoir |
| Comparaison du programme depuis un second poste de confiance | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : reconnaître un affichage **rejoué**. Une vraie mesure a du bruit : elle ne se répète jamais à l'identique. On cherche donc une suite de valeurs déjà vue, et on compare avec un capteur indépendant.

**`fabrique.py`**
```python
# (facultatif) fabrique mesures.csv ; graine fixe pour un résultat reproductible
import random
random.seed(7)
vrai = [1000 + round(random.gauss(0, 3), 1) for _ in range(40)]
ecran = vrai[:20] + vrai[8:20] + vrai[32:]           # à t=20, on rejoue t=8 à 19
sonde = [v + round(random.gauss(0, 1), 1) for v in vrai]
for t in range(20, 32): sonde[t] = 1410 + round(random.gauss(0, 3), 1)
print("t;ecran_hz;sonde_hz")
for t in range(40): print(f"{t};{ecran[t]:.1f};{sonde[t]:.1f}")
```

**`mesures.csv`**
```text
t;ecran_hz;sonde_hz
0;1000.4;1000.9
1;998.1;997.2
2;1002.6;1003.1
3;1001.3;1000.5
4;996.9;997.8
5;1003.8;1004.0
6;999.2;998.6
7;1000.7;1001.5
8;997.5;996.9
9;1001.9;1002.7
10;1004.1;1003.3
11;998.8;999.6
12;1000.4;1408.7
13;998.1;1411.2
14;1002.6;1409.5
15;1001.3;1410.8
16;996.9;1412.1
17;1003.8;1409.9
18;999.2;1410.3
19;1000.2;1001.0
20;1002.2;1001.6
```

**`rejeu.py`**
```python
# rejeu.py mesures.csv longueur ecart_max : suites répétées et écart avec la sonde
import csv, sys
L, ecart = int(sys.argv[2]), float(sys.argv[3])
m = list(csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"))
e = [float(x["ecran_hz"]) for x in m]; s = [float(x["sonde_hz"]) for x in m]
vues, fin = {}, -1
for i in range(len(e) - L + 1):
    k = tuple(e[i:i + L])
    if k in vues and i > fin:
        n = L
        while i + n < len(e) and e[i + n] == e[vues[k] + n]: n += 1
        print(f"REJEU : écran t={i} à {i + n - 1} identique à t={vues[k]} à {vues[k] + n - 1}")
        fin = i + n - 1
    vues.setdefault(k, i)
mal = [i for i in range(len(e)) if abs(e[i] - s[i]) > ecart]
if mal: print(f"ÉCART : t={mal[0]} à {mal[-1]}, écran {e[mal[0]]:.0f} Hz, sonde {s[mal[0]]:.0f} Hz")
```

```bash
python3 rejeu.py mesures.csv 6 30
```

Résultat obtenu :
```text
REJEU : écran t=12 à 18 identique à t=0 à 6
ÉCART : t=12 à 18, écran 1000 Hz, sonde 1409 Hz
```

Données **fictives**.

**Questions**
1. Que donnerait le premier test si l'attaquant ajoutait un peu de bruit ? *Rien : il serait trompé. Le second test, lui, tient toujours.*
2. Où placer la sonde ? *Sur la machine, avec sa propre alimentation et son propre enregistreur, sans passer par l'automate ni l'écran.*
3. Une valeur parfaitement constante est-elle rassurante ? *Non : une mesure qui ne bouge plus est aussi un signe suspect.*

`fabrique.py` est fourni pour produire d'autres jeux d'essai : `python3 fabrique.py > essai.csv`.

## Fiches liées
- [[Attaques_sur_les_automates_et_lecons]]
- [[Siemens_S7_300]]
- [[Siemens_S7_400]]
- [[Stations_d_ingenierie]]
- [[S7comm_securite]]
- [[PROFIBUS]]
- [[Signature_de_code_et_horodatage]]
- [[Attaque_TRITON]]
- [[Attaque_Siemens_S7_AA26_231A]]

## Sources
- [S1] *Stuxnet (S0603)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S2] *W32.Stuxnet Dossier*, Symantec Security Response, version 1.4, 2011-02-11 — https://docs.broadcom.com/doc/security-response-w32-stuxnet-dossier-11-en
- [S3] *INCONTROLLER: New State-Sponsored Cyber Attack Tools Target Multiple Industrial Control Systems*, Mandiant (Google Cloud), version page consultée, 2022-04-13 — https://cloud.google.com/blog/topics/threat-intelligence/incontroller-state-sponsored-ics-tool/
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S5] *Operation Olympic Games - Stuxnet*, GlobalSecurity.org, version page consultée, 2026-11-26 — https://www.globalsecurity.org/intell/ops/stuxnet.htm
