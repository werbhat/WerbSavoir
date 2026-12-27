---
id: SAV-14-003
titre: Attaques réelles sur les automates et leçons
domaine: 14_Actifs_industriels
sous_domaine: Vue_d_ensemble
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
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
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "Industroyer (S0604)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0604/
  - titre: "Triton (S1009)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1009/
  - titre: "APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
  - titre: "Exploitation of Unitronics PLCs (AA23-335A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
  - titre: "FrostyGoop Incident (C0041)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0041/
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Attaques réelles sur les automates et leçons

## L'essentiel en 3 lignes
- En **2026**, des automates Rockwell, Schneider et Siemens ont été sabotés aux États-Unis, **sans faille nouvelle** : ils étaient sur Internet [S1].
- Les attaquants emploient les **logiciels officiels** des constructeurs pour lire, modifier et recharger les programmes.
- Leçon constante depuis Stuxnet : ce que montre l'écran peut être faux.

## Fonctionnement
### Chronologie
| Année | Nom | Cible | Ce qui s'est passé |
|---|---|---|---|
| 2010 | [[Attaque_Stuxnet]] [S3] | Siemens S7 | Programme modifié ; de vieilles mesures rejouées à l'écran |
| 2016 | [[Attaque_Industroyer]] [S4] | Réseau électrique | Commandes directes en protocoles industriels |
| 2017 | [[Attaque_TRITON]] [S5] | Sûreté Triconex | Attaque de la dernière barrière |
| 2022 | [[Attaque_INCONTROLLER_PIPEDREAM]] [S6] | Schneider, Omron, OPC UA | Boîte à outils découverte **avant** usage |
| 2023 | [[Attaque_Unitronics_CyberAv3ngers]] [S7] | Automates avec IHM | Mots de passe absents ou d'usine, au moins 75 appareils |
| 2024 | [[Attaque_FrostyGoop]] [S8] | Chauffage urbain | Commandes Modbus |
| **2026** | [[Attaque_Automates_AA26_097A]] [S1] | Rockwell, Schneider, Siemens | Projets volés, modifiés, rechargés |
| **2026** | [[Attaque_Siemens_S7_AA26_231A]] [S2] | Siemens S7 | Scripts écrits avec l'aide d'une IA |

Chaque attaque a son article détaillé, y compris celles qui ne touchent pas directement un automate : voir *Fiches liées*.

### La campagne AA26-097A, pas à pas [S1]
| Étape | Constat des agences |
|---|---|
| Entrée | Automates joignables d'Internet ; parfois SSH installé sur le **modem** de la victime |
| Outils | Studio 5000, Control Expert, TIA Portal, depuis des serveurs loués |
| Ports visés | 44818, 2222, 102, 502, et 22 |
| Vol | Fichiers de projet lus dans l'automate |
| Sabotage | Logique modifiée ou supprimée, **blocs réutilisables** compris ; affichages faussés |
| Effet | Arrêts d'urgence et alarmes **désactivés**, sans avertir l'opérateur |

Modèles nommés : CompactLogix et Micro850, Modicon M340, S7-1200. Les agences précisent que d'autres marques peuvent être visées et que l'avis ne signale **aucune vulnérabilité nouvelle**.

Dans un cas, le programme gardait la logique utile à l'aval, mais neutralisait les instructions chargées de maintenir des conditions sûres : l'installation **semblait** normale.

### La campagne AA26-231A [S2]
- Automates S7-200, 300, 400, 1200 et 1500, séries de sûreté comprises.
- Recherche des appareils exposés, puis scripts Python bâtis sur une bibliothèque publique, déguisés en outils de supervision.
- Lecture et écriture de blocs de données : les agences y voient surtout une **préparation**.
- L'aide d'une IA réduit le temps et la compétence nécessaires : une faille ancienne sur un appareil exposé n'est plus protégée par sa complexité.

### Que chercher chez soi ?
| Indice | Où |
|---|---|
| Connexion au port 102, 502, 44818 ou 2222 venant de l'extérieur | Pare-feu, **sur six mois** |
| Connexion d'un poste qui n'est pas une station d'ingénierie | Sonde, écoute passive |
| Adresses parcourues l'une après l'autre sur le port 102 | Sonde |
| Écriture hors d'un créneau de maintenance | Sonde, journal |
| Bibliothèque `snap7` hors des postes autorisés | Postes |
| Serveur SSH inattendu sur un modem | Modem |
| Écart entre programme et référence | Comparaison |
| Alarme qui ne sonne plus depuis une date précise | Historique des alarmes |

### Si un écart est trouvé
1. **Mettre le procédé en sécurité** avec l'exploitant : ce n'est pas une décision informatique.
2. Couper l'accès extérieur, sans éteindre : garder les traces.
3. Copier le programme en place, les journaux, la configuration du modem.
4. Vérifier la **sauvegarde** avant de la recharger : elle peut être déjà modifiée.
5. Contrôler IHM, stations et modems ; les réinstaller au moindre doute.
6. Essayer arrêts d'urgence et alarmes, **physiquement**, avant de redémarrer.
7. Prévenir : ANSSI ou CSIRT régional, constructeur, autorité de tutelle si obligation.

