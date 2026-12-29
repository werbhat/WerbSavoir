---
id: SAV-13-021
titre: "OpenVAS et Greenbone - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vulnerabilites_et_audit
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "Greenbone Community Documentation - Background"
    organisme: Greenbone
    version: "page consultée"
    date: 2026-12-26
    url: https://greenbone.github.io/docs/latest/background.html
  - titre: "Greenbone Community Containers"
    organisme: Greenbone
    version: "22.4"
    date: 2026-12-26
    url: https://greenbone.github.io/docs/latest/22.4/container/index.html
  - titre: "Greenbone OS - Scanning a System"
    organisme: Greenbone
    version: "GOS 24.10"
    date: 2026-12-26
    url: https://docs.greenbone.net/GSM-Manual/gos-24.10/en/scanning.html
  - titre: "Greenbone OS - Reports and Vulnerability Management"
    organisme: Greenbone
    version: "GOS 24.10"
    date: 2026-12-26
    url: https://docs.greenbone.net/GSM-Manual/gos-24.10/en/reports.html
  - titre: "Greenbone Community Containers - Troubleshooting"
    organisme: Greenbone
    version: "22.4"
    date: 2026-12-26
    url: https://greenbone.github.io/docs/latest/22.4/container/troubleshooting.html
  - titre: "Known Exploited Vulnerabilities Catalog"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/known-exploited-vulnerabilities-catalog
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OpenVAS et Greenbone : guide et aide-mémoire

## L'essentiel en 3 lignes
- OpenVAS est le **moteur** de recherche de failles ; *Greenbone Community Edition* est l'ensemble complet, avec base et interface web [S1].
- C'est la solution **libre** comparable à Nessus, avec un flux de tests public et gratuit.
- Deux réglages changent tout : les **identifiants** de balayage et le seuil de **fiabilité** (QoD), à 70 % par défaut [S4].

## Fonctionnement
### Qui fait quoi
| Composant [S1] | Rôle |
|---|---|
| `openvas-scanner` | Exécute les tests (VT) contre les cibles |
| `ospd-openvas` | Fait le lien entre le moteur et `gvmd` |
| `notus-scanner` | Compare les paquets installés à une liste de versions vulnérables, d'un seul coup |
| `gvmd` | Service central : tâches, comptes, résultats, planification |
| PostgreSQL | Stocke la configuration et les résultats |
| `gsad` / GSA | Interface web |
| `gvm-tools` | Pilotage en ligne de commande |

```text
Navigateur → gsad → gvmd → ospd-openvas → openvas-scanner → cibles
                      ↓                     notus-scanner
                  PostgreSQL
```

**Le nom prête à confusion.** « OpenVAS » a désigné le moteur, puis l'ensemble. Après OpenVAS 9, les versions se sont appelées *GVM* ; depuis 2022, *Greenbone Community Edition* couvre l'ensemble libre [S1].

### Édition libre ou commerciale
| | Community Edition | Offre commerciale |
|---|---|---|
| Flux de tests | *Community Feed*, gratuit [S1] | *Enterprise Feed*, étendu |
| Assistance | Communauté | Éditeur |
| Forme | Conteneurs, paquets, sources | Boîtier ou machine virtuelle |

### Matériel
| Ressource [S2] | Minimum | Conseillé |
|---|---|---|
| Processeurs | 2 | 4 |
| Mémoire | 4 Go | 8 Go |
| Disque | 20 Go | 60 Go |

### Installer avec Docker
Greenbone précise que cette méthode sert à **découvrir et tester**, pas à la production [S2].

```bash
export DOWNLOAD_DIR=$HOME/greenbone-community-edition && mkdir -p $DOWNLOAD_DIR
# copier dans ce dossier le compose.yaml de la page officielle, version du jour
docker compose -f $DOWNLOAD_DIR/compose.yaml pull
docker compose -f $DOWNLOAD_DIR/compose.yaml up -d
# IMMÉDIATEMENT : remplacer le mot de passe admin/admin
docker compose -f $DOWNLOAD_DIR/compose.yaml \
    exec -u gvmd gvmd gvmd --user=admin --new-password='<mot de passe long>'
```

| Point | Détail |
|---|---|
| Compte créé | `admin`, mot de passe `admin` : à changer avant tout [S2] |
| Adresse | `http://127.0.0.1:9392`, sur la machine locale seulement [S2] |
| Premier démarrage | Long : le flux doit être chargé. Attendre avant de lancer un balayage |

