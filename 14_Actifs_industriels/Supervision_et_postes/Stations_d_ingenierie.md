---
id: SAV-14-015
titre: Stations d'ingénierie
domaine: 14_Actifs_industriels
sous_domaine: Supervision_et_postes
niveau: Renforcé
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
  - titre: "Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)"
    organisme: NSA, CISA, FBI, DOE, EPA
    version: "page consultée"
    date: 2026-08-19
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
  - titre: "CVE-2020-12525 - Outils FDT : projet piégé"
    organisme: CERT@VDE
    version: "CVE"
    date: 2021-01-22
    url: https://cveawg.mitre.org/api/cve/CVE-2020-12525
  - titre: "CVE-2021-21864 - CODESYS : projet piégé"
    organisme: Talos
    version: "CVE"
    date: 2021-08-02
    url: https://cveawg.mitre.org/api/cve/CVE-2021-21864
  - titre: "Triton (S1009)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1009/
  - titre: "Stuxnet (S0603)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S0603/
  - titre: "Windows Secure Boot certificate expiration and CA updates"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-05-18
    url: https://support.microsoft.com/en-us/servicing/os/secure-boot/2025/06/windows-secure-boot-certificate-expiration-and-ca-updates
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Stations d'ingénierie

## L'essentiel en 3 lignes
- La station d'ingénierie peut **tout** changer : programmes, IHM, réseau. C'est le poste le plus sensible de l'usine.
- En 2026, les attaquants n'ont pas eu besoin de la pirater : ils ont **installé les mêmes logiciels chez eux** [S1].
- Donc deux protections : durcir la station, **et** n'autoriser que son adresse à joindre les automates.

## Fonctionnement
### Ce qu'elle contient
| Contenu | Valeur pour un attaquant |
|---|---|
| Logiciels constructeurs, licences | Moyen d'action |
| **Projets** : programmes, plans d'adresses, mots de passe | Carte complète de l'usine |
| Accès réseau à tous les automates | Passage |
| Certificats, clés | Imitation |
| Outils de réglage : variateurs, capteurs, robots | Équipements moins surveillés |

### Trois modèles
| Modèle | Pour | Contre |
|---|---|---|
| PC portable du technicien, qui va partout | Souple | **Le plus risqué** : chantier, hôtel, usine |
| Station fixe dédiée, zone d'ingénierie | Maîtrisée | Il faut s'y déplacer |
| **Machines virtuelles**, une par projet ou par client | Isolées, restaurables, versions figées | Câbles et licences à prévoir |

Le portable reste souvent nécessaire : disque chiffré, aucune messagerie, une machine virtuelle par site, contrôle au retour.

### Durcir
| | Mesure | Détail |
|---|---|---|
| 1 | Pas d'Internet, pas de courriel | Mises à jour par un relais |
| 2 | Compte d'usage sans droit d'administration | |
| 3 | **Liste blanche** d'applications | Scripts Python et PowerShell compris |
| 4 | USB fermé, sauf support analysé | |
| 5 | Logiciels d'automatisme à jour | Beaucoup de failles sont **ici**, pas dans l'automate |
| 6 | Accès distant : passerelle, second facteur, enregistrement | [[RDP_securite]] |
| 7 | Règle de pare-feu **ouverte à la demande** vers les automates | Fermée par défaut |
| 8 | Journalisation | Lancement des outils, connexions aux automates |
| 9 | Allumée seulement pour travailler | |

### Le fichier de projet est un programme
Ouvrir un projet reçu peut exécuter du code :

| CVE | Logiciel |
|---|---|
| CVE-2020-12525 [S3] | Composant FDT, employé par des outils de réglage de plusieurs marques |
| CVE-2021-21864 [S4] | Environnement CODESYS |

Un projet venu d'un tiers s'ouvre d'abord dans une **machine virtuelle sans réseau**.

### Gérer les versions
| Règle | Raison |
|---|---|
| Un dépôt central, une seule version « en service » | Finir avec `projet_final_v3_bon` |
| Date, auteur, motif de chaque modification | Comprendre plus tard |
| Empreinte SHA-256 de chaque version | Détecter une falsification |
| Copie hors ligne | Rançongiciel |
| **Version des logiciels** conservée avec le projet | Pouvoir l'ouvrir dans dix ans |
| Mots de passe d'automates au coffre | [[Guide_KeePassXC]] |

```bash
# Empreintes d'un dossier de projets, puis contrôle
find projets -type f -exec sha256sum {} + | sort -k2 > projets.sha256
sha256sum -c --quiet projets.sha256 && echo "aucun changement"
```
Ranger `projets.sha256` **ailleurs** que sur la station.

