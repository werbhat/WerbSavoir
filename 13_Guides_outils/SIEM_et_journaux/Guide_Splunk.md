---
id: SAV-13-009
titre: "Splunk - guide et aide-mémoire SPL"
domaine: 13_Guides_outils
sous_domaine: SIEM_et_journaux
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "Quick tips for optimization"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/search/search-manual/10.0/optimizing-searches/quick-tips-for-optimization
  - titre: "stats"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/stats
  - titre: "tstats"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/tstats
  - titre: "rex"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/rex
  - titre: "timechart"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/timechart
  - titre: "Specify time modifiers in your search"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/search/search-manual/10.0/specify-time-ranges/specify-time-modifiers-in-your-search
  - titre: "lookup"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/lookup
  - titre: "transaction"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/transaction
  - titre: "About Splunk Free"
    organisme: Splunk
    version: "10.0"
    date: 2026-12-26
    url: https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Splunk : guide et aide-mémoire SPL

## L'essentiel en 3 lignes
- Splunk indexe des journaux et les interroge avec le langage **SPL** : une recherche, puis des étapes séparées par `|`.
- La règle d'or : **réduire tôt** — période, index, type de source, puis valeurs — et calculer ensuite [S1].
- L'édition gratuite indexe 500 Mo par jour, **sans alertes ni authentification** [S9] : pour apprendre, pas pour surveiller.

## Fonctionnement
### Vocabulaire
| Terme | Sens |
|---|---|
| Forwarder | Agent qui envoie les journaux |
| Indexer | Stocke et cherche |
| Search head | Écran et recherches |
| `index` | Espace de stockage, avec ses droits et sa durée |
| `sourcetype` | Format des données : il décide des champs extraits |
| `host`, `source` | Machine et fichier d'origine |

### Anatomie d'une recherche
```spl
index=windows sourcetype=XmlWinEventLog EventCode=4625 earliest=-24h
| stats count AS echecs, dc(TargetUserName) AS comptes BY IpAddress
| where echecs > 20
| sort - echecs
└─ filtre d'abord ──────┘ puis calcul, puis présentation
```

## Aide-mémoire SPL
### Filtrer
| Écriture | Sens |
|---|---|
| `user=alice action=failure` | ET implicite |
| `(user=admin OR user=root)` | OU : en majuscules |
| `user IN (admin, root)` | Même chose, plus court |
| `NOT user=sonde` | Sauf ; **garde aussi** les événements sans champ `user` |
| `user!=sonde` | Différent ; **exclut** les événements sans champ `user` |
| `"connexion refusée"` | Texte exact |
| `TERM(192.0.2.50)` | Adresse cherchée comme un seul mot : plus rapide [S1] |
| `earliest=-7d@d latest=@d` | Les 7 derniers jours entiers [S6] |

### Transformer
| Commande | Effet |
|---|---|
| `fields host, user` | Garder ces champs : **accélère** la suite [S1] |
| `table _time, user, src` | Tableau |
| `rename src AS adresse` | Renommer |
| `eval go = bytes/1024/1024/1024` | Calculer |
| `eval etat = if(count>10,"alerte","ok")` | Condition |
| `where count > 10` | Filtrer sur un résultat |
| `rex field=_raw "compte=(?<compte>\S+)"` | Extraire un champ [S4] |
| `lookup inventaire ip AS src OUTPUT service` | Enrichir depuis un tableau [S7] |
| `dedup user` | Une ligne par valeur |
| `fillnull value=0` | Remplacer les vides |

### Compter
| Commande | Effet |
|---|---|
| `stats count BY user` | Nombre par compte [S2] |
| `stats dc(user) AS comptes BY src` | Valeurs **distinctes** |
| `stats values(user), earliest(_time), latest(_time) BY src` | Liste, première et dernière fois |
| `timechart span=1h count BY action` | Courbe dans le temps [S5] |
| `top limit=10 url` / `rare url` | Les plus et les moins fréquents |
| `eventstats avg(count) AS moy` | Ajoute la moyenne à chaque ligne |
| `streamstats count BY user` | Compteur au fil de l'eau |
| `tstats count WHERE index=windows BY host` | Compte sur les champs indexés, **très rapide** [S3] |

## Requêtes de détection commentées
Les noms d'index et de champs dépendent de votre installation.

**Échecs répétés puis réussite, depuis la même adresse**
```spl
index=windows (EventCode=4625 OR EventCode=4624) earliest=-1h
| stats count(eval(EventCode=4625)) AS echecs, count(eval(EventCode=4624)) AS succes, values(TargetUserName) AS comptes BY IpAddress
| where echecs >= 10 AND succes >= 1
```
**Pulvérisation : peu d'essais, beaucoup de comptes**
```spl
index=windows EventCode=4625 earliest=-1h
| stats dc(TargetUserName) AS comptes, count BY IpAddress
| where comptes >= 10
```
**Nouveau compte ajouté à un groupe sensible**
```spl
index=windows EventCode IN (4728, 4732, 4756) earliest=-24h
| table _time, host, SubjectUserName, MemberName, TargetUserName
```
**Machine devenue muette**
```spl
| tstats latest(_time) AS dernier WHERE index=* BY host
| eval heures = round((now()-dernier)/3600, 1)
| where heures > 24
| sort - heures
```
**Volume sortant inhabituel, comparé à la moyenne de la machine**
```spl
index=proxy earliest=-7d
| bin _time span=1h
| stats sum(bytes_out) AS octets BY _time, src
| eventstats avg(octets) AS moy, stdev(octets) AS ecart BY src
| where octets > moy + 3*ecart
```

