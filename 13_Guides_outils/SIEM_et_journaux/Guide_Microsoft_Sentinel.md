---
id: SAV-13-038
titre: "Microsoft Sentinel - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: SIEM_et_journaux
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "What is Microsoft Sentinel SIEM?"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/overview
  - titre: "Onboard Microsoft Sentinel"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/quickstart-onboard
  - titre: "Transition to the Defender portal"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/move-to-defender
  - titre: "Best practices for Microsoft Sentinel"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/best-practices
  - titre: "Roles and permissions"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/roles
  - titre: "Plan costs and billing"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/billing
  - titre: "Data connectors"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/connect-data-sources
  - titre: "Scheduled analytics rules"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/scheduled-rules-overview
  - titre: "Near-real-time rules"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/near-real-time-rules
  - titre: "Automation (SOAR)"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/automation/automation
  - titre: "Manage data retention"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/logs/data-retention-configure
  - titre: "KQL quick reference"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/kusto/query/kql-quick-reference
  - titre: "KQL best practices"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/kusto/query/best-practices
  - titre: "SigninLogs table"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/signinlogs
  - titre: "SecurityEvent table"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/securityevent
  - titre: "Syslog table"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/syslog
  - titre: "Microsoft Entra error codes"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/entra/identity-platform/reference-error-codes
  - titre: "Monitor analytics rule integrity"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/sentinel/monitor-analytics-rule-integrity
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Microsoft Sentinel : guide et aide-mémoire

## L'essentiel en 3 lignes
- Sentinel est le **SIEM en ligne** de Microsoft : il collecte dans un espace Log Analytics, cherche avec le langage **KQL**, crée des incidents et peut réagir.
- Recherche à connaître : `SigninLogs | where TimeGenerated > ago(1h) | where ResultType != "0" | summarize count() by IPAddress`.
- On paie **au volume** reçu : choisir ses journaux compte autant qu'écrire des règles.

## Fonctionnement
### Les pièces
```text
Entra ID, Microsoft 365, Azure ─┐
serveurs (agent), pare-feu ─────┼─connecteurs─> espace Log Analytics ──règles KQL──> alertes ──> incidents
autres services (API) ──────────┘                 (tables)                                         │
                                                                   règles d'automatisation, playbooks
```

| Pièce | Rôle |
|---|---|
| **Espace Log Analytics** | Les tables où tout arrive |
| **Connecteur** | Branche une source, souvent livré dans une *solution* |
| **Content hub** | Catalogue : connecteurs, règles, classeurs, playbooks |
| **Règle d'analyse** | Une recherche KQL planifiée |
| **Incident** | Un groupe d'alertes à traiter |
| **Règle d'automatisation** | Trie, étiquette, attribue, ferme |
| **Playbook** | Un enchaînement d'actions, bâti sur Azure Logic Apps |
| **Workbook** | Un tableau de bord |
| **Watchlist** | Une liste à soi : serveurs sensibles, comptes partis |

### Le changement de portail
Sentinel quitte le portail Azure pour le portail **Microsoft Defender**. Les pages de Microsoft ne donnent pas toutes la même date :

| Page | Date annoncée |
|---|---|
| Rôles, coûts, règles, connecteurs [S5] [S6] [S7] [S8] | Plus de prise en charge dans le portail Azure **après le 31 mars 2027** |
| Bonnes pratiques [S4] | Redirection de tous les clients **d'ici juillet 2026**, dans un paragraphe ; 31 mars 2027 dans le bandeau de la même page |

La date du 31 mars 2027 est la plus reprise. Un nouveau client dont le créateur est propriétaire de l'abonnement est déjà placé dans Defender [S2].

À prévoir lors du passage [S3] [S10] :
- la règle d'automatisation « Fournisseur de l'incident » disparaît : une règle peut se mettre à agir aussi sur les incidents Defender XDR ;
- le champ `Description` disparaît de la table `SecurityIncident` ;
- avec une clé de chiffrement gérée par le client, alertes et incidents ne sont **plus** chiffrés par cette clé.

### Les tables utiles
| Table | Contenu | Colonnes à connaître |
|---|---|---|
| `SigninLogs` | Connexions interactives Entra ID [S14] | `UserPrincipalName`, `IPAddress`, `Location`, `AppDisplayName`, `ResultType`, `ConditionalAccessStatus` |
| `AuditLogs` | Changements dans l'annuaire | `OperationName`, `InitiatedBy`, `TargetResources` |
| `SecurityEvent` | Journal de sécurité Windows [S15] | `EventID`, `Computer`, `TargetUserName`, `IpAddress`, `LogonType` |
| `Syslog` | Linux, équipements [S16] | `Computer`, `Facility`, `SeverityLevel`, `ProcessName`, `SyslogMessage` |
| `CommonSecurityLog` | Pare-feu au format CEF | Champs normalisés |
| `AzureActivity` | Actions sur les ressources Azure | — |
| `SecurityIncident`, `SecurityAlert` | Incidents et alertes | — |

