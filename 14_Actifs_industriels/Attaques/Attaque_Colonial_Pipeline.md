---
id: SAV-14-065
titre: Colonial Pipeline, 2021 - un seul mot de passe, un oléoduc arrêté
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "DarkSide Ransomware - Best Practices for Preventing Business Disruption from Ransomware Attacks (AA21-131A)"
    organisme: CISA et FBI
    version: "mise à jour du 2021-07-08"
    date: 2021-07-08
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-131a
  - titre: "Colonial CEO at Senate Hearing Details Ransomware Attack"
    organisme: GovInfoSecurity (presse)
    version: "page consultée"
    date: 2021-06-08
    url: https://www.govinfosecurity.com/colonial-ceo-at-senate-hearing-details-ransomware-attack-a-16836
  - titre: "Hackers Only Needed a Single Password to Disrupt Colonial Pipeline, CEO Testifies"
    organisme: Insurance Journal (presse)
    version: "page consultée"
    date: 2021-06-09
    url: https://www.insurancejournal.com/news/national/2021/06/09/617870.htm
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
  - titre: "DOJ seizes $2.3 million in cryptocurrency payments from Colonial Pipeline ransomware attack"
    organisme: CyberScoop (presse)
    version: "page consultée"
    date: 2021-06-07
    url: https://cyberscoop.com/doj-darkside-colonial-cryptocurrency-seizure/
  - titre: "Colonial Pipeline did pay ransom to hackers, sources now say"
    organisme: CNN (presse)
    version: "page consultée"
    date: 2021-05-13
    url: https://www.cnn.com/2021/05/12/politics/colonial-pipeline-ransomware-payment/index.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Colonial Pipeline, 2021 : un seul mot de passe, un oléoduc arrêté

## L'essentiel en 3 lignes
- Le **7 mai 2021**, un rançongiciel DarkSide touche l'informatique **de gestion** d'un grand oléoduc américain [S1] [S2].
- L'entreprise arrête elle-même l'oléoduc : **aucun signe** que le réseau industriel ait été atteint [S1].
- L'entrée : un ancien accès **VPN oublié**, sans second facteur [S3] [S2].

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | 7 mai 2021 |
| Victime | Colonial Pipeline, 5 500 miles de conduites (environ 8 850 km) [S3] |
| Logiciel | DarkSide, vendu comme un service à des « affiliés » [S1] |
| Zone touchée | Réseau de gestion [S1] |
| Réseau industriel | Déconnecté **par précaution** [S1] |
| Rançon | 4,3 millions de dollars [S2] ou « près de 5 millions » [S3], dont 2,3 millions récupérés par la justice américaine |

Les articles de presse ne donnent pas le même montant : 4,3 millions [S2], 4,4 millions [S6] ou « près de 5 millions » [S3]. La rançon a été payée en cryptomonnaie. Retenir « entre 4 et 5 millions de dollars ».

### Déroulé
```text
Ancien VPN, encore actif, inconnu de l'équipe informatique
        |  un mot de passe, pas de second facteur
        v
Réseau de gestion --> vol de données --> chiffrement --> demande de rançon
        |
        v
Décision humaine : couper le réseau industriel et arrêter l'oléoduc
```
| Étape | Détail |
|---|---|
| Entrée | VPN d'ancienne génération, qui ne devait plus servir ; mot de passe complexe, selon le dirigeant [S3] |
| Double extorsion | Données volées **puis** chiffrées ; menace de publication [S1] |
| Chiffrement | Salsa20 et RSA [S1] |
| Arrêt | Pour éviter que l'attaque ne passe du bureau à la conduite |
| Paiement | Le lendemain, pour disposer de toutes les options [S2] |
| Après un mois | Sept systèmes financiers encore indisponibles [S2] |

### Pourquoi arrêter une installation saine ?
| Raison | Explication |
|---|---|
| Doute | Sans carte des liens, personne ne peut **garantir** que la conduite est saine |
| Dépendance | Mesurer, facturer, planifier : ces fonctions sont côté gestion |
| Sécurité | Un oléoduc que l'on ne maîtrise plus est dangereux |

L'avis officiel mentionne la première logique : déconnecter pour assurer la **sûreté** des systèmes [S1]. La presse donne une autre raison : selon trois personnes informées, citées par CNN, le système de **facturation** était touché et l'entreprise craignait de ne plus pouvoir facturer le carburant livré [S7]. Les deux explications ne s'excluent pas ; la seconde repose sur des sources anonymes.

### Payer a-t-il servi ?
Le dirigeant a défendu sa décision devant le Sénat [S2]. Un mois après, des systèmes manquaient encore. Un outil de déchiffrement ne remplace jamais des sauvegardes. En France, l'ANSSI déconseille le paiement ; voir [[Premiers_reflexes_rancongiciel]].

### Ce que l'on pouvait voir
| Indice | Où |
|---|---|
| Passerelle VPN absente de l'inventaire | Balayage de ses **propres** adresses publiques |
| Compte dormant qui se reconnecte | Journal VPN |
| Grand volume sortant avant le chiffrement | Pare-feu |
| Sortie vers le réseau Tor | Pare-feu, DNS |

### Idées reçues
| On lit souvent | Réalité |
|---|---|
| « Des pirates ont fermé l'oléoduc » | L'entreprise l'a fermé |
| « Le mot de passe était faible » | Il était complexe, dit le dirigeant. Un mot de passe complexe **volé** ne vaut rien |
| « C'était une attaque industrielle » | Gestion seulement, mais avec une **conséquence** industrielle |