### PC industriels et longue durée
| Sujet | À suivre |
|---|---|
| Fin de support de Windows | Édition longue durée, date par machine : [[Fin_de_support_et_obsolescence]] |
| Certificats Secure Boot de 2011, expirés en 2026 [S7] | [[DCOM_certificats_et_migration]] |
| Vieux Windows obligatoire pour un vieil automate | Machine virtuelle, **sans réseau** |
| Clé matérielle de licence | Une de rechange |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Projet volé dans l'automate, ouvert **ailleurs** [S1] | Automate joignable | Filtrer par adresse |
| Script d'automatisation déguisé en outil de supervision [S2] | Python libre | Liste blanche, recherche de `snap7` |
| Station de sûreté compromise [S5] | Reliée au réseau | Hors réseau, allumée au besoin |
| Bibliothèque du logiciel remplacée | Droits d'écriture : méthode de Stuxnet [S6] | Pas d'administrateur, contrôle d'intégrité |
| Portable infecté chez un autre client | Matériel du prestataire | Prêter **votre** station |
| Projet piégé [S4] | Fichier reçu | Machine isolée |

Un antivirus ne voit pas l'emploi malveillant d'un logiciel **légitime** : la détection doit porter sur l'heure, l'adresse et l'action.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S8] |
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S8] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S8] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S8] |
| Accès des prestataires par télémaintenance maîtrisée (R129) | Essentiel | Recommandation | [S8] |
| Liste blanche d'applications | Renforcé | Recommandation | [S2] |
| Adresses des stations seules autorisées vers les automates | Essentiel | Recommandation | [S2] |
| Second facteur pour tout accès distant | Essentiel | Recommandation | [S2] |
| Projets reçus ouverts dans une machine isolée | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y coreutils
mkdir -p ~/lab && cd ~/lab
```

```bash
mkdir -p projets/pompage && cd projets/pompage
echo "niveau_max = 90" > programme.txt; echo "adresse = 10.61.0.5" > reseau.txt; cd ../..
find projets -type f -exec sha256sum {} + | sort -k2 > projets.sha256
sha256sum -c --quiet projets.sha256 && echo "1. aucun changement"
sed -i 's/90/140/' projets/pompage/programme.txt                 # modification discrète
touch -d '2026-01-05 10:00' projets/pompage/programme.txt         # date remise à l'ancienne
echo "2. après modification"; sha256sum -c --quiet projets.sha256 2>&1
echo "3. fichier ajouté"; echo x > projets/pompage/outil.dll
find projets -type f | sort | diff - <(cut -c67- projets.sha256 | sort)
```

Résultat obtenu :
```text
1. aucun changement
2. après modification
projets/pompage/programme.txt: FAILED
sha256sum: WARNING: 1 computed checksum did NOT match
3. fichier ajouté
1d0
< projets/pompage/outil.dll
```

**Questions**
1. La date du fichier est celle d'origine. Qu'est-ce qui a trahi la modification ?
2. Pourquoi la troisième vérification est-elle nécessaire ?
3. L'attaquant peut-il recalculer `projets.sha256` ?

*Réponses :* 1. L'empreinte, qui dépend du contenu. 2. `sha256sum -c` ne contrôle que les fichiers qu'il connaît ; un ajout lui échappe. 3. Oui, s'il est rangé sur la station : le garder ailleurs, ou le signer.

## Fiches liées
- [[Durcir_un_automate]]
- [[Attaques_sur_les_automates_et_lecons]]
- [[IHM_SCADA_et_historisation]]
- [[Durcissement_d_un_poste_Windows]]
- [[Securite_de_PowerShell]]
- [[Gestion_des_fournisseurs]]

## Sources
- [S1] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S2] *Avis conjoint sur la menace active visant les automates Siemens S7 (AA26-231A)*, NSA, CISA, FBI, DOE, EPA, version page consultée, 2026-08-19 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-231a
- [S3] *CVE-2020-12525 - Outils FDT : projet piégé*, CERT@VDE, version CVE, 2021-01-22 — https://cveawg.mitre.org/api/cve/CVE-2020-12525
- [S4] *CVE-2021-21864 - CODESYS : projet piégé*, Talos, version CVE, 2021-08-02 — https://cveawg.mitre.org/api/cve/CVE-2021-21864
- [S5] *Triton (S1009)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/software/S1009/
- [S6] *Stuxnet (S0603)*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/software/S0603/
- [S7] *Windows Secure Boot certificate expiration and CA updates*, Microsoft, version page consultée, 2026-05-18 — https://support.microsoft.com/en-us/servicing/os/secure-boot/2025/06/windows-secure-boot-certificate-expiration-and-ca-updates
- [S8] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