**Pièges de nom :** `IPAddress` dans `SigninLogs`, `IpAddress` dans `SecurityEvent`. Les noms KQL respectent la casse.

### Codes d'échec Entra ID (`ResultType`) [S17]
| Code | Sens |
|---|---|
| `0` | Réussite |
| `50126` | Mauvais nom ou mot de passe |
| `50053` | Compte verrouillé, ou adresse jugée malveillante |
| `50057` | Compte désactivé |
| `50074`, `50076` | Second facteur demandé |
| `53003` | Refusé par l'accès conditionnel |

`ResultType` est du **texte** : `"50126"`, avec guillemets.

### Durées et coûts
| Point | Valeur [S6] [S11] |
|---|---|
| Essai gratuit | 31 jours, 10 Go par jour |
| Conservation comprise avec Sentinel | 90 premiers jours |
| Conservation interactive maximale | 2 ans |
| Conservation totale maximale | 12 ans |
| Paliers d'engagement | À partir de 100 Go par jour ; baisse possible tous les 31 jours |
| Sources gratuites | Dont le journal d'activité Azure et l'audit Office 365 |

La valeur d'origine peut être de 30 jours : la porter à **90 jours**, déjà compris dans le prix [S2]. Il reste un délai de 30 jours avant l'effacement réel quand on réduit la durée totale [S11].

## Aide-mémoire
### KQL : lire de haut en bas [S12]
```kusto
SigninLogs                                          // la table
| where TimeGenerated > ago(1d)                     // le temps d'abord
| where ResultType != "0"                           // puis le filtre
| summarize echecs = count(), comptes = dcount(UserPrincipalName) by IPAddress
| where echecs > 20
| sort by echecs desc
```

| Opérateur | Rôle |
|---|---|
| `where` | Garder des lignes |
| `project`, `project-away` | Choisir, retirer des colonnes |
| `extend` | Ajouter une colonne calculée |
| `summarize … by …` | Regrouper : `count()`, `dcount()`, `min()`, `max()`, `make_set()` |
| `bin(TimeGenerated, 1h)` | Découper le temps |
| `sort by`, `top 10 by` | Trier, garder les premiers |
| `take 10` | Dix lignes au hasard : découvrir une table |
| `join kind=inner (…) on X` | Croiser deux tables |
| `union` | Empiler des tables |
| `parse`, `extract()` | Découper un texte |
| `let x = …;` | Nommer une valeur, une liste, une recherche |
| `render timechart` | Tracer |

| Comparaison | Sens |
|---|---|
| `==`, `!=` | Exact, sensible aux majuscules |
| `=~`, `in~` | Sans tenir compte des majuscules |
| `has` | Contient le **mot** : rapide |
| `contains` | Contient le texte n'importe où : lent |
| `startswith`, `matches regex` | Début, expression régulière |

### Aller vite, payer moins [S13]
| Faire | Plutôt que |
|---|---|
| Filtrer le temps en premier | Filtrer à la fin |
| `has` | `contains` |
| `Col =~ "admin"` | `tolower(Col) == "admin"` |
| Filtrer la colonne d'origine | Filtrer une colonne calculée |
| Petite table à gauche du `join` | L'inverse |
| `take` ou `count` d'abord | Tout afficher |

### Requêtes prêtes à adapter
```kusto
// 1. Pulvérisation de mots de passe : une adresse, beaucoup de comptes
SigninLogs
| where TimeGenerated > ago(1h) and ResultType == "50126"
| summarize comptes = dcount(UserPrincipalName), essais = count(), liste = make_set(UserPrincipalName, 20) by IPAddress
| where comptes >= 10
```
```kusto
// 2. Échecs puis réussite depuis la même adresse
let echecs = SigninLogs
    | where TimeGenerated > ago(1h) and ResultType == "50126"
    | summarize nb = count(), dernier = max(TimeGenerated) by UserPrincipalName, IPAddress
    | where nb >= 5;
SigninLogs
| where TimeGenerated > ago(1h) and ResultType == "0"
| join kind=inner echecs on UserPrincipalName, IPAddress
| where TimeGenerated > dernier
| project TimeGenerated, UserPrincipalName, IPAddress, Location, nb, AppDisplayName
```
```kusto
// 3. Force brute sur un serveur Windows
SecurityEvent
| where TimeGenerated > ago(1h) and EventID == 4625
| summarize essais = count(), comptes = dcount(TargetUserName) by IpAddress, Computer, bin(TimeGenerated, 10m)
| where essais >= 20
```
```kusto
// 4. Journal de sécurité Windows effacé
SecurityEvent
| where TimeGenerated > ago(1d) and EventID == 1102
| project TimeGenerated, Computer, Account
```
```kusto
// 5. Échecs SSH sous Linux
Syslog
| where TimeGenerated > ago(1h) and SyslogMessage has "Failed password"
| parse SyslogMessage with * "from " adresse " port " *
| summarize essais = count() by adresse, Computer
| where essais >= 5
```
```kusto
// 6. Une source s'est tue
union withsource=Table SigninLogs, SecurityEvent, Syslog
| where TimeGenerated > ago(7d)
| summarize dernier = max(TimeGenerated) by Table
| where dernier < ago(2h)
```

