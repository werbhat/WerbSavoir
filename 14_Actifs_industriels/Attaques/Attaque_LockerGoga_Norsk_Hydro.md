---
id: SAV-14-062
titre: LockerGoga chez Norsk Hydro, 2019 - tenir l'usine à la main
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Cyber-attack on Hydro"
    organisme: Norsk Hydro
    version: "mise à jour du 2024-05-15"
    date: 2024-05-15
    url: https://www.hydro.com/en/global/media/on-the-agenda/cyber-attack/
  - titre: "LockerGoga (S0372)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0372/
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
  - titre: "Hackers hit Norsk Hydro with ransomware. The company responded with transparency"
    organisme: Microsoft
    version: "page consultée"
    date: 2019-12-16
    url: https://news.microsoft.com/source/features/digital-transformation/hackers-hit-norsk-hydro-ransomware-company-responded-transparency/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# LockerGoga chez Norsk Hydro, 2019 : tenir l'usine à la main

## L'essentiel en 3 lignes
- Le **19 mars 2019**, le producteur d'aluminium Norsk Hydro est frappé par un rançongiciel, dans **toute** son organisation mondiale [S1].
- L'entreprise n'a pas été sauvée par un outil, mais par ses **sauvegardes** et sa capacité à produire **manuellement**.
- Coût estimé par l'entreprise : environ **800 millions de couronnes norvégiennes** [S1].

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 19 mars 2019, au petit matin [S1] |
| Victime | Norsk Hydro, Norvège, présent dans le monde entier |
| Logiciel | LockerGoga [S2], signalé en janvier 2019 |
| Activité la plus touchée | Extrusion [S1] |
| Autres activités | Production proche de la normale, avec procédures manuelles [S1] |
| Mode manuel | La plupart des 160 sites [S2] |
| Auteurs | Groupe criminel ; non précisé dans les sources ouvertes ici |

### Déroulé d'une attaque LockerGoga
```text
Accès au réseau --> comptes à privilèges --> copie MANUELLE du programme par SMB
      --> antivirus arrêté --> mots de passe changés, sessions fermées
      --> chiffrement, y compris des fichiers de Windows
      --> cartes réseau désactivées, arrêt du poste
```
| Étape | Détail [S2] |
|---|---|
| Copie | Par SMB, à la main : LockerGoga n'est **pas** un ver |
| Confiance | Programme **signé** avec des certificats volés |
| Défense coupée | `taskkill` juste avant le lancement |
| Exclusion | Mots de passe des comptes modifiés, utilisateurs déconnectés |
| Chiffrement | RSA-OAEP ; même des fichiers système |
| Isolement | Toutes les cartes réseau désactivées par `netsh`, Wi-Fi compris |

Le dernier point est curieux pour un rançongiciel : un poste sans réseau et sans session ne peut même plus lire facilement la demande. L'effet se rapproche d'un sabotage.

Comment l'attaquant est entré chez Hydro n'est pas dit sur la page de l'entreprise. Son responsable de la sécurité l'a raconté dans un récit publié par Microsoft [S5] :
- en **décembre 2018**, trois mois avant le chiffrement, une pièce jointe est piégée dans un échange **légitime** avec un client de confiance ;
- le salarié l'ouvre et un cheval de Troie s'installe sur son poste ;
- l'antivirus le détecte quelques jours plus tard, **trop tard**.

Une alerte antivirus « traitée » ne clôt donc pas l'incident : il faut chercher ce que le programme a fait avant d'être vu.

### Pourquoi une usine s'arrête sans que ses automates soient touchés
| Fonction perdue | Conséquence |
|---|---|
| Commandes clients | On ne sait plus **quoi** produire |
| Recettes et plans | On ne sait plus **comment** |
| Supervision Windows | On ne **voit** plus |
| Étiquettes, bons, transport | On ne peut plus **livrer** |
| Paie, achats, messagerie | L'entreprise ne se coordonne plus |

Une analyse de Mandiant va dans ce sens : dès janvier 2019, un script accompagnant LockerGoga arrêtait des processus, **dont certains industriels** [S3]. Viser les systèmes intermédiaires suffit.

### La réponse de Hydro
| Choix | Détail |
|---|---|
| Restaurer | Postes et serveurs chiffrés **reconstruits à partir des sauvegardes** [S1] |
| Tout vérifier | Chaque PC et serveur contrôlé avant retour en service [S1] |
| Produire | Modes manuels, méthodes de contournement [S1] |
| Communiquer | Informations publiques régulières, page dédiée toujours en ligne |
| S'entourer | Police (Kripos), autorité nationale (NSM), experts externes, assurance [S1] |
| Apprendre | Équipe de sécurité réorganisée [S1] |

Ce comportement est souvent montré en exemple, à juste titre : une entreprise qui dit clairement ce qui se passe garde la confiance de ses clients.