### Accélérer une recherche
1. Réduire la période.
2. Nommer l'index et le `sourcetype`.
3. Mettre les couples `champ=valeur` **avant le premier `|`** [S1].
4. Éviter `*` en début de mot et les longs `NOT` ou `OR` [S1].
5. Préférer `stats` à `transaction`, plus coûteuse (avis) ; garder [S8] pour les cas où l'ordre des événements compte.
6. `tstats` pour un simple comptage.

### De la recherche à l'alerte
| Réglage | Conseil |
|---|---|
| Période | Légèrement plus longue que l'intervalle, pour ne rien manquer en cas de retard |
| Retard d'arrivée | `earliest=-20m latest=-5m` toutes les 15 minutes |
| Limitation | Une alerte par adresse et par heure |
| Texte | Que faire, qui prévenir |

### Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Aucun champ extrait | Mauvais `sourcetype` | Corriger à la collecte |
| `or` en minuscules sans effet | Lu comme un mot | `OR` |
| `where user=alice` ne trouve rien | `where` compare deux **champs** | `where user="alice"` |
| Résultats absents après `stats` | Les autres champs disparaissent | Les ajouter à `BY` ou `values()` |
| Événements « dans le futur » | Fuseau mal lu | Réglage du `sourcetype` |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Compte administrateur partagé | Aucune trace de qui a cherché quoi | Comptes nominatifs, authentification centrale |
| Accès à tous les index | Données personnelles lisibles par tous | Droits par index |
| Dépassement de licence | Avertissements, données à trier dans l'urgence | Suivre le volume par source |
| Applications tierces | Code exécuté sur le serveur | Source connue, mises à jour |
| Édition gratuite en production | Ni compte, ni alerte [S9] | Licence adaptée ou autre outil |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Édition gratuite réservée à l'apprentissage | Essentiel | Recommandation | [S9] |
| Comptes nominatifs et droits par index | Essentiel | Avis | — |
| Recherches bornées en période et en index | Essentiel | Recommandation | [S1] |
| Alerte sur les machines devenues muettes | Renforcé | Avis | — |
| Volume quotidien suivi par source | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine de test où **vous** avez installé Splunk et accepté sa licence.

**À VÉRIFIER : cet exercice et les requêtes de la fiche n'ont pas été exécutés** (l'installation demande d'accepter une licence commerciale). Résultats attendus calculés à la main.

Aucun journal n'est nécessaire : `makeresults` fabrique les données. Coller dans *Search* :
```spl
| makeresults count=30
| streamstats count AS n
| eval src=if(n<=24,"192.0.2.50","10.0.0.5"), user=mvindex(split("admin,root,alice",","), n%3), action=if(n<=22 OR n=30,"failure","success")
| stats count(eval(action="failure")) AS echecs, count(eval(action="success")) AS succes, dc(user) AS comptes BY src
| where echecs >= 10 AND succes >= 1
```
**Résultat attendu** : une ligne, `192.0.2.50`, 22 échecs, 2 succès, 3 comptes.

**Questions**
1. Pourquoi `10.0.0.5` n'apparaît-elle pas ?
2. Remplacer la dernière ligne par `where comptes >= 3` : que voit-on ?

*Réponses :* 1. Elle n'a qu'un échec, pour cinq succès. 2. Les deux adresses : le seuil est trop bas, un poste partagé suffirait à déclencher.

## Fiches liées
- [[SIEM_et_cas_d_usage]]
- [[Journaux_d_evenements_Windows]]
- [[Guide_Elastic_et_Kibana]]
- [[Guide_Wazuh]]
- [[MITRE_ATT_CK]]
- [[Guide_Microsoft_Sentinel]]

## Sources
- [S1] *Quick tips for optimization*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/search/search-manual/10.0/optimizing-searches/quick-tips-for-optimization
- [S2] *stats*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/stats
- [S3] *tstats*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/tstats
- [S4] *rex*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/rex
- [S5] *timechart*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/timechart
- [S6] *Specify time modifiers in your search*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/search/search-manual/10.0/specify-time-ranges/specify-time-modifiers-in-your-search
- [S7] *lookup*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/lookup
- [S8] *transaction*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/spl-search-reference/10.0/search-commands/transaction
- [S9] *About Splunk Free*, Splunk, version 10.0, 2026-12-26 — https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/10.0/configure-splunk-licenses/about-splunk-free
