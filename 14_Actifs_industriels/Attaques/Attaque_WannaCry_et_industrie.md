---
id: SAV-14-059
titre: WannaCry, mai 2017 - le ver qui entre dans les ateliers
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Indicators Associated With WannaCry Ransomware (TA17-132A)"
    organisme: CISA (US-CERT)
    version: "dernière révision"
    date: 2018-06-07
    url: https://www.cisa.gov/news-events/alerts/2017/05/12/indicators-associated-wannacry-ransomware
  - titre: "WannaCry (S0366)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0366/
  - titre: "Microsoft Security Bulletin MS17-010 - Critical"
    organisme: Microsoft
    version: "1.0"
    date: 2017-03-14
    url: https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
  - titre: "Investigation - WannaCry cyber attack and the NHS"
    organisme: National Audit Office (Royaume-Uni)
    version: "page consultée"
    date: 2017-10-27
    url: https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/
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
  - titre: "WannaCry - Two Weeks and 16 Million Averted Ransoms Later"
    organisme: Kryptos Logic
    version: "page consultée"
    date: 2017-05-30
    url: https://www.kryptoslogic.com/blog/2017/05/wannacry-two-weeks-and-16-million-averted-ransoms-later/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# WannaCry, mai 2017 : le ver qui entre dans les ateliers

## L'essentiel en 3 lignes
- Le **12 mai 2017**, un rançongiciel se propage **seul** par une faille de SMBv1, dans plus de 150 pays [S1].
- Il ne vise pas l'industrie ; il y entre parce que les postes d'atelier sont **anciens, non corrigés et reliés au bureau** [S2].
- Le correctif existait depuis le **14 mars 2017** [S3].

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 12 mai 2017 [S1] |
| Type | Rançongiciel **et** ver |
| Faille | MS17-010, exploit EternalBlue, SMBv1 [S1] |
| Rançon demandée | 0,1781 bitcoin, environ 300 dollars [S1] |
| Attribution | Gouvernement nord-coréen, selon les États-Unis [S1] |
| Lien avec l'industrie | A atteint des réseaux industriels depuis l'informatique de gestion [S2] |

### Chronologie
| Date | Fait |
|---|---|
| 14 mars 2017 | Microsoft publie MS17-010 [S3] |
| Mars et avril 2017 | Alertes de NHS Digital demandant de corriger [S4] |
| 12 mai 2017, matin | Début de la propagation [S1] |
| 12 mai 2017 | Un chercheur active le « bouton d'arrêt » [S4] |
| 13 mai 2017 | Correctifs exceptionnels pour Windows XP, 8 et Server 2003 [S1] |

### Déroulé
```text
1. Un poste est atteint par SMB (port 445)
2. Le programme tente de joindre un nom de domaine absurde
      - il répond     --> le programme s'arrête
      - pas de réponse --> il continue
3. Il chiffre les fichiers et affiche la demande
4. Il cherche d'autres machines sur le port 445 : retour en 1
```
**Le bouton d'arrêt** a un effet inattendu dans l'industrie. Un atelier **sans Internet** ne peut pas joindre ce domaine : le ver y continue donc son œuvre. L'isolement partiel, sans correctif, aggravait la situation. *Déduction de l'auteur à partir du comportement décrit par [S1].*

### Comment un ver de bureau arrive dans un atelier
| Chemin | Exemple |
|---|---|
| Réseau à plat | Bureau et atelier sur le même commutateur |
| Machine à deux cartes réseau | Poste d'archivage relié aux deux mondes |
| Portable de maintenance | Branché le matin au bureau, l'après-midi sur la machine |
| VPN d'un fournisseur | Son réseau est infecté, le vôtre le devient |
| Machine neuve | Livrée avec un Windows jamais mis à jour |

### Ce qui se passe à l'arrivée
Les automates ne sont pas chiffrés : ils ne fonctionnent pas sous Windows. Ce qui tombe, ce sont l'IHM, la supervision, la recette, l'étiquetage, l'historisation. La machine tourne parfois encore, mais **sans yeux** ; on l'arrête par prudence.

Certains équipements redémarrent en boucle sans être chiffrés, car l'exploit fait planter des versions anciennes de Windows. Des essais publiés fin mai 2017 le montrent sur Windows XP [S7] :

| Système testé | Résultat de l'attaque par le réseau [S7] |
|---|---|
| Windows XP SP2 | Pas d'infection |
| Windows XP SP3 | Écrans bleus aléatoires, pas d'infection |
| Windows XP SP2 et SP3, porte dérobée DOUBLEPULSAR déjà présente | Écrans bleus et redémarrages répétés, pas d'infection |
| Windows 7 SP1 64 bits | Infecté, après plusieurs tentatives |

Windows XP n'est pas à l'abri pour autant : si le programme est lancé **sur le poste**, les fichiers sont chiffrés [S7].

### Un cas documenté à fond : les hôpitaux anglais
Un hôpital ressemble à une usine : appareils anciens, service continu, Windows embarqué. L'audit britannique relève [S4] :
| Constat | Valeur |
|---|---|
| Établissements perturbés | Au moins 81 groupements hospitaliers sur 236 |
| Rendez-vous annulés | 6 912 recensés, plus de 19 000 estimés |
| Rançon payée | Aucune |
| Plan d'incident | Existait, mais jamais essayé localement |
| Courriel | Coupé ou infecté : coordination par téléphones personnels |

