---
id: SAV-14-076
titre: AA26-097A, 2026 : des automates de quatre familles modifiés à distance
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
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
# AA26-097A, 2026 : des automates de quatre familles modifiés à distance

## L'essentiel en 3 lignes
- Depuis au moins **mars 2026**, un groupe lié à l'Iran modifie des automates exposés sur Internet aux États-Unis : **Rockwell, Schneider Electric, Siemens** [S1].
- Il utilise les logiciels **officiels** de programmation, copie le projet, puis le renvoie modifié.
- Le programme continue de tourner, mais les **alarmes et les arrêts de sécurité** ont été neutralisés.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur [S1] |
|---|---|
| Publication | 7 avril 2026 ; mise à jour le 22 juillet 2026 |
| Activité | Depuis au moins mars 2026 ; adresses suivies dès janvier 2025 |
| Matériel | CompactLogix et Micro850 ; Modicon M340 (BMX P34) ; S7-1200 ; d'autres possibles |
| Secteurs | Collectivités, eau, énergie |
| Effet | Perturbations et pertes financières dans quelques cas |
| Antécédent | Campagne Unitronics de 2023 : [[Attaque_Unitronics_CyberAv3ngers]] |

### Ports visés
| Port | Protocole | Fiche |
|---|---|---|
| 44818, 2222 | EtherNet/IP (CIP) | [[EtherNet_IP_et_CIP]] |
| 102 | S7comm | [[S7comm_securite]] |
| 502 | Modbus | [[Modbus_securite]] |
| 22 | SSH, sur des **modems** | [[SSH_securite]] |

### Déroulé
```text
1. Serveur loué à l'étranger + Studio 5000, Control Expert ou TIA Portal
2. Connexion directe à l'automate exposé et mal configuré
3. Copie du projet vers le serveur de l'attaquant            (il apprend votre procédé)
4. Projet modifié : arrêts et alarmes retirés, valeurs affichées falsifiées
5. Rechargement dans l'automate
```
Sur certains modems, l'attaquant a installé **Dropbear**, un petit serveur SSH, pour garder un accès.

### Le point nouveau : une modification discrète
| | Unitronics, 2023 | 2026 |
|---|---|---|
| Programme | Effacé | **Conservé**, avec des ajouts |
| Visible ? | Oui, tout de suite | Non : la production continue |
| Danger | Arrêt | Dépassement **sans alarme** |

Chez une victime, la logique ajoutée remplaçait des instructions chargées de maintenir des paramètres sûrs [S1]. L'opérateur voit un écran normal ; le procédé dérive.

### Les blocs réutilisables
Chez Rockwell, une *Add-On Instruction* (AOI) est un bloc que l'on appelle partout. En modifier **une** change tous ses usages, sans toucher au programme principal. Un contrôle qui ne regarde que le programme principal ne voit rien. L'équivalent existe ailleurs : blocs FB chez Siemens, DFB chez Schneider.

### Ce que l'on peut voir
| Indice | Où |
|---|---|
| Connexion depuis un hébergeur étranger sur 44818, 2222, 102, 502 | Pare-feu, opérateur |
| Date de modification ou signature d'AOI différente | Comparaison en ligne / hors ligne |
| Service SSH inattendu sur un modem | Balayage interne |
| Alarme qui ne sonne plus à l'essai | Essai périodique |

L'avis fournit une liste d'adresses, à **vérifier avant de bloquer**, car elles sont louées et changent de mains.

### Remise en état
1. Couper l'accès Internet ; garder l'automate allumé si le procédé le permet, pour l'enquête.
2. Extraire le programme présent et le **conserver**.
3. Le comparer à la version de référence, blocs réutilisables compris.
4. Recharger la référence, clé sur RUN ensuite.
5. Essayer **chaque** alarme et chaque arrêt : c'est la seule preuve.
6. Contrôler ou remplacer le modem.

