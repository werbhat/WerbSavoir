---
id: SAV-14-012
titre: Automates de sûreté (SIS)
domaine: 14_Actifs_industriels
sous_domaine: Surete_et_robots
niveau: Élevé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Triton (S1009)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/software/S1009/
  - titre: "Change Operating Mode (T0858)"
    organisme: MITRE ATT&CK for ICS
    version: "v20"
    date: 2026-10-13
    url: https://attack.mitre.org/techniques/T0858/
  - titre: "Loss of Safety (T0880)"
    organisme: MITRE ATT&CK for ICS
    version: "page consultée"
    date: 2026-12-26
    url: https://attack.mitre.org/techniques/T0880/
  - titre: "CVE-2022-30313 - Honeywell Safety Manager - absence d'authentification"
    organisme: MITRE
    version: "CVE"
    date: 2022-07-28
    url: https://cveawg.mitre.org/api/cve/CVE-2022-30313
  - titre: "CVE-2018-8872 - Triconex Tricon 3008 - lecture mémoire"
    organisme: ICS-CERT
    version: "CVE"
    date: 2018-05-04
    url: https://cveawg.mitre.org/api/cve/CVE-2018-8872
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Automates de sûreté (SIS)

## L'essentiel en 3 lignes
- Un système instrumenté de sûreté **arrête l'installation avant l'accident** : pression, température, présence d'une personne.
- En 2017, **Triton** l'a attaqué directement [S1] : la dernière barrière est une cible.
- Règle d'or : réseau séparé, **clé sur RUN et retirée**, programmation seulement en présence.

## Fonctionnement
### Commande et sûreté : deux métiers
| | Automate de commande | Automate de sûreté |
|---|---|---|
| But | Produire | Protéger |
| Sollicité | En continu | Rarement : une panne peut rester **cachée** |
| Panne | Production arrêtée | Doit mener à l'**état sûr** |
| Modification | Courante | Procédure, double contrôle, essais |
| Preuve | — | Niveau d'intégrité (SIL), essais périodiques |

### La boucle de sûreté
```text
capteurs (souvent 3) ──► logique (vote 2 sur 3) ──► actionneurs (souvent 2 vannes)
        ▲                        ▲                           ▲
   mesure faussée          programme modifié,           forcés, bloqués
                           sortie forcée
```
| Vote | Se déclenche si | Qualité |
|---|---|---|
| 1 sur 1 | Le capteur le demande | Simple |
| 1 sur 2 | L'un des deux | Très sûr, arrêts intempestifs |
| **2 sur 3** | Deux des trois | Compromis courant |

Le vote protège d'une panne **indépendante**. Une attaque agit sur les trois à la fois, ou sur le programme : la redondance n'est pas une protection informatique.

### Triton, en bref [S1]
| Étape | Détail |
|---|---|
| Accès | Station d'ingénierie de sûreté atteinte par le réseau |
| Outil | Protocole de programmation TriStation reconstitué, UDP 1502 |
| Capacités | Lire l'état et la position de la clé, charger, démarrer, arrêter |
| Effet recherché | Perte de sûreté, technique T0880 [S3] |

Le contrôleur devait être en mode **PROGRAM** pour recevoir la charge [S2] : une clé sur RUN, retirée, aurait fait obstacle.

### Sûreté intégrée ou séparée ?
| Architecture | Avantage | Risque |
|---|---|---|
| **Séparée** : autre marque, autre réseau, autre station | Une attaque ne suffit pas | Coût, deux compétences |
| Interfacée : échange limité, lecture seule | Bon compromis | La passerelle |
| Intégrée : même automate (GuardLogix, S7-1500F, M580 sûreté) | Simple | Même réseau, même station, même faille |

Une solution intégrée peut avoir le niveau SIL requis et rester **plus exposée** aux attaques. Le SIL mesure les pannes, pas la malveillance.

### Règles d'exploitation
| Règle | Contrôle |
|---|---|
| Clé sur RUN, au coffre | Position **lue par la supervision**, alarme si elle change |
| Station de sûreté éteinte, sans réseau | Scellé, registre |
| Forçages interdits, sinon limités dans le temps | Liste affichée à chaque relève |
| Signature du programme comparée | Avant et après intervention |
| Deux personnes pour toute modification | Registre |
| Essai de déclenchement périodique | Jusqu'à la **vanne**, pas seulement l'écran |
| Aucun accès distant | Pas même « temporaire » |