Des usines ont aussi été touchées ; leurs noms et leurs pertes, cités dans la presse, ne sont pas repris ici faute de source primaire ouverte.

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Un poste ouvre des connexions 445 vers des dizaines d'adresses par minute | Sonde, pare-feu interne |
| Trafic 445 entre deux postes d'opérateur | Il ne devrait **jamais** y en avoir |
| Requête DNS vers un nom sans signification | Serveur DNS |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Exploitation of Remote Services* | T0866 | MS17-010 jusque dans les réseaux industriels |
| *Lateral Tool Transfer* | T0867 | Copie par SMB |
| *Loss of View*, avis de l'auteur [S5] | T0829 | IHM et supervision indisponibles |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| On peut être victime sans être visé | Se protéger même si « personne ne nous en veut » |
| Un poste non corrigé doit être **entouré** | Port 445 fermé autour de lui, liste d'applications |
| « Pas d'Internet » n'est pas « isolé » | Vérifier tous les chemins indirects |
| Le plan non essayé ne sert pas | Exercice annuel, y compris sans courriel |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S6] |
| Équipements obsolètes identifiés et cloisonnés (R107) | Essentiel | Recommandation | [S6] |
| Correctifs appliqués d'abord aux équipements exposés (R169) | Essentiel | Recommandation | [S6] |
| Protocoles non sécurisés désactivés (R153) | Essentiel | Recommandation | [S6] |
| Vulnérabilités non corrigées recensées (R170) | Essentiel | Recommandation | [S6] |
| Plan de gestion de l'obsolescence (R59) | Renforcé | Recommandation | [S6] |
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S6] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S6] |
| Appliquer MS17-010 et désactiver SMBv1 | Essentiel | Recommandation | [S3] |
| Poste maintenance contrôlé avant chaque branchement | Essentiel | Avis | WerbSavoir |

La désactivation de SMBv1 figure dans le bulletin comme mesure de contournement ; tester avant, certaines IHM anciennes en dépendent encore.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : repérer un ver dans un journal de flux, et mesurer jusqu'où il irait selon le cloisonnement.

**`flux.csv`**
```text
minute;source;destination;port
1;10.1.0.20;10.1.0.5;445
1;10.1.0.21;10.1.0.5;445
2;10.1.0.33;10.1.0.40;445
2;10.1.0.33;10.1.0.41;445
2;10.1.0.33;10.1.0.42;445
2;10.1.0.33;10.1.0.43;445
2;10.1.0.33;10.50.0.10;445
```

**`zones.csv`**
```text
de;vers;port445
bureau;bureau;oui
bureau;archivage;oui
archivage;supervision;oui
supervision;ihm;oui
bureau;ihm;non
```

**`ver.py`**
```python
# ver.py flux.csv zones.csv : détection simple et calcul de portée (aucune attaque)
import csv, sys
lire = lambda f: list(csv.DictReader(open(f, encoding="utf-8"), delimiter=";"))
c = {}
for f in lire(sys.argv[1]):
    if f["port"] == "445": c.setdefault((f["source"], f["minute"]), set()).add(f["destination"])
for (src, m), d in c.items():
    if len(d) >= 4: print(f"VER PROBABLE : {src} vers {len(d)} machines sur 445 à la minute {m}")
ok = [(z["de"], z["vers"]) for z in lire(sys.argv[2]) if z["port445"] == "oui"]
def portee(liens):
    vu, file = {"bureau"}, ["bureau"]
    while file:
        a = file.pop()
        for x, y in liens:
            if x == a and y not in vu: vu.add(y); file.append(y)
    return sorted(vu)
print("Atteint depuis le bureau :", ", ".join(portee(ok)))
for l in ok:
    if l[0] != l[1]: print(f"  en fermant 445 de {l[0]} vers {l[1]} :", ", ".join(portee([x for x in ok if x != l])))
```

```bash
python3 ver.py flux.csv zones.csv
```

Résultat obtenu :
```text
VER PROBABLE : 10.1.0.33 vers 5 machines sur 445 à la minute 2
Atteint depuis le bureau : archivage, bureau, ihm, supervision
  en fermant 445 de bureau vers archivage : bureau
  en fermant 445 de archivage vers supervision : archivage, bureau
  en fermant 445 de supervision vers ihm : archivage, bureau, supervision
```

Données **fictives**.

**Questions**
1. La règle « bureau vers IHM : non » protège-t-elle les IHM ? *Non : le ver y arrive en trois sauts.*
2. Quel lien fermer en premier ? *Bureau vers archivage : il protège tout l'atelier d'un coup.*

## Fiches liées
- [[Attaque_NotPetya]]
- [[SMB_securite]]
- [[Fin_de_support_et_obsolescence]]
- [[Gestion_des_correctifs]]
- [[Segmentation_et_zones]]
- [[Premiers_reflexes_rancongiciel]]
- [[IHM_SCADA_et_historisation]]

## Sources
- [S1] *Indicators Associated With WannaCry Ransomware (TA17-132A)*, CISA (US-CERT), version dernière révision, 2018-06-07 — https://www.cisa.gov/news-events/alerts/2017/05/12/indicators-associated-wannacry-ransomware
- [S2] *WannaCry (S0366)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0366/
- [S3] *Microsoft Security Bulletin MS17-010 - Critical*, Microsoft, version 1.0, 2017-03-14 — https://learn.microsoft.com/en-us/security-updates/securitybulletins/2017/ms17-010
- [S4] *Investigation: WannaCry cyber attack and the NHS*, National Audit Office (Royaume-Uni), version page consultée, 2017-10-27 — https://www.nao.org.uk/reports/investigation-wannacry-cyber-attack-and-the-nhs/
- [S5] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S7] *WannaCry: Two Weeks and 16 Million Averted Ransoms Later*, Kryptos Logic, version page consultée, 2017-05-30 — https://www.kryptoslogic.com/blog/2017/05/wannacry-two-weeks-and-16-million-averted-ransoms-later/