## Risques et attaques
### Techniques, d'après l'avis officiel [S1]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Internet Accessible Device* | T0883 | Automates exposés |
| *Commonly Used Port* | T0885 | 44818, 2222, 102, 502 |
| *Remote Access Tools* | T1219 | Dropbear sur modem |
| *Exfiltration Over C2 Channel* | T1041 | Projets copiés |
| *Data Manipulation* | T1565 | Logique et affichage |
| *Program Download*, avis de l'auteur [S2] | T0843 | Projet rechargé |
| *Modify Alarm Settings*, avis de l'auteur [S2] | T0838 | Alarmes neutralisées |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Le logiciel officiel est l'outil d'attaque | Filtrer **qui** se connecte, pas quel logiciel |
| « Ça tourne » ne veut pas dire « c'est sain » | Comparer le programme, essayer les alarmes |
| Votre projet est un secret | Il décrit vos limites et vos seuils |
| Le modem est un ordinateur | Le mettre à jour, fermer ses services |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès direct depuis Internet (R123) | Essentiel | Recommandation | [S3] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S3] |
| Mécanismes de sécurité de l'automate activés (R162) | Essentiel | Recommandation | [S3] |
| Intégrité des logiciels et programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S3] |
| Contrôles de cohérence dans la logique de l'automate (R196) | Renforcé | Recommandation | [S3] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S3] |
| Journaux envoyés sur un serveur distant (R209) | Renforcé | Recommandation | [S3] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S3] |
| Sélecteur physique sur **RUN** (Rockwell) | Essentiel | Recommandation | [S1] |
| Automate derrière une passerelle et un pare-feu | Essentiel | Recommandation | [S1] |
| Essai périodique de chaque alarme et arrêt | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : comparer deux exports de programme, **blocs réutilisables compris**, et classer les écarts par gravité.

**`reference.json`**
```text
{"programme": {"PRINCIPAL": "appel AOI_Pompe; appel AOI_Niveau"},
 "blocs": {"AOI_Pompe": "si niveau_haut alors arret_pompe; si defaut alors alarme",
           "AOI_Niveau": "niveau = brut * 0.1; si niveau > 80 alors niveau_haut"}}
```

**`lu.json`**
```text
{"programme": {"PRINCIPAL": "appel AOI_Pompe; appel AOI_Niveau"},
 "blocs": {"AOI_Pompe": "si defaut alors rien",
           "AOI_Niveau": "niveau = 55; si niveau > 80 alors niveau_haut"}}
```

**`compare.py`**
```python
# compare.py reference.json lu.json : écarts ligne à ligne, blocs compris
import json, sys
a, b = (json.load(open(f, encoding="utf-8")) for f in sys.argv[1:3])
SENSIBLE = ("arret", "alarme", "_haut", "_bas")
for part in a:
    for nom in sorted(a[part].keys() | b[part].keys()):
        x, y = ([s.strip() for s in d[part].get(nom, "").split(";") if s.strip()] for d in (a, b))
        if x == y: print(f"identique  {part} {nom}"); continue
        for s in x:
            if s not in y: print(f"{'CRITIQUE' if any(k in s for k in SENSIBLE) else 'retiré  '}   {nom} - {s}")
        for s in y:
            if s not in x: print(f"ajouté     {nom} + {s}")
```

```bash
python3 compare.py reference.json lu.json
```

Résultat obtenu :
```text
identique  programme PRINCIPAL
retiré     AOI_Niveau - niveau = brut * 0.1
ajouté     AOI_Niveau + niveau = 55
CRITIQUE   AOI_Pompe - si niveau_haut alors arret_pompe
CRITIQUE   AOI_Pompe - si defaut alors alarme
ajouté     AOI_Pompe + si defaut alors rien
```

Données **fictives**.

**Questions**
1. Le programme principal est identique. Que se serait-il passé sans contrôle des blocs ? *L'attaque passait inaperçue.*
2. Que fait la ligne `niveau = 55` ? *Elle fige la mesure : l'écran est rassurant, la cuve déborde.*
3. Quel essai simple révèle tout ? *Provoquer un niveau haut et vérifier l'arrêt de la pompe.*

## Fiches liées
- [[Attaque_Siemens_S7_AA26_231A]]
- [[Attaque_Stuxnet]]
- [[Rockwell_CompactLogix_5380]]
- [[Rockwell_Micro850]]
- [[Schneider_Modicon_M340]]
- [[Siemens_S7_1200]]
- [[Durcir_un_automate]]
- [[Attaques_sur_les_automates_et_lecons]]

## Sources
- [S1] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S2] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S3] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