### Ce que l'on pouvait voir
| Indice | Délai avant chiffrement |
|---|---|
| Nouveau membre d'un groupe d'administration | Jours |
| Un exécutable copié sur de nombreux partages `ADMIN$` | Heures |
| Arrêt groupé de l'antivirus | **Minutes** |
| Changement en masse de mots de passe | Trop tard |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Subvert Trust Controls: Code Signing* | T1553.002 | Certificats volés |
| *Lateral Tool Transfer* | T1570 | Copie par SMB |
| *Disable or Modify Tools* | T1685 | Antivirus arrêté |
| *Account Access Removal* | T1531 | Mots de passe changés |
| *Data Encrypted for Impact* | T1486 | Fichiers et système |
| *Block Communications: Ethernet*, *Wi-Fi* | T1695.002, T1695.003 | Cartes désactivées |
| *Loss of Control*, *Loss of View* | T0827, T0829 | Passage en manuel |
| *Loss of Productivity and Revenue* | T0828 | Cadence réduite |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| Le mode manuel est une mesure de cybersécurité | Procédures **imprimées**, personnel formé, essai annuel |
| La sauvegarde n'a de valeur que restaurée | Mesurer le temps de reconstruction d'**un** poste, puis multiplier |
| La gestion arrête l'atelier | Classer les serveurs de gestion indispensables à la production |
| La transparence paie | Préparer des messages types avant la crise |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S4] |
| Sauvegardes hors de portée d'un attaquant (R11) | Essentiel | Recommandation | [S4] |
| Modes dégradés utilisables malgré les mesures de sécurité (R77) | Essentiel | Recommandation | [S4] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S4] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S4] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S4] |
| Liste d'applications autorisées (R161) | Renforcé | Recommandation | [S4] |
| Journaux envoyés sur un serveur distant (R209) | Renforcé | Recommandation | [S4] |
| Copie imprimée des procédures et des recettes vitales | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : estimer combien de temps l'usine doit tenir à la main. Le calcul est simple ; le résultat surprend toujours.

**`parc.csv`**
```text
systeme;nombre;heures_par_unite;priorite;vital
Contrôleurs de domaine;4;6;1;oui
Serveurs de recettes;3;8;2;oui
Supervision;12;5;3;oui
Postes IHM;60;2;4;oui
Postes de bureau;400;1;5;non
```

**`reprise.py`**
```python
# reprise.py parc.csv equipes : durée de reconstruction, équipes en 3x8 (24 h par jour)
import csv, sys
eq, cumul = int(sys.argv[2]), 0.0
for l in sorted(csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"), key=lambda l: int(l["priorite"])):
    h = int(l["nombre"]) * float(l["heures_par_unite"]) / eq
    cumul += h
    print(f"{l['systeme']:24} {h:6.1f} h   terminé après {cumul / 24:4.1f} jours")
    if l["vital"] == "oui": vital = cumul
print(f"Marche manuelle à prévoir : {vital / 24:.1f} jours au moins, avec {eq} équipes")
```

```bash
python3 reprise.py parc.csv 4
```

Résultat obtenu :
```text
Contrôleurs de domaine      6.0 h   terminé après  0.2 jours
Serveurs de recettes        6.0 h   terminé après  0.5 jours
Supervision                15.0 h   terminé après  1.1 jours
Postes IHM                 30.0 h   terminé après  2.4 jours
Postes de bureau          100.0 h   terminé après  6.5 jours
Marche manuelle à prévoir : 2.4 jours au moins, avec 4 équipes
```

Données **fictives**.

**Questions**
1. Que manque-t-il à ce calcul ? *Le temps d'enquête **avant** de restaurer, et la vérification des sauvegardes.*
2. Comment diviser la durée par deux sans embaucher ? *Images prêtes à l'emploi, déploiement automatique depuis un réseau propre.*
3. Tenez-vous cette durée avec le papier, les étiquettes et le personnel actuels ?

## Fiches liées
- [[Premiers_reflexes_rancongiciel]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[Tests_de_restauration]]
- [[Attaque_EKANS_Snake]]
- [[Attaque_Colonial_Pipeline]]
- [[Signature_de_code_et_horodatage]]
- [[Gestion_d_un_incident]]

## Sources
- [S1] *Cyber-attack on Hydro*, Norsk Hydro, version mise à jour du 2024-05-15, 2024-05-15 — https://www.hydro.com/en/global/media/on-the-agenda/cyber-attack/
- [S2] *LockerGoga (S0372)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/software/S0372/
- [S3] *Ransomware Against the Machine: How Adversaries are Learning to Disrupt Industrial Production*, Mandiant (Google Cloud), version page consultée, 2020-02-24 — https://cloud.google.com/blog/topics/threat-intelligence/ransomware-against-machine-learning-to-disrupt-industrial-production/
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S5] *Hackers hit Norsk Hydro with ransomware. The company responded with transparency*, Microsoft, version page consultée, 2019-12-16 — https://news.microsoft.com/source/features/digital-transformation/hackers-hit-norsk-hydro-ransomware-company-responded-transparency/
