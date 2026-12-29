---
id: SAV-13-020
titre: "Nessus - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vulnerabilites_et_audit
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "Nessus - Scan and Policy Templates"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.tenable.com/nessus/Content/ScanAndPolicyTemplates.htm
  - titre: "Nessus - Credentials"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.tenable.com/nessus/Content/Credentials.htm
  - titre: "Nessus - CVSS Scores vs. VPR"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.tenable.com/nessus/Content/RiskMetrics.htm
  - titre: "Nessus - Credentialed Checks on Windows"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.tenable.com/nessus/Content/CredentialedChecksOnWindows.htm
  - titre: "Nessus - nessuscli"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.tenable.com/nessus/Content/NessusCLI.htm
  - titre: "Nessus - Port Requirements"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://docs.tenable.com/nessus/Content/PortRequirements.htm
  - titre: "Tenable Nessus Essentials"
    organisme: Tenable
    version: "page consultée"
    date: 2026-12-26
    url: https://www.tenable.com/products/nessus/nessus-essentials
  - titre: "Tenable Nessus 2026 Release Notes"
    organisme: Tenable
    version: "11.0.0"
    date: 2026-12-10
    url: https://docs.tenable.com/release-notes/Content/nessus/2026.htm
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Nessus : guide et aide-mémoire

## L'essentiel en 3 lignes
- Nessus cherche sur vos machines les **failles connues**, les correctifs absents et les mauvaises configurations.
- Un balayage **avec identifiants** voit l'intérieur de la machine ; sans identifiants, seulement sa façade [S2].
- Le rapport n'est pas le but : ce qui compte est le nombre de failles **corrigées**, contrôlé par un second balayage.

## Fonctionnement
### Éditions
| Édition | Usage | Limite |
|---|---|---|
| Essentials | Découverte, petit réseau personnel | 5 adresses, **licence de 30 jours, usage non commercial** [S7] |
| Professional, Expert | Entreprise, prestataire | Payantes |

Les conditions de l'édition gratuite ont changé au fil des ans : relire la page officielle avant de s'appuyer dessus. Version actuelle : **11.0.0**, du 10/12/2026 [S8].

### Ce que l'outil fait, et ne fait pas
| Il fait | Il ne fait pas |
|---|---|
| Comparer versions et réglages à une base de failles connues | Trouver une faille inconnue |
| Contrôler la conformité à un référentiel | Juger l'importance **pour vous** |
| Indiquer un correctif | L'appliquer |
| Repérer des services oubliés | Remplacer un test d'intrusion |

### Installer
1. Télécharger chez l'éditeur, vérifier l'empreinte.
2. Ouvrir `https://localhost:8834` [S6].
3. Activer la licence, attendre la compilation des greffons.
4. Restreindre l'accès au port 8834 ; compte nominatif et mot de passe fort.
5. Placer la sonde là où elle voit les cibles **sans** traverser un pare-feu, ou une sonde par zone.

## Aide-mémoire
### Choisir le modèle
| Modèle [S1] | Quand |
|---|---|
| *Host Discovery* | Connaître les machines présentes |
| *Basic Network Scan* | Premier passage |
| *Credentialed Patch Audit* | Correctifs manquants, avec identifiants |
| *Advanced Scan* | Tout régler soi-même |
| Conformité | Comparer à un référentiel, par exemple CIS |

### Réglages qui évitent les ennuis
| Réglage | Conseil |
|---|---|
| Cibles | Liste écrite, issue de l'inventaire ; exclusions explicites |
| *Safe checks* | **Actif** : pas de test pouvant arrêter un service |
| Machines simultanées | 5 à 10 pour commencer |
| Horaire | Hors pointe, exploitation prévenue |
| Imprimantes, automates | Exclus : voir [[Analyser_le_trafic_OT_avec_Wireshark]] |

### Balayage avec identifiants
| Système | Prérequis |
|---|---|
| Linux | Compte SSH dédié, clé, élévation par `sudo` |
| Windows | Compte administrateur local dédié, accès au registre distant, aux partages d'administration et à WMI [S4] |

Tenable réserve l'emploi d'un compte **administrateur du domaine** aux contrôleurs de domaine [S4] : ailleurs, un compte local ou limité au périmètre. Le compte de balayage est une **cible de choix** : mot de passe long, connexion permise depuis la seule sonde, désactivé entre deux campagnes.

**Vérifier que les identifiants ont servi** : le rapport contient un greffon d'information sur le balayage, avec la mention *Credentialed checks*. Un rapport « propre » sans identifiants valides est trompeur.

### Commandes `nessuscli`
| Commande | Effet |
|---|---|
| `nessuscli update` | Mettre à jour les greffons |
| `nessuscli lsuser` / `adduser <nom>` | Comptes [S5] |
| `nessuscli fetch --register <code>` | Activer [S5] |
| `nessuscli fetch --register-offline nessus.license` | Activer sans Internet [S5] |

Sous Linux : `/opt/nessus/sbin/nessuscli`.

## Lire et trier un rapport
### Trois notes à ne pas confondre
| Note | Répond à |
|---|---|
| **CVSS** | Quelle gravité, dans l'absolu ? Valeur stable [S3] |
| **VPR** | Quelle urgence, selon la menace du moment ? Calculée par Tenable, évolutive [S3] |
| **Votre contexte** | La machine est-elle exposée, importante, protégée ? |

