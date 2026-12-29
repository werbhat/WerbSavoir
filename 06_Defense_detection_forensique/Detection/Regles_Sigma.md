---
id: SAV-06-015
titre: Règles Sigma - écrire, tester, convertir
domaine: 06_Defense_detection_forensique
sous_domaine: Detection
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Sigma, dépôt principal des règles"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SigmaHQ/sigma/master/README.md
  - titre: "Backends"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://sigmahq.io/docs/digging-deeper/backends.html
  - titre: "Logsources"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://sigmahq.io/docs/basics/log-sources.html
  - titre: "Processing Pipelines"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://sigmahq.io/docs/digging-deeper/pipelines.html
  - titre: "sigma-cli, README"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SigmaHQ/sigma-cli/main/README.md
  - titre: "Sigma Rules Specification"
    organisme: SigmaHQ (projet)
    version: "2.1.0"
    date: 2025-08-02
    url: https://raw.githubusercontent.com/SigmaHQ/sigma-specification/main/specification/sigma-rules-specification.md
  - titre: "SigmaHQ Rule Conventions"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/SigmaHQ/sigma-specification/main/sigmahq/sigmahq-rule-convention.md
  - titre: "Conditions"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://sigmahq.io/docs/basics/conditions.html
  - titre: "Modifiers"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://sigmahq.io/docs/basics/modifiers.html
  - titre: "Sigma Correlation Rules Specification"
    organisme: SigmaHQ (projet)
    version: "2.1.0"
    date: 2025-08-02
    url: https://raw.githubusercontent.com/SigmaHQ/sigma-specification/main/specification/sigma-correlation-rules-specification.md
  - titre: "Filters"
    organisme: SigmaHQ (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://sigmahq.io/docs/meta/filters.html
  - titre: "Detection Rule License (DRL)"
    organisme: SigmaHQ (projet)
    version: "1.1"
    date: 2021-05
    url: https://raw.githubusercontent.com/SigmaHQ/Detection-Rule-License/main/README.md
  - titre: "Shadow Copies Deletion Using Operating Systems Utilities (règle)"
    organisme: SigmaHQ (projet)
    version: "règle modifiée le 2022-11-03"
    date: 2022-11-03
    url: https://raw.githubusercontent.com/SigmaHQ/sigma/master/rules/windows/process_creation/proc_creation_win_susp_shadow_copies_deletion.yml
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Règles Sigma : écrire, tester, convertir

## L'essentiel en 3 lignes
- Sigma décrit une détection **une seule fois**, en YAML, puis la convertit dans le langage de chaque SIEM : Splunk, Elastic et d'autres [S1] [S2].
- Une règle juste sur le papier ne détecte rien si la **source de journaux** manque ou si les **noms de champs** ne correspondent pas [S3] [S4].
- Une règle se teste : un événement qui doit la déclencher, un événement qui ne doit pas.

## Fonctionnement
### La chaîne complète
```text
règle .yml  ──►  pipeline (noms de champs, source)  ──►  backend (Splunk, Elastic…)  ──►  requête
   │                                                                                     │
   └── sigma check : forme et conventions            sigma match : essai sur des événements ──► alerte
```

| Élément | Rôle |
|---|---|
| Règle | Ce que l'on cherche, sans référence à un produit de collecte |
| *Pipeline* | Traduit les noms de champs et ajoute la condition de source [S4] |
| *Backend* | Écrit la requête dans le langage cible [S2] |
| `sigma-cli` | L'outil en ligne de commande qui enchaîne le tout [S5] |

### Anatomie d'une règle
| Champ | Obligatoire | Usage |
|---|---|---|
| `title` | Oui | Titre court : ce que la règle détecte |
| `logsource` | Oui | `category`, `product`, `service` : où chercher [S3] |
| `detection` et `condition` | Oui | Les critères et leur combinaison |
| `id` | Conseillé | UUID stable ; sert aux corrélations et au suivi |
| `name` | Non | Nom court, pour citer la règle dans une corrélation ou un filtre |
| `status` | Conseillé | `stable`, `test`, `experimental`, `deprecated`, `unsupported` |
| `level` | Conseillé | `informational`, `low`, `medium`, `high`, `critical` |
| `falsepositives` | Conseillé | Cas légitimes connus, à lire par l'analyste |
| `tags` | Conseillé | Technique ATT&CK, par exemple `attack.t1490` |

Seuls les trois premiers sont exigés par la spécification [S6]. Le dépôt public SigmaHQ est plus strict : `id`, `status`, `description`, `references`, `author`, `date`, `tags`, `falsepositives` et `level` y sont aussi demandés, et une règle nouvelle commence en `experimental` [S7].

### Écrire la détection
Règles de lecture [S6] :

- une **liste** se lit « OU » ;
- plusieurs **champs** dans un même bloc se lisent « ET » ;
- la comparaison ignore la casse, sauf pour les expressions régulières ;
- `*` remplace plusieurs caractères, `?` un seul ; `\` sert d'échappement ;
- `''` désigne une valeur vide, `null` une valeur absente.

La condition combine les blocs [S8] :

| Écriture | Sens |
|---|---|
| `selection and not filtre` | Le bloc, sauf l'exception |
| `1 of outil_*` | Au moins un des blocs dont le nom commence par `outil_` |
| `all of selection_*` | Tous ces blocs |

La spécification déconseille `all of them` : cette forme empêche d'ajouter ensuite un filtre générique [S6].

### Les modificateurs utiles
Ils se placent après le nom du champ, séparés par `|` [S9] :

| Modificateur | Effet | Exemple d'usage |
|---|---|---|
| `contains`, `startswith`, `endswith` | Ajoute les jokers | `Image\|endswith: '\vssadmin.exe'` |
| `all` | La liste devient « ET » | `CommandLine\|contains\|all` |
| `re` | Expression régulière, sensible à la casse | Motif complexe ; coûteux dans certains SIEM |
| `cased` | Comparaison sensible à la casse | Noms sous Linux |
| `windash` | Accepte `-param` et `/param` | Outils Windows en ligne de commande |
| `base64offset` | Cherche un texte encodé en Base64, quel que soit son décalage | Commandes PowerShell encodées |
| `cidr` | Plage d'adresses | Exclure un réseau interne |
| `gt`, `gte`, `lt`, `lte` | Comparaisons de nombres | Taille, volume |
| `exists` | Le champ est présent ou non | Contrôle de collecte |
| `fieldref` | Compare deux champs entre eux | Source identique à la destination |
| `expand` | Remplace `%nom%` par une valeur du *pipeline* | Liste des administrateurs |

### Pourquoi le pipeline est indispensable
La même règle, convertie par deux chemins, donne deux requêtes différentes. Sortie réelle de l'exercice, raccourcie à la partie `vssadmin` :

```text
Sysmon   : source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 Image="*\\vssadmin.exe" …
Audit    : source="WinEventLog:Security" EventCode=4688 NewProcessName="*\\vssadmin.exe" …
```

Le premier suppose que **Sysmon** est installé ; le second, que l'audit de création de processus est actif. Si vous choisissez le mauvais, la requête est valide, ne renvoie jamais d'erreur, et ne détecte **jamais rien**. Pour l'événement 4688, la ligne de commande n'est en outre enregistrée que si une option d'audit distincte est activée : à contrôler sur un poste avant de compter sur la règle (avis).

Quand vos champs portent des noms propres à votre organisation, écrivez un pipeline local :

```yaml
name: Champs de notre index Splunk
priority: 100
transformations:
    - id: index_et_source
      type: add_condition
      conditions:
          index: postes_windows
    - id: noms_des_champs
      type: field_name_mapping
      mapping:
          Image: chemin_programme
          CommandLine: ligne_commande
          ParentImage: programme_parent
```

### Corrélations : plusieurs événements
Une règle simple juge un événement isolé. Une **corrélation** en compte ou en enchaîne plusieurs [S10] :

| Type | Question posée |
|---|---|
| `event_count` | Combien d'événements ? |
| `value_count` | Combien de valeurs **différentes** d'un champ ? |
| `temporal` | Plusieurs règles déclenchées dans un même délai ? |
| `temporal_ordered` | Idem, dans cet ordre ? |
| `value_sum`, `value_avg`, `value_percentile` | Somme, moyenne ou centile d'un champ numérique |

Elles regroupent les événements par `group-by` et sur une durée `timespan` (`s`, `m`, `h`, `d`). L'ancienne écriture avec `|` dans la condition est abandonnée [S10]. Tous les backends ne prennent pas en charge tous les types : essayer la conversion avant de bâtir sur l'un d'eux.

**Piège vérifié : la fenêtre fixe.** Pour Splunk, la conversion produit `bin _time span=10m`, c'est-à-dire des tranches fixes : 10 h 00 à 10 h 10, puis 10 h 10 à 10 h 20. Six comptes visés de 10 h 07 à 10 h 12 tombent à raison de trois dans chaque tranche, et le seuil de cinq n'est atteint dans aucune. `sigma match`, lui, les détecte. Pour un seuil important, compléter la requête par une fenêtre glissante, ou abaisser le seuil.

### Exclure sans abîmer la règle
Modifier une règle publique pour y ajouter ses exceptions rend sa mise à jour difficile. Un **filtre** Sigma garde les exclusions dans un fichier séparé [S11] :

```yaml
title: Exclusion du poste de maintenance PC-13
id: 3e0a4b52-7c1d-4f6e-8a90-2d5b7c9e1f34
description: Le poste PC-13 purge ses clichés chaque nuit (demande 2026-118, à revoir le 2027-03-31).
logsource:
    category: process_creation
    product: windows
filter:
    rules:
        - suppression_cliches
    selection:
        ComputerName: PC-13
    condition: not selection
```

Une exclusion est un angle mort choisi : la rendre **précise**, lui donner un demandeur et une date de révision.

### Utiliser les règles publiques
Le dépôt SigmaHQ propose plus de 3 000 règles, dont des règles génériques, des règles de chasse et des règles liées à des menaces récentes [S1]. Bon usage (avis) :

1. partir des sources que l'on collecte **vraiment**, pas du nombre de règles ;
2. choisir d'abord les statuts `stable` et `test`, niveaux `high` et `critical` ;
3. passer chaque règle sur 30 jours d'historique avant d'activer l'alerte ;
4. noter la version importée, pour pouvoir la comparer plus tard.

**Licence.** La *Detection Rule License* 1.1 autorise l'usage, la modification et l'usage commercial, mais impose de **citer l'auteur** de la règle, y compris dans l'affichage des alertes [S12]. Garder le champ `author`.

### Le cycle de vie d'une détection
```text
besoin (menace, incident) ─► règle ─► test positif et négatif ─► historique ─► alerte ─► mesure ─► révision
```

Conserver règles, filtres, pipelines et événements de test dans un dépôt versionné, et lancer les tests à chaque modification. L'option `--fail-on-match` de `sigma match` renvoie un code d'erreur si une règle se déclenche, ce qui sert de test négatif dans une chaîne d'intégration [S5].

## Risques et attaques
| Écueil | Conséquence |
|---|---|
| Mauvais pipeline ou source absente | Règle muette, fausse assurance |
| Règle fondée sur le **nom** du programme | Un outil renommé passe ; la règle publique équivalente ajoute `OriginalFileName` [S13] |
| Motif trop large | Alertes ignorées par lassitude |
| Exclusion trop large, par exemple un dossier entier | L'attaquant s'y place |
| Seuil calculé en tranches fixes | Attaque à cheval sur deux tranches manquée |
| Règle jamais retestée | Un changement de version de l'agent la rend muette |
| Règles de détection publiées avec leurs exclusions | L'attaquant sait comment passer |

Une règle qui n'a jamais sonné est soit une bonne nouvelle, soit une panne. Seul un **test provoqué** fait la différence.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Donner à chaque règle un titre, une source et une condition | Essentiel | Norme | [S6] |
| Vérifier que la source de journaux existe avant d'activer la règle | Essentiel | Recommandation | [S3] |
| Citer l'auteur des règles réutilisées, alertes comprises | Essentiel | Norme | [S12] |
| Renseigner les faux positifs connus et la technique ATT&CK | Renforcé | Recommandation | [S7] |
| Séparer les exclusions dans des filtres | Renforcé | Recommandation | [S11] |
| Éviter `all of them` | Renforcé | Recommandation | [S6] |
| Tester chaque règle avec un cas positif et un cas négatif | Renforcé | Avis | WerbSavoir |
| Versionner règles, filtres et pipelines | Renforcé | Avis | WerbSavoir |
| Revoir les exclusions à date fixe | Renforcé | Avis | WerbSavoir |
| Provoquer régulièrement l'événement pour vérifier toute la chaîne jusqu'à l'alerte | Élevé | Avis | WerbSavoir |

*« Norme » désigne ici la spécification Sigma et la licence des règles, pas un texte réglementaire.*

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Les événements sont fabriqués : aucune commande de suppression n'est exécutée.

Objectif : écrire une règle, la vérifier, la tester sur des événements, la convertir, puis compter des échecs de connexion.

1. Installez l'outil dans un environnement Python dédié :

```bash
pip install sigma-cli
sigma plugin install splunk
sigma plugin install elasticsearch
sigma plugin install sysmon
sigma plugin install windows
```

2. Créez `regles.yml` :

```yaml
title: Suppression des clichés instantanés par un outil Windows
id: 8f2f6c1e-6f0b-4c55-9b0e-3a4d1c7e5a21
name: suppression_cliches
status: experimental
description: Détecte la suppression des clichés instantanés avec vssadmin ou wmic.
references:
    - https://attack.mitre.org/techniques/T1490/
author: WerbSavoir, @WerbHat
date: 2026-12-27
tags:
    - attack.impact
    - attack.t1490
logsource:
    category: process_creation
    product: windows
detection:
    outil_vssadmin:
        Image|endswith: '\vssadmin.exe'
        CommandLine|contains|all:
            - 'delete'
            - 'shadows'
    outil_wmic:
        Image|endswith: '\wmic.exe'
        CommandLine|contains|all:
            - 'shadowcopy'
            - 'delete'
    filtre_sauvegarde:
        ParentImage: 'C:\Program Files\SauvegardeInterne\agent.exe'
    condition: 1 of outil_* and not filtre_sauvegarde
falsepositives:
    - Outil de sauvegarde ou d'administration qui gère les clichés
level: high
```

3. Créez `evenements.jsonl`, avec deux attaques, une simple consultation et l'agent de sauvegarde légitime :

```json
{"@timestamp":"2026-12-14T02:10:00Z","ComputerName":"PC-11","Image":"C:\\Windows\\System32\\vssadmin.exe","CommandLine":"vssadmin.exe Delete Shadows /all /quiet","ParentImage":"C:\\Windows\\System32\\cmd.exe","User":"alice"}
{"@timestamp":"2026-12-14T02:11:00Z","ComputerName":"PC-12","Image":"C:\\Windows\\System32\\vssadmin.exe","CommandLine":"vssadmin list shadows","ParentImage":"C:\\Windows\\System32\\cmd.exe","User":"bob"}
{"@timestamp":"2026-12-14T02:12:00Z","ComputerName":"SRV-01","Image":"C:\\Windows\\System32\\vssadmin.exe","CommandLine":"vssadmin delete shadows /for=D: /oldest","ParentImage":"C:\\Program Files\\SauvegardeInterne\\agent.exe","User":"svc-sauv"}
{"@timestamp":"2026-12-14T02:13:00Z","ComputerName":"PC-13","Image":"C:\\Windows\\System32\\wbem\\WMIC.exe","CommandLine":"wmic shadowcopy delete","ParentImage":"C:\\Windows\\System32\\cmd.exe","User":"carla"}
```

4. Vérifiez puis testez. `sigma check` a besoin d'Internet pour charger les données ATT&CK ; `sigma match` fonctionne hors ligne.

```bash
sigma check regles.yml
sigma match -q --product windows --category process_creation -e evenements.jsonl regles.yml
```

```text
2026-12-14T02:10:00+00:00 [high] Suppression des clichés instantanés par un outil Windows (8f2f6c1e-6f0b-4c55-9b0e-3a4d1c7e5a21)
  event: evenements.jsonl#1
  Image: C:\Windows\System32\vssadmin.exe
  CommandLine: vssadmin.exe Delete Shadows /all /quiet
  ParentImage: C:\Windows\System32\cmd.exe
2026-12-14T02:13:00+00:00 [high] Suppression des clichés instantanés par un outil Windows (8f2f6c1e-6f0b-4c55-9b0e-3a4d1c7e5a21)
  event: evenements.jsonl#4
  Image: C:\Windows\System32\wbem\WMIC.exe
  CommandLine: wmic shadowcopy delete
  ParentImage: C:\Windows\System32\cmd.exe
```

   Deux alertes sur quatre événements : `list shadows` et l'agent de sauvegarde sont bien ignorés. La casse différente (`Delete`, `WMIC.exe`) ne gêne pas.

5. Convertissez pour deux SIEM :

```bash
sigma convert -t splunk -p splunk_windows -p sysmon regles.yml
sigma convert -t esql -p ecs_windows regles.yml
```

```text
source="WinEventLog:Microsoft-Windows-Sysmon/Operational" EventCode=1 ((Image="*\\vssadmin.exe" CommandLine="*delete*" CommandLine="*shadows*") OR (Image="*\\wmic.exe" CommandLine="*shadowcopy*" CommandLine="*delete*")) NOT ParentImage="C:\\Program Files\\SauvegardeInterne\\agent.exe"
```

6. Enregistrez le filtre vu plus haut dans `filtre.yml`, puis ajoutez `--filter filtre.yml` à la commande `sigma match` : l'alerte de `PC-13` disparaît, celle de `PC-11` reste.

7. Créez `correlation.yml` :

```yaml
title: Echec d'ouverture de session Windows
id: 1c9f2a7b-52f4-4c0b-8f0d-6b1b9a4e7d10
name: echec_ouverture_session
status: experimental
description: Détecte un échec d'ouverture de session (événement 4625).
logsource:
    product: windows
    service: security
detection:
    selection:
        EventID: 4625
    condition: selection
level: informational
---
title: Nombreux comptes visés depuis une même adresse
id: 5b7d0c3e-91a6-4d4b-a1a3-0f9f6d2c8e42
status: experimental
description: Détecte au moins cinq comptes différents en échec depuis la même adresse en dix minutes.
correlation:
    type: value_count
    rules:
        - echec_ouverture_session
    group-by:
        - IpAddress
    timespan: 10m
    condition:
        field: TargetUserName
        gte: 5
level: high
```

8. Fabriquez six échecs à cheval sur 10 h 10, puis testez :

```python
import json

with open("a_cheval.jsonl", "w", encoding="utf-8") as f:
    for i in range(6):
        f.write(json.dumps({"@timestamp": f"2026-12-14T10:{7 + i:02}:00Z", "EventID": 4625,
                            "IpAddress": "203.0.113.51", "TargetUserName": f"user{i}"}) + "\n")
```

```bash
sigma match -q --product windows --service security -e a_cheval.jsonl correlation.yml
sigma convert -t splunk -p splunk_windows correlation.yml
```

   Fin de la première sortie, puis requête produite par la seconde commande :

```text
2026-12-14T10:12:00+00:00 [high] Nombreux comptes visés depuis une même adresse (5b7d0c3e-91a6-4d4b-a1a3-0f9f6d2c8e42)
  group: IpAddress=203.0.113.51
  events: 6
    a_cheval.jsonl#1
    a_cheval.jsonl#2
    a_cheval.jsonl#3
    a_cheval.jsonl#4
    a_cheval.jsonl#5
    ... 1 more

source="WinEventLog:Security" EventCode=4625

| bin _time span=10m
| stats dc(TargetUserName) as value_count by _time IpAddress

| search value_count >= 5
```

   Comptez les comptes par tranche de dix minutes : la requête Splunk aurait-elle sonné ?

9. Pour aller plus loin : copiez `vssadmin.exe` sous un autre nom dans un événement fictif. La règle le voit-elle ? Quel champ ajouter ?

Exercice exécuté avec sigma-cli 4.2.0 et pySigma 2.5.0. Les requêtes produites n'ont pas été lancées dans Splunk ni dans Elastic.

## Fiches liées
- [[SIEM_et_cas_d_usage]]
- [[Journalisation_et_centralisation]]
- [[MITRE_ATT_CK]]
- [[Guide_Splunk]]
- [[Guide_Elastic_et_Kibana]]
- [[Guide_Wazuh]]
- [[Guide_Sysinternals]]
- [[Compte_compromis]]
- [[Repondre_a_un_rancongiciel]]
- [[Guide_YARA]]

## Sources
- [S1] *Sigma, dépôt principal des règles*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SigmaHQ/sigma/master/README.md
- [S2] *Backends*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://sigmahq.io/docs/digging-deeper/backends.html
- [S3] *Logsources*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://sigmahq.io/docs/basics/log-sources.html
- [S4] *Processing Pipelines*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://sigmahq.io/docs/digging-deeper/pipelines.html
- [S5] *sigma-cli, README*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SigmaHQ/sigma-cli/main/README.md
- [S6] *Sigma Rules Specification*, SigmaHQ (projet), version 2.1.0, 2025-08-02 — https://raw.githubusercontent.com/SigmaHQ/sigma-specification/main/specification/sigma-rules-specification.md
- [S7] *SigmaHQ Rule Conventions*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://raw.githubusercontent.com/SigmaHQ/sigma-specification/main/sigmahq/sigmahq-rule-convention.md
- [S8] *Conditions*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://sigmahq.io/docs/basics/conditions.html
- [S9] *Modifiers*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://sigmahq.io/docs/basics/modifiers.html
- [S10] *Sigma Correlation Rules Specification*, SigmaHQ (projet), version 2.1.0, 2025-08-02 — https://raw.githubusercontent.com/SigmaHQ/sigma-specification/main/specification/sigma-correlation-rules-specification.md
- [S11] *Filters*, SigmaHQ (projet), version consultée le 2026-12-27, 2026-12-27 — https://sigmahq.io/docs/meta/filters.html
- [S12] *Detection Rule License (DRL)*, SigmaHQ (projet), version 1.1, 2021-05 — https://raw.githubusercontent.com/SigmaHQ/Detection-Rule-License/main/README.md
- [S13] *Shadow Copies Deletion Using Operating Systems Utilities (règle)*, SigmaHQ (projet), version règle modifiée le 2022-11-03, 2022-11-03 — https://raw.githubusercontent.com/SigmaHQ/sigma/master/rules/windows/process_creation/proc_creation_win_susp_shadow_copies_deletion.yml