### Régler une règle planifiée [S8]
| Réglage | Limite ou conseil |
|---|---|
| Fréquence et période de recherche | De 5 minutes à 14 jours ; la fréquence ne dépasse jamais la période |
| Retard volontaire | 5 minutes, pour laisser arriver les journaux |
| Longueur de la recherche | 10 000 caractères ; ni `search *` ni `union *` |
| Entités | Relier compte, adresse, machine : indispensable à l'enquête |
| Regroupement | 150 alertes au plus par incident |
| Quasi temps réel (NRT) | Toutes les minutes, 50 règles au plus [S9] |

## Cas d'usage commentés
### Mise en service
1. Créer un espace Log Analytics **dédié** ; vérifier la région (résidence des données).
2. Conservation à 90 jours.
3. Brancher d'abord Entra ID, l'activité Azure, Microsoft 365 et Defender.
4. Installer la *solution* correspondante, puis activer **quelques** règles et les ajuster.
5. Ajouter ensuite serveurs et pare-feu, en mesurant le volume.
6. Poser une alerte de budget Azure.

### Qui a quel rôle ? [S5]
| Rôle | Peut |
|---|---|
| *Sentinel Reader* | Lire données et incidents |
| *Sentinel Responder* | + traiter les incidents |
| *Sentinel Contributor* | + créer règles et solutions |
| *Sentinel Playbook Operator* | Lancer les playbooks |
| *Logic App Contributor* | Modifier les playbooks |

Attribuer sur le **groupe de ressources**, pas sur l'abonnement.

### Automatiser sans danger

**Légende** : ✅ automatique · ⚠️ décision humaine

| Action | Automatique ? |
|---|---|
| Ajouter réputation, propriétaire, criticité | ✅ Oui |
| Ouvrir un ticket, prévenir | ✅ Oui |
| Fermer les sessions d'un compte ordinaire | ✅ Oui, avec avis à l'utilisateur |
| Désactiver un compte d'administration, isoler un serveur | ⚠️ **Validation humaine** |

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| La règle ne sort jamais | Table vide, mauvaise casse, `ResultType` comparé à un nombre | Lancer la recherche à la main |
| Alertes en double | Période plus longue que la fréquence | Aligner, ou regrouper |
| Règle passée à *auto disabled* | Échecs répétés | Surveiller `SentinelHealth` [S18] |
| Facture qui double | Nouveau connecteur bavard | `Usage \| summarize sum(Quantity) by DataType` |
| Incident sans contexte | Entités non reliées | Compléter la règle |
| Connecteur maison arrêté | Ancienne API *HTTP Data Collector*, plus prise en charge après le 14 septembre 2026 [S7] | *Logs Ingestion API* |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Compte d'administration du cloud volé | L'attaquant désactive règles et connecteurs | Second facteur résistant à l'hameçonnage ; alerte sur ces changements |
| SIEM dans le même locataire que ce qu'il surveille | Un seul compte global suffit à tout perdre | Abonnement et comptes séparés |
| Playbook trop puissant | Une fausse alerte coupe la production | Droits minimaux, validation |
| Source muette | On croit que tout va bien | Requête 6 |
| Données personnelles sorties | Journaux chez un prestataire hors de l'Union | Région, contrat, [[Modele_de_responsabilite_partagee]] |
| Effacement au titre du RGPD | Possible dans la partie *analytics*, **pas** dans le *data lake* [S7] | Le savoir avant d'y envoyer des données |
| Dépendance à Internet | SIEM injoignable pendant une crise | Copie locale des journaux essentiels |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Rôles au plus juste ; administrateur général réservé aux urgences | Essentiel | Recommandation | [S5] |
| Rôles attribués sur le groupe de ressources | Essentiel | Recommandation | [S5] |
| Conservation portée à 90 jours au moins | Essentiel | Recommandation | [S2] |
| Alerte sur une source qui se tait | Essentiel | Avis | — |
| Santé des règles surveillée | Renforcé | Avis | [S18] |
| Passage au portail Defender préparé avant le 31 mars 2027 | Essentiel | Recommandation | [S3] |
| Actions fortes soumises à validation | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