Le mot de passe donné sur la ligne de commande reste dans l'historique du terminal : l'effacer ensuite.

## Aide-mémoire
### Lancer un premier balayage
| Étape | Menu | À remplir |
|---|---|---|
| 1. Identifiants | *Configuration › Credentials* | Compte SSH ou SMB dédié |
| 2. Cible | *Configuration › Targets* | Adresses, exclusions, ports, identifiants, test de présence |
| 3. Tâche | *Scans › Tasks* | Cible, configuration *Full and fast* |
| 4. Départ | Bouton de lecture | – |
| 5. Résultat | *Scans › Reports* | Filtrer, exporter |

### Réglages qui comptent
| Réglage | Conseil |
|---|---|
| *Scan Config* | **Full and fast** : les contrôles distants y sont tous *safe* [S3] |
| *Alive Test* | ICMP par défaut [S3]. Une machine qui ne répond pas au ping est **ignorée** : choisir *Consider Hosts as Alive* si besoin |
| *Port List* | La liste par défaut ne contient **aucun port UDP** [S3] : SNMP n'est donc pas vu |
| *Min QoD* | 70 % par défaut [S4] |
| *Alterable Task* | Laisser désactivé : modifier la cible après coup rend les rapports incomparables [S3] |

« *Safe* » ne veut pas dire sans effet : un contrôle à distance peut envoyer une requête mal formée pour faire réagir un service [S3]. Les contrôles **locaux**, avec identifiants, sont la méthode la plus douce [S3].

### Comptes de balayage
| Système | Droit nécessaire |
|---|---|
| Linux | Un utilisateur **ordinaire** suffit en général ; `root` pour certains contrôles de conformité [S3] |
| Windows | Un compte sans privilège ne voit ni le registre ni les correctifs [S3] : administrateur **local**, donné par stratégie de groupe |
| Équipement réseau | SNMP ou SSH, avec une liste de ports adaptée [S3] |

Le guide déconseille d'associer des identifiants SSH à une **plage entière** : viser des machines connues, une par une [S3]. Sinon, une machine piégée placée dans la plage reçoit une tentative de connexion.

Côté serveur SSH, garder `MaxSessions 10` et `MaxAuthTries 6` [S3] : avec moins, des connexions échouent et le rapport est incomplet.

### Commandes utiles
| Besoin | Commande |
|---|---|
| Voir les journaux | `docker compose -f $DOWNLOAD_DIR/compose.yaml logs -f` [S5] |
| Journal d'un seul service | `… logs -f gvmd` [S5] |
| État des conteneurs | `docker compose -f $DOWNLOAD_DIR/compose.yaml ps` |
| Mettre à jour | `… pull` puis `… up -d` |
| Tout arrêter, en gardant les données | `… down` |
| Tout effacer, **résultats compris** | `… down -v` |

## Lire un rapport
### La fiabilité (QoD)
C'est la particularité de Greenbone : chaque résultat porte une note de **fiabilité de la détection**, de 0 à 100 % [S4].

| QoD [S4] | Méthode | Confiance |
|---|---|---|
| 100 % | Faille réellement exploitée | Certaine |
| 98–99 % | Contrôle actif, réponse sans ambiguïté | Très forte |
| 97 % | Liste des paquets ou registre, avec identifiants | Très forte |
| 95 % | Contrôle actif, présence probable | Forte |
| 80 % | Bannière ou programme indiquant le niveau de correctif | Bonne |
| 70 % | Analyse à distance, pas toujours sûre | À contrôler |
| < 70 % | Masqué par défaut | Faux positifs fréquents |

**Deux notes différentes** : la gravité dit « est-ce dangereux ? », la QoD dit « est-ce vrai ? ». Une gravité de 9,8 avec une QoD de 30 % demande une **vérification**, pas une nuit blanche.

### Filtres
| Filtre | Résultat |
|---|---|
| `severity>6.9` | Gravité forte |
| `min_qod=70` | Fiabilité minimale |
| `severity>6.9 and min_qod=95` | À corriger d'abord |
| `host=192.0.2.10` | Une machine |
| `sort-reverse=severity` | Tri décroissant |

### Ordre de traitement (avis)
1. Failles du catalogue KEV de la CISA [S6], sur une machine exposée.
2. Gravité forte et QoD ≥ 95 %.
3. Gravité forte et QoD entre 70 et 95 % : confirmer, puis corriger.
4. Logiciels hors support : voir [[Fin_de_support_et_obsolescence]].