## Risques et attaques
| Leçon | Ce qui l'a montré | Mesure |
|---|---|---|
| L'exposition suffit | 2023, 2026 | Aucun automate sur Internet |
| Le logiciel légitime est l'arme | 2026 | Limiter **qui** peut joindre l'automate, pas seulement quel logiciel |
| L'écran ment | Stuxnet, 2026 | Mesure indépendante, relevé sur place |
| La sûreté est une cible | Triton, 2026 | Réseau séparé, clé retirée |
| La sauvegarde peut être piégée | 2026 | Référence hors ligne, avec empreinte |
| Le modem compte autant que l'automate | 2026 | Inventaire, mise à jour, réseau privé de l'opérateur |
| Une vieille faille redevient dangereuse | 2026 | Isoler le matériel sans correctif |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S9] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S9] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S9] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S1] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S1] |
| Accès distant par passerelle avec second facteur | Essentiel | Recommandation | [S1] |
| Mots de passe d'usine changés | Essentiel | Recommandation | [S1] |
| Modems authentifiés, à jour, journalisés | Essentiel | Recommandation | [S1] |
| Surveillance du port 102, alerte sur les écritures | Renforcé | Recommandation | [S2] |
| Accès des prestataires par télémaintenance maîtrisée (R129) | Essentiel | Recommandation | [S9] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Exercice **sur table**, sans matériel, à faire à deux : un exploitant, un informaticien. Quarante-cinq minutes.

**Situation** : samedi, 2 h 20. Le château d'eau déborde. L'écran indique un niveau de 62 %, aucune alarme. L'automate est un modèle de la liste ci-dessus, relié par un modem 4G posé par l'installateur.

| Temps | À décider | Élément révélé ensuite |
|---|---|---|
| 0 min | Qui se déplace ? Comment arrêter la pompe sans l'automate ? | La commande locale fonctionne |
| 10 min | Croire l'écran ou la règle graduée ? | Le niveau réel est de 100 % |
| 20 min | Couper le modem ? Qui en a le droit, qui a le contrat ? | Le modem répond en SSH |
| 30 min | Recharger la sauvegarde ? Laquelle ? | La dernière date de trois semaines, l'intrusion de cinq |
| 40 min | Remettre en service : quelles preuves faut-il ? | |

**Résultat attendu**
- Un numéro d'appel et une procédure de marche manuelle **affichés près de l'armoire**.
- Une copie de référence antérieure, hors ligne, avec son empreinte.
- La liste des alarmes à essayer avant de rendre l'installation à l'automatique.

Pour s'entraîner à la comparaison de programmes, voir l'exercice de [[Durcir_un_automate]].

## Fiches liées
- [[Durcir_un_automate]]
- [[Panorama_des_actifs_industriels]]
- [[Automates_de_securite_SIS]]
- [[S7comm_securite]]
- [[EtherNet_IP_et_CIP]]
- [[Gestion_d_un_incident]]
- [[Attaque_Maroochy_2000]]
- [[Attaque_Stuxnet]]
- [[Attaque_Havex_Dragonfly]]
- [[Attaque_Acierie_allemande_2014]]
- [[Attaque_Ukraine_2015_BlackEnergy]]
- [[Attaque_Industroyer]]
- [[Attaque_WannaCry_et_industrie]]
- [[Attaque_NotPetya]]
- [[Attaque_TRITON]]
- [[Attaque_LockerGoga_Norsk_Hydro]]
- [[Attaque_EKANS_Snake]]
- [[Attaque_Oldsmar_2021]]
- [[Attaque_Colonial_Pipeline]]
- [[Attaque_AcidRain_KA_SAT]]
- [[Attaque_Industroyer2]]
- [[Attaque_INCONTROLLER_PIPEDREAM]]
- [[Attaque_Ukraine_2022_MicroSCADA]]
- [[Attaque_Danemark_2023]]
- [[Attaque_Unitronics_CyberAv3ngers]]
- [[Attaque_Volt_Typhoon]]
- [[Attaque_FrostyGoop]]
- [[Attaque_Fuxnet]]
- [[Attaque_Pologne_2025]]
- [[Attaque_Automates_AA26_097A]]
- [[Attaque_Siemens_S7_AA26_231A]]

## Sources
- [S1] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S2] *Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S3] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S4] *Industroyer (S0604)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0604/
- [S5] *Triton (S1009)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/software/S1009/
- [S6] *APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
- [S7] *Exploitation of Unitronics PLCs (AA23-335A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a
- [S8] *FrostyGoop Incident (C0041)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0041/
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