### Ordre de traitement (avis)
| Priorité | Critère | Délai proposé |
|---|---|---|
| 1 | Exploitée dans la nature **et** joignable depuis Internet | 48 h |
| 2 | Exploitée, machine interne sensible | 1 semaine |
| 3 | Critique sans exploitation connue | 1 mois |
| 4 | Le reste | Cycle normal de correctifs |

Vérifier si la faille figure au catalogue des failles exploitées de la CISA (KEV) : c'est un critère plus parlant que la note seule.

### Réduire un rapport de 3 000 lignes
1. Regrouper par **correctif**, pas par faille : une mise à jour en ferme souvent cinquante.
2. Écarter les lignes *Info*, utiles à l'inventaire seulement.
3. Traiter les logiciels hors support : aucun correctif ne viendra.
4. Attribuer chaque lot à une personne et à une date.
5. Relancer le même balayage pour prouver la correction.

### Faux positif ou vrai ?
| Vérification | Comment |
|---|---|
| Lire la sortie du greffon | Version trouvée, chemin |
| Correctif rétroporté | Debian ou Red Hat corrigent **sans changer** le numéro de version visible : croiser avec leur avis |
| Le composant est-il utilisé ? | Fichier resté après désinstallation |
| Exception | Écrite, justifiée, **datée**, avec mesure compensatoire |

### Indicateurs utiles
- Part des machines balayées **avec** identifiants valides.
- Délai moyen de correction par priorité.
- Failles de priorité 1 encore ouvertes après le délai.
- Machines trouvées mais absentes de l'inventaire.

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Balayage sans accord | Infraction, incident | Accord écrit : [[Cadre_legal_et_autorisations]] |
| Équipement fragile | Arrêt | Exclusion, essai préalable |
| Serveur Nessus compromis | Identifiants et liste des failles volés | Serveur durci, accès restreint |
| Rapport envoyé par courriel | Mode d'emploi pour attaquant | Partage restreint, chiffré |
| Balayage sans identifiants | Fausse tranquillité | Contrôler la mention *Credentialed checks* |
| Rapport sans suite | Risque connu et non traité | Responsable et date |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Balayage régulier de tout le parc, au moins mensuel | Renforcé | Avis | — |
| Balayage avec identifiants dédiés et limités | Renforcé | Recommandation | [S2] [S4] |
| Priorité fondée sur l'exploitation réelle et l'exposition | Renforcé | Avis | [S3] |
| Correction prouvée par un second balayage | Essentiel | Avis | — |
| Accès au serveur et aux rapports restreint | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **vos** machines virtuelles de test.

**À VÉRIFIER : exercice non exécuté** (activation d'une licence nominative nécessaire). Il est écrit d'après la documentation citée.

1. Installer Nessus Essentials sur une machine virtuelle, avec une seconde machine Linux volontairement **non mise à jour**.
2. Lancer *Basic Network Scan* sans identifiants. Noter le nombre de résultats *High* et *Critical*.
3. Ajouter une clé SSH et l'élévation par `sudo`, relancer.
4. Comparer les deux rapports.
5. Mettre la cible à jour (`apt full-upgrade`), redémarrer, relancer.

**Questions**
1. Pourquoi le second rapport est-il plus long ?
2. Que reste-t-il à l'étape 5 ?
3. Quel résultat prouve que les identifiants ont fonctionné ?

*Réponses attendues :* 1. Avec un accès, l'outil lit la liste des paquets installés. 2. Surtout des défauts de configuration : une mise à jour ne les corrige pas. 3. La mention *Credentialed checks : yes* du greffon d'information.

## Fiches liées
- [[Gestion_des_correctifs]]
- [[Cadre_legal_et_autorisations]]
- [[Guide_Nmap]]
- [[Guide_OpenVAS_Greenbone]]
- [[Fin_de_support_et_obsolescence]]

## Sources
- [S1] *Nessus - Scan and Policy Templates*, Tenable, version page consultée, 2026-12-26 — https://docs.tenable.com/nessus/Content/ScanAndPolicyTemplates.htm
- [S2] *Nessus - Credentials*, Tenable, version page consultée, 2026-12-26 — https://docs.tenable.com/nessus/Content/Credentials.htm
- [S3] *Nessus - CVSS Scores vs. VPR*, Tenable, version page consultée, 2026-12-26 — https://docs.tenable.com/nessus/Content/RiskMetrics.htm
- [S4] *Nessus - Credentialed Checks on Windows*, Tenable, version page consultée, 2026-12-26 — https://docs.tenable.com/nessus/Content/CredentialedChecksOnWindows.htm
- [S5] *Nessus - nessuscli*, Tenable, version page consultée, 2026-12-26 — https://docs.tenable.com/nessus/Content/NessusCLI.htm
- [S6] *Nessus - Port Requirements*, Tenable, version page consultée, 2026-12-26 — https://docs.tenable.com/nessus/Content/PortRequirements.htm
- [S7] *Tenable Nessus Essentials*, Tenable, version page consultée, 2026-12-26 — https://www.tenable.com/products/nessus/nessus-essentials
- [S8] *Tenable Nessus 2026 Release Notes*, Tenable, version 11.0.0, 2026-12-10 — https://docs.tenable.com/release-notes/Content/nessus/2026.htm