Un faux positif confirmé se traite par un *Override*, **daté et commenté**, jamais en supprimant la ligne du rapport.

### Dépannage
| Symptôme | Cause probable | Action |
|---|---|---|
| Aucune configuration *Full and fast* | Flux non chargé | Attendre, lire le journal de `gvmd` |
| Rapport vide | Cible muette au ping | Changer *Alive Test* |
| Peu de résultats | Identifiants refusés | Chercher *Login Failed* dans le rapport |
| Balayage très long | Trop de ports ou de machines | Découper, réduire la liste |
| Interface inaccessible depuis un autre poste | Écoute locale seulement | Normal : passer par un tunnel SSH, voir [[Guide_OpenSSH]] |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Mot de passe `admin` conservé | Prise de contrôle, vol des identifiants enregistrés | Changement immédiat |
| Interface ouverte au réseau | Liste de vos failles exposée | Écoute locale, tunnel ou mandataire en HTTPS |
| Balayage sans accord | Infraction | Accord écrit : [[Cadre_legal_et_autorisations]] |
| Équipement fragile, automate | Arrêt | Exclusion explicite |
| Flux ancien | Failles récentes invisibles | Contrôler la date du flux chaque semaine |
| Identifiants sur une plage entière | Compte offert à une machine piégée | Cibles nommées |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mot de passe `admin` remplacé avant tout usage | Essentiel | Recommandation | [S2] |
| Balayage avec un compte dédié, aux droits minimaux | Renforcé | Recommandation | [S3] |
| Identifiants associés à des machines nommées, pas à une plage | Renforcé | Recommandation | [S3] |
| Flux mis à jour avant chaque campagne | Essentiel | Avis | — |
| Seuil de fiabilité à 70 % ou plus, faux positifs justifiés et datés | Renforcé | Avis | [S4] |
| Interface non exposée au réseau | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **vos** machines virtuelles de test.

**À VÉRIFIER : exercice non exécuté** (plusieurs dizaines de Go et un long chargement du flux). Il est écrit d'après la documentation citée.

1. Installer l'ensemble avec Docker, changer le mot de passe, attendre la fin du chargement du flux.
2. Créer une machine Debian de test, **non mise à jour**, avec SSH et un serveur web.
3. Tâche 1 : *Full and fast*, sans identifiants.
4. Bloquer le ping sur la cible, relancer. Observer.
5. Passer *Alive Test* à *Consider Hosts as Alive*, ajouter une clé SSH, relancer.
6. Mettre la cible à jour, redémarrer, relancer, comparer les rapports.

**Questions**
1. Pourquoi le rapport de l'étape 4 est-il vide ?
2. Quelle QoD portent la plupart des nouveaux résultats de l'étape 5 ?
3. Le rapport de l'étape 6 montre encore des lignes : lesquelles ?

*Réponses attendues :* 1. La cible, muette au ping, est jugée éteinte. 2. 97 % : liste des paquets lue avec identifiants. 3. Surtout des réglages faibles, que les mises à jour ne changent pas.

## Fiches liées
- [[Guide_Nessus]]
- [[Gestion_des_correctifs]]
- [[Cadre_legal_et_autorisations]]
- [[Guide_Nmap]]
- [[Guide_Docker]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *Greenbone Community Documentation - Background*, Greenbone, version page consultée, 2026-12-26 — https://greenbone.github.io/docs/latest/background.html
- [S2] *Greenbone Community Containers*, Greenbone, version 22.4, 2026-12-26 — https://greenbone.github.io/docs/latest/22.4/container/index.html
- [S3] *Greenbone OS - Scanning a System*, Greenbone, version GOS 24.10, 2026-12-26 — https://docs.greenbone.net/GSM-Manual/gos-24.10/en/scanning.html
- [S4] *Greenbone OS - Reports and Vulnerability Management*, Greenbone, version GOS 24.10, 2026-12-26 — https://docs.greenbone.net/GSM-Manual/gos-24.10/en/reports.html
- [S5] *Greenbone Community Containers - Troubleshooting*, Greenbone, version 22.4, 2026-12-26 — https://greenbone.github.io/docs/latest/22.4/container/troubleshooting.html
- [S6] *Known Exploited Vulnerabilities Catalog*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/known-exploited-vulnerabilities-catalog