**À VÉRIFIER :** les requêtes et l'exercice n'ont **pas été exécutés**. Sentinel demande un abonnement Azure, et l'émulateur KQL de Microsoft une licence à accepter. Tables, colonnes et codes ont été contrôlés dans la documentation ; la requête sur `Usage` et les tables sans renvoi viennent de l'usage courant.

## Exercice pratique en lab isolé
> Abonnement Azure **d'essai**, distinct de l'entreprise, sans donnée réelle. Fixer d'abord une alerte de budget. Supprimer le groupe de ressources à la fin.

`datatable` crée une petite table dans la recherche elle-même : aucun journal n'est nécessaire. À coller dans la page *Logs* de l'espace.
```kusto
let Connexions = datatable(Heure:datetime, Compte:string, Adresse:string, Resultat:string)
[
  datetime(2026-12-27 10:00:00), "alice", "203.0.113.50", "50126",
  datetime(2026-12-27 10:00:05), "bob",   "203.0.113.50", "50126",
  datetime(2026-12-27 10:00:10), "chloe", "203.0.113.50", "50126",
  datetime(2026-12-27 10:00:15), "david", "203.0.113.50", "50126",
  datetime(2026-12-27 10:00:20), "david", "203.0.113.50", "0",
  datetime(2026-12-27 10:05:00), "alice", "198.51.100.7", "50126",
  datetime(2026-12-27 10:05:20), "alice", "198.51.100.7", "0"
];
Connexions
| summarize echecs = countif(Resultat == "50126"), comptes = dcount(Compte), reussites = countif(Resultat == "0") by Adresse
| extend avis = iff(comptes >= 3 and reussites > 0, "compte probablement compromis", "à surveiller")
```
**Résultat attendu** (calculé à la main, non exécuté)

| Adresse | echecs | comptes | reussites | avis |
|---|---|---|---|---|
| 203.0.113.50 | 4 | 4 | 1 | compte probablement compromis |
| 198.51.100.7 | 1 | 1 | 1 | à surveiller |

**Questions**
1. Quel compte faut-il traiter en premier ?
2. Écrire la ligne qui liste les comptes ayant réussi depuis 203.0.113.50.
3. Pourquoi `Resultat == 0`, sans guillemets, est-il refusé ?
4. La règle tourne toutes les 5 minutes sur 1 heure. Combien de fois la même attaque peut-elle alerter ?

*Réponses :* 1. `david` : quatre comptes essayés, le sien a cédé. 2. `Connexions | where Adresse == "203.0.113.50" and Resultat == "0" | distinct Compte`. 3. La colonne est du texte ; on ne compare pas un texte à un nombre. 4. Jusqu'à douze : regrouper les alertes par entité, ou aligner période et fréquence.

## Fiches liées
- [[SIEM_et_cas_d_usage]]
- [[Journaux_du_cloud]]
- [[Identites_et_acces_dans_le_cloud]]
- [[Regles_Sigma]]
- [[Guide_Splunk]]
- [[Compte_compromis]]

## Sources
- [S1] *What is Microsoft Sentinel SIEM?*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/overview
- [S2] *Onboard Microsoft Sentinel*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/quickstart-onboard
- [S3] *Transition to the Defender portal*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/move-to-defender
- [S4] *Best practices for Microsoft Sentinel*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/best-practices
- [S5] *Roles and permissions*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/roles
- [S6] *Plan costs and billing*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/billing
- [S7] *Data connectors*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/connect-data-sources
- [S8] *Scheduled analytics rules*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/scheduled-rules-overview
- [S9] *Near-real-time rules*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/near-real-time-rules
- [S10] *Automation (SOAR)*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/automation/automation
- [S11] *Manage data retention*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/logs/data-retention-configure
- [S12] *KQL quick reference*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/kusto/query/kql-quick-reference
- [S13] *KQL best practices*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/kusto/query/best-practices
- [S14] *SigninLogs table*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/signinlogs
- [S15] *SecurityEvent table*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/securityevent
- [S16] *Syslog table*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/reference/tables/syslog
- [S17] *Microsoft Entra error codes*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/entra/identity-platform/reference-error-codes
- [S18] *Monitor analytics rule integrity*, Microsoft, version page consultée, 2026-12-27 — https://learn.microsoft.com/en-us/azure/sentinel/monitor-analytics-rule-integrity