### Relier sûreté et cybersécurité
L'analyse des dangers demande : « que se passe-t-il si ce capteur tombe en panne ? ». Ajouter : « **et si quelqu'un le fait mentir, au pire moment ?** ». Une fonction qui n'a pour barrière que des équipements programmables mérite une protection mécanique : soupape, limiteur, butée. Aucun réseau ne peut la modifier.

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Programme remplacé [S1] | Clé sur PROG, réseau relié | RUN, isolement |
| **Forçage** discret | Pas de suivi | Compteur, alarme |
| Commande sans authentification | Exemple : protocoles d'un gestionnaire Honeywell [S4] | Cloisonnement |
| Programme utilisateur sortant de sa zone | Triconex Tricon 3008, versions 10.0 à 10.4 [S5] | Mise à jour |
| Sûreté et commande attaquées ensemble | Architecture intégrée | Séparation, barrière mécanique |

En 2026, les agences américaines décrivent des logiques d'arrêt et d'alarme **désactivées** dans des automates ordinaires [S6] : l'enjeu ne concerne plus seulement les SIS.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Automate de sécurité séparé des automates standards (R112) | Essentiel | Recommandation | [S7] |
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S7] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S7] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S7] |
| Commutateur sur RUN, changement de position en alarme | Essentiel | Recommandation | [S6] |
| Forçages tracés et limités dans le temps | Essentiel | Avis | — |
| Station de sûreté dédiée, hors réseau | Renforcé | Avis | — |
| Barrière mécanique pour les scénarios les plus graves | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), sans donnée réelle. L'exercice crée des réseaux et des services factices : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**`vote.py`**
```python
# vote.py : trois capteurs, un vote 2 sur 3, et l'effet d'un forçage
SEUIL = 100.0
def vote(m, forces=()):
    demandes = [i not in forces and v > SEUIL for i, v in enumerate(m)]
    ecart = max(m) - min(m)
    return sum(demandes) >= 2, ecart > 10
CAS = [("normal", (80, 81, 79), ()), ("surpression", (120, 121, 119), ()), ("un capteur bloqué", (120, 80, 121), ()),
       ("capteur en défaut haut", (80, 150, 81), ()), ("un forçage", (120, 121, 119), (0,)), ("deux forçages", (120, 121, 119), (0, 1))]
for nom, m, f in CAS:
    arret, ecart = vote(m, f); danger = sorted(m)[1] > SEUIL
    print(f"{nom:24} arrêt={'OUI' if arret else 'non'} alerte écart={'OUI' if ecart else 'non'}{'   <-- DANGER NON TRAITÉ' if danger and not arret else ''}")
```

```bash
python3 vote.py
```

Résultat obtenu :
```text
normal                   arrêt=non alerte écart=non
surpression              arrêt=OUI alerte écart=non
un capteur bloqué        arrêt=OUI alerte écart=OUI
capteur en défaut haut   arrêt=non alerte écart=OUI
un forçage               arrêt=OUI alerte écart=non
deux forçages            arrêt=non alerte écart=non   <-- DANGER NON TRAITÉ
```

**Questions**
1. Un forçage ne change rien au résultat. Pourquoi est-il quand même dangereux ?
2. La dernière ligne ne produit **aucune** alerte. Qu'ajouter au programme ?
3. Que se passe-t-il si l'attaquant fausse les trois mesures de la même façon ?

*Réponses :* 1. La marge a disparu : une panne de plus et la protection n'agit plus. 2. Compter les forçages, alarmer dès le premier, arrêter au deuxième. 3. Ni vote ni écart ne le voient : il faut une mesure d'une autre nature, ou une barrière mécanique.

## Fiches liées
- [[Attaques_sur_les_automates_et_lecons]]
- [[Panorama_des_actifs_industriels]]
- [[IEC_62443_industriel]]
- [[Stations_d_ingenierie]]
- [[Rockwell_ControlLogix_5580]]

## Sources
- [S1] *Triton (S1009)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/software/S1009/
- [S2] *Change Operating Mode (T0858)*, MITRE ATT&CK for ICS, version v20, 2026-10-13 — https://attack.mitre.org/techniques/T0858/
- [S3] *Loss of Safety (T0880)*, MITRE ATT&CK for ICS, version page consultée, 2026-12-26 — https://attack.mitre.org/techniques/T0880/
- [S4] *CVE-2022-30313 - Honeywell Safety Manager : absence d'authentification*, MITRE, version CVE, 2022-07-28 — https://cveawg.mitre.org/api/cve/CVE-2022-30313
- [S5] *CVE-2018-8872 - Triconex Tricon 3008 : lecture mémoire*, ICS-CERT, version CVE, 2018-05-04 — https://cveawg.mitre.org/api/cve/CVE-2018-8872
- [S6] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S7] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