## Risques et attaques
### Techniques, d'après l'avis officiel [S1]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *External Remote Services* | T1133 | Accès distants exploités par le groupe |
| *Valid Accounts*, avis de l'auteur | T1078 | Compte VPN oublié |
| *Data Encrypted for Impact* | T1486 | Réseau de gestion |
| *Proxy: Multi-hop Proxy* | T1090.003 | Tor |
| *Loss of Productivity and Revenue*, avis de l'auteur [S4] | T0828 | Arrêt décidé |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| On arrête ce que l'on ne connaît pas | Tenir à jour la **carte** des flux entre gestion et industrie |
| Un accès oublié est un accès ouvert | Toute passerelle a un propriétaire et une date de fin |
| Le second facteur change l'issue | L'imposer partout, sans exception « ancienne » |
| L'îlotage se prépare | Savoir couper **et** continuer : essai annuel |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Cartographie du système industriel établie et tenue à jour (R5, R6) | Essentiel | Recommandation | [S5] |
| Zones cohérentes et filtrage entre elles (R101, R102) | Essentiel | Recommandation | [S5] |
| Authentification multifacteur (R99) | Essentiel | Recommandation | [S5] |
| Télédiagnostic et télémaintenance sécurisés (R129, R130) | Essentiel | Recommandation | [S5] |
| Tous les authentifiants par défaut modifiés (R87) | Essentiel | Recommandation | [S5] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S5] |
| Journaux envoyés sur un serveur distant (R209) | Renforcé | Recommandation | [S5] |
| Restauration des sauvegardes essayée régulièrement (R10) | Essentiel | Recommandation | [S5] |
| Essais réguliers des commandes manuelles | Essentiel | Recommandation | [S1] |
| Relever les dépendances entre gestion et production | Essentiel | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : trouver les accès oubliés en croisant trois listes.

**`vpn.csv`**
```text
passerelle;compte;second_facteur;derniere_connexion
vpn-a;m.durand;oui;2021-04-30
vpn-a;s.leroy;oui;2021-04-29
vpn-old;p.ancien;non;2020-08-11
vpn-old;m.durand;non;2020-06-02
```

**`presents.txt`**
```text
m.durand
s.leroy
```

**`inventaire.txt`**
```text
vpn-a
```

**`oublies.py`**
```python
# oublies.py vpn.csv presents.txt inventaire.txt date : accès distants oubliés
import csv, sys
from datetime import date
lignes = list(csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"))
presents, inv = (set(open(f, encoding="utf-8").read().split()) for f in sys.argv[2:4])
jour = date.fromisoformat(sys.argv[4])
for p in sorted({l["passerelle"] for l in lignes} - inv): print(f"PASSERELLE HORS INVENTAIRE : {p}")
for l in lignes:
    m, age = [], (jour - date.fromisoformat(l["derniere_connexion"])).days
    if l["second_facteur"] != "oui": m.append("sans second facteur")
    if l["compte"] not in presents: m.append("personne absente de l'effectif")
    if age > 90: m.append(f"inutilisé depuis {age} jours")
    if m: print(f"{l['passerelle']} / {l['compte']} : {', '.join(m)}")
```

```bash
python3 oublies.py vpn.csv presents.txt inventaire.txt 2021-05-01
```

Résultat obtenu :
```text
PASSERELLE HORS INVENTAIRE : vpn-old
vpn-old / p.ancien : sans second facteur, personne absente de l'effectif, inutilisé depuis 263 jours
vpn-old / m.durand : sans second facteur, inutilisé depuis 333 jours
```

Données **fictives**.

**Questions**
1. Le compte de M. Durand est légitime. Pourquoi est-il signalé ? *Il reste ouvert sur l'ancienne passerelle.*
2. D'où tirer la liste des passerelles si l'inventaire est faux ? *Des certificats émis, du DNS et d'un balayage de ses propres adresses.*

## Fiches liées
- [[Attaque_LockerGoga_Norsk_Hydro]]
- [[Attaque_Pologne_2025]]
- [[VPN_TLS]]
- [[Authentification_multifacteur]]
- [[Segmentation_et_zones]]
- [[Premiers_reflexes_rancongiciel]]

## Sources
- [S1] *DarkSide Ransomware: Best Practices for Preventing Business Disruption from Ransomware Attacks (AA21-131A)*, CISA et FBI, version mise à jour du 2021-07-08, 2021-07-08 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa21-131a
- [S2] *Colonial CEO at Senate Hearing Details Ransomware Attack*, GovInfoSecurity (presse), version page consultée, 2021-06-08 — https://www.govinfosecurity.com/colonial-ceo-at-senate-hearing-details-ransomware-attack-a-16836
- [S3] *Hackers Only Needed a Single Password to Disrupt Colonial Pipeline, CEO Testifies*, Insurance Journal (presse), version page consultée, 2021-06-09 — https://www.insurancejournal.com/news/national/2021/06/09/617870.htm
- [S4] *ICS Techniques*, MITRE ATT&CK for ICS, version v20, 2026-12-26 — https://attack.mitre.org/techniques/ics/
- [S5] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S6] *DOJ seizes $2.3 million in cryptocurrency payments from Colonial Pipeline ransomware attack*, CyberScoop (presse), version page consultée, 2021-06-07 — https://cyberscoop.com/doj-darkside-colonial-cryptocurrency-seizure/
- [S7] *Colonial Pipeline did pay ransom to hackers, sources now say*, CNN (presse), version page consultée, 2021-05-13 — https://www.cnn.com/2021/05/12/politics/colonial-pipeline-ransomware-payment/index.html
