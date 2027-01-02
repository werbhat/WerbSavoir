---
id: SAV-08-015
titre: Journaux du cloud (AWS, Azure, Google Cloud)
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Cloud
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Working with CloudTrail event history"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html
  - titre: "Activity log in Azure Monitor"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log
  - titre: "Quotas and limits (Cloud Logging)"
    organisme: Google Cloud
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.cloud.google.com/logging/quotas
  - titre: "Logging data events"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
  - titre: "Diagnostic settings in Azure Monitor"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/data-collection/diagnostic-settings
  - titre: "Cloud Audit Logs overview"
    organisme: Google Cloud
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.cloud.google.com/logging/docs/audit
  - titre: "Disable or Modify Cloud Log (T1685.002)"
    organisme: MITRE ATT&CK
    version: "1.0"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1685/002/
  - titre: "Security best practices in AWS CloudTrail"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/best-practices-security.html
  - titre: "Validating CloudTrail log file integrity"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
  - titre: "CloudTrail Lake availability change"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake-service-availability-change.html
  - titre: "Azure Activity Log event schema"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log-schema
  - titre: "Microsoft Entra data retention"
    organisme: Microsoft
    version: "page du 2026-03-25"
    date: 2026-03-25
    url: https://learn.microsoft.com/en-us/entra/identity/monitoring-health/reference-reports-data-retention
  - titre: "CloudTrail userIdentity element"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html
  - titre: "CloudTrail record contents"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html
  - titre: "Recommandations de sécurité pour l'architecture d'un système de journalisation"
    organisme: ANSSI
    version: "2.0"
    date: 2022-01-28
    url: https://messervices.cyber.gouv.fr/guides/recommandations-de-securite-pour-larchitecture-dun-systeme-de-journalisation
  - titre: "AWS CLI, cloudtrail"
    organisme: AWS
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/
  - titre: "az monitor activity-log"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/cli/azure/monitor/activity-log?view=azure-cli-latest
  - titre: "az monitor diagnostic-settings subscription"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/cli/azure/monitor/diagnostic-settings/subscription?view=azure-cli-latest
  - titre: "gcloud logging sinks list"
    organisme: Google Cloud
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.cloud.google.com/sdk/gcloud/reference/logging/sinks/list
  - titre: "gcloud logging buckets list"
    organisme: Google Cloud
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.cloud.google.com/sdk/gcloud/reference/logging/buckets/list
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Journaux du cloud (AWS, Azure, Google Cloud)

## L'essentiel en 3 lignes
- Les journaux d'administration sont actifs d'office chez AWS, Azure et Google Cloud, mais leur durée de conservation est **courte et différente** : 90 jours, 90 jours, 400 jours [S1] [S2] [S3].
- Les journaux d'**accès aux données** (qui a lu quel fichier) sont désactivés par défaut chez les trois : sans action préalable, une fuite ne laisse pas de trace exploitable [S4] [S5] [S6].
- Les journaux doivent sortir du compte surveillé : un attaquant administrateur commence souvent par couper la journalisation (technique T1685.002) [S7].

## Fonctionnement

### Deux familles de journaux
| Famille | Exemples | Par défaut |
|---|---|---|
| **Plan de contrôle** (administration) | Créer une machine, modifier un droit, ouvrir un pare-feu | Enregistré |
| **Plan de données** (usage) | Lire un objet de stockage, appeler une fonction, lire un secret | **Non enregistré**, volumineux, facturé |

S'y ajoutent les journaux d'**identité** (connexions, échecs, authentification multifacteur), les journaux **réseau** (flux) et ceux des **applications**. Un incident dans le cloud se reconstitue presque toujours en croisant identité et plan de contrôle.

### Équivalences entre fournisseurs
| Besoin | AWS | Azure et Entra ID | Google Cloud |
|---|---|---|---|
| Actions d'administration | CloudTrail, événements de gestion | Journal d'activité | *Admin Activity* |
| Accès aux données | CloudTrail, événements de données | Journaux de ressources | *Data Access* |
| Connexions et identités | CloudTrail (`ConsoleLogin`, STS) | Journaux de connexion et d'audit Entra ID | *Admin Activity* et *Data Access* |
| Actions du fournisseur | Événements de service | Journal d'activité (*Service Health*…) | *System Event* |
| Refus dus à une politique | Champ `errorCode` | Journal concerné | *Policy Denied* |
| Export durable | Piste vers S3 | Paramètre de diagnostic | Récepteur (*sink*) |

### AWS : CloudTrail
- **Historique des événements** : 90 jours d'événements de gestion, **par région**, consultables et non modifiables, sans frais [S1]. Ce n'est pas un archivage.
- **Piste** (*trail*) : copie continue vers un compartiment S3, nécessaire pour conserver au-delà et pour choisir les types d'événements [S8]. Celles créées dans la console couvrent toutes les régions ; à vérifier pour les autres.
- **Événements de données** (`GetObject` sur S3, `Invoke` sur Lambda…) : non enregistrés par défaut, facturés [S4]. À partir du 18 janvier 2027, AWS ajoute deux types d'événements de données S3 (cycle de vie, échecs d'authentification) aux pistes qui en enregistrent déjà, ce qui peut augmenter la facture : exclure ces événements avant cette date si l'on n'en a pas besoin [S4].
- **Validation d'intégrité** : chaque heure, un fichier de condensés signé recense les fichiers livrés, et contient la signature du précédent. Une modification ou une suppression devient détectable [S9].
- **CloudTrail Lake** n'est plus ouvert aux nouveaux clients depuis le 31 mai 2026 ; les pistes ne sont pas concernées [S10].

### Azure et Entra ID
- **Journal d'activité** : opérations sur les ressources d'un abonnement, 90 jours, puis suppression [S2]. Les requêtes refusées *avant* le début de l'opération, à l'authentification ou à l'autorisation, **n'y figurent pas** [S11] : une tentative d'énumération peut donc passer inaperçue.
- **Journaux de ressources** (coffre de clés, stockage…) : non collectés sans **paramètre de diagnostic**, à créer pour chaque ressource, de préférence par une stratégie [S5].
- **Entra ID** : la durée dépend de la licence [S12].

| Journal Entra ID | Gratuit | P1 | P2 |
|---|---|---|---|
| Audit | 7 jours | 30 jours | 30 jours |
| Connexions | 7 jours | 30 jours | 30 jours |
| Connexions à risque | 7 jours | 30 jours | 90 jours |
| Activité Microsoft Graph | Non disponible | Export obligatoire | Export obligatoire |

Prendre une licence supérieure **pendant** un incident ne fait pas réapparaître les données déjà expirées [S12].

### Google Cloud : Cloud Audit Logs

**Légende** : ✅ toujours actif · ⚠️ à surveiller · ❌ à activer

| Journal | Désactivable ? | Conservation par défaut |
|---|---|---|
| *Admin Activity* | ✅ Non | 400 jours, non modifiable (compartiment `_Required`) |
| *System Event* | ✅ Non | 400 jours, non modifiable (`_Required`) |
| *Data Access* | ❌ **Désactivé** par défaut, sauf BigQuery | 30 jours (`_Default`) |
| *Policy Denied* | ⚠️ Non, mais peut être exclu du stockage | 30 jours (`_Default`) |

Pour les compartiments de projet, la durée de `_Default` se règle entre 1 et 3 650 jours [S3] [S6].

### Lire un événement CloudTrail
```json
{
  "eventTime": "2026-12-20T10:04:30Z",
  "eventSource": "cloudtrail.amazonaws.com",
  "eventName": "StopLogging",
  "awsRegion": "eu-west-3",
  "sourceIPAddress": "203.0.113.77",
  "userIdentity": { "type": "IAMUser", "arn": "arn:aws:iam::111122223333:user/svc-sauvegarde" },
  "requestParameters": { "name": "piste-principale" }
}
```
| Question | Champ |
|---|---|
| Quand ? | `eventTime`, toujours en **UTC** |
| Qui ? | `userIdentity` : `type`, `arn` ; pour un rôle, `sessionContext` indique le rôle endossé [S13] |
| Quoi ? | `eventSource` et `eventName` |
| Où ? | `awsRegion`, `requestParameters` |
| D'où ? | `sourceIPAddress`, `userAgent` (ce dernier est déclaratif, donc falsifiable) |
| Réussi ? | Absence de `errorCode` |

Lorsque la console est utilisée, l'adresse est bien celle du client ; pour un appel fait par un service AWS, on trouve un nom DNS [S14].

### L'architecture cible
```text
Comptes / abonnements / projets
        │  (export en continu, configuré au niveau de l'organisation)
        ▼
Compte d'archivage dédié ──► stockage verrouillé (versions, durée minimale, chiffrement)
        │
        └──► SIEM : corrélation, alertes, recherche
```
Trois principes :
1. **Séparer** : le compte d'archivage a ses propres administrateurs, peu nombreux [S8].
2. **Configurer au niveau de l'organisation**, pour que les nouveaux comptes soient couverts sans action.
3. **Surveiller la surveillance** : une alerte doit partir quand un journal *s'arrête*, pas seulement quand il contient un événement suspect.

### Combien de temps conserver ?
Il n'y a pas de durée unique : elle dépend des obligations de l'organisation (secteur, contrats, données personnelles), à fixer avec le service juridique. Repère technique (avis) : la durée doit dépasser le temps nécessaire pour découvrir une intrusion, souvent des mois. Quatre-vingt-dix jours sont rarement suffisants. Les journaux contiennent des données personnelles (identifiants, adresses IP) : leur conservation doit être justifiée et limitée.

## Risques et attaques
- **Journalisation coupée ou réduite** (T1685.002) : arrêt ou suppression d'une piste, passage à une seule région, retrait de la validation, changement de licence, contournement de l'audit de boîte aux lettres [S7].
- **Accès aux données non journalisés** : après le vol d'une clé, impossible de dire quels fichiers ont été lus.
- **Action dans une région inutilisée**, pour miner de la cryptomonnaie ou échapper à la surveillance.
- **Clé d'accès créée pour un autre compte** : persistance discrète, qui survit au changement de mot de passe.
- **Suppression des archives** : si l'administrateur du compte surveillé peut aussi effacer le stockage, le journal ne prouve plus rien.
- **Données expirées avant l'enquête** : 7 jours seulement pour les connexions d'un annuaire Entra ID gratuit.
- **Secret écrit dans un journal** par une application : le journal devient une cible.

### Événements à surveiller en priorité
| Signal | AWS | Pourquoi |
|---|---|---|
| Journalisation modifiée | `StopLogging`, `DeleteTrail`, `UpdateTrail`, `PutEventSelectors` | Effacement des traces |
| Compte racine utilisé | `userIdentity.type` = `Root` | Ne devrait presque jamais arriver |
| Console sans second facteur | `ConsoleLogin` avec `MFAUsed` = `No` | Mot de passe volé |
| Nouvelle clé ou nouveau compte | `CreateAccessKey`, `CreateUser`, `CreateLoginProfile` | Persistance |
| Droits augmentés | `AttachUserPolicy`, `PutUserPolicy`, `AttachRolePolicy`, `UpdateAssumeRolePolicy` | Élévation de privilèges |
| Rafale de refus | `errorCode` = `AccessDenied` | Clé volée, énumération |
| Région inhabituelle | `awsRegion` hors de la liste prévue | Ressources cachées |

Chez les autres fournisseurs, MITRE cite par exemple la modification d'un récepteur Google Cloud (`UpdateSink`) et la commande `Set-MailboxAuditBypassAssociation` de Microsoft 365 [S7].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Export continu des journaux d'administration vers un stockage durable | Essentiel | Recommandation | [S8] [S2] |
| Couverture de toutes les régions et de tous les comptes | Essentiel | Recommandation | [S8] |
| Journaux de connexion exportés, surtout avec une licence Entra ID gratuite | Essentiel | Avis | [S12] |
| Centralisation dans un compte d'archivage séparé, accès restreint | Renforcé | Recommandation | [S8] |
| Journaux d'accès aux données activés sur les stockages sensibles et les coffres de secrets | Renforcé | Avis | [S4] [S5] [S6] |
| Validation d'intégrité des fichiers CloudTrail | Renforcé | Recommandation | [S8] [S9] |
| Droit de modifier la journalisation réservé à très peu de comptes | Essentiel | Recommandation | [S8] [S7] |
| Suppression protégée par un second facteur (*MFA delete*) sur le compartiment | Renforcé | Recommandation | [S8] |
| Stockage non modifiable pour les archives | Renforcé | Recommandation | [S5] |
| Alerte immédiate sur l'arrêt ou la modification d'un journal | Essentiel | Avis | — |
| Chiffrement des journaux avec une clé gérée par le client | Élevé | Recommandation | [S8] |
| Principes généraux : horodatage, centralisation, protection des journaux | Essentiel | Recommandation | [S15] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir. « MFA delete » ne peut pas être combiné avec les règles de cycle de vie du compartiment [S8] : prévoir une autre méthode de purge.*

### Commandes de contrôle
Elles sont en lecture seule. **Elles n'ont pas été exécutées ici**, faute de compte cloud de test ; leur syntaxe a été contrôlée dans la documentation de chaque fournisseur [S16] [S17] [S18] [S19] [S20].

```bash
# AWS : pistes existantes, état, événements récents
aws cloudtrail describe-trails
aws cloudtrail get-trail-status --name <piste>
aws cloudtrail lookup-events --lookup-attributes AttributeKey=EventName,AttributeValue=StopLogging
# Azure : activité récente et export de l'abonnement
az monitor activity-log list --offset 7d
az monitor diagnostic-settings subscription list
# Google Cloud : récepteurs et compartiments
gcloud logging sinks list
gcloud logging buckets list
```

## Exercice pratique en lab isolé
> Lab isolé uniquement, sans compte cloud : les événements sont fabriqués, au format de CloudTrail. Les adresses viennent des plages réservées à la documentation. Paquet : Python 3.

Exercice testé le 27/12/2026. Il fabrique quatre fichiers de journaux et une **chaîne de condensés**, puis cherche les anomalies. La chaîne reprend l'idée de la validation de CloudTrail, en simplifié : il n'y a pas de signature.

**1. Fabriquer les journaux** : `generer.py`

```python
import json, hashlib
R = "arn:aws:iam::111122223333:"
def ev(h, nom, src, qui, ip, region="eu-west-3", type_="IAMUser", erreur=None, **plus):
    e = {"eventVersion": "1.11", "eventTime": f"2026-12-20T{h}Z", "eventSource": src + ".amazonaws.com",
         "eventName": nom, "awsRegion": region, "sourceIPAddress": ip,
         "userIdentity": {"type": type_, "arn": R + qui, "accountId": "111122223333"},
         "recipientAccountId": "111122223333"}
    if erreur: e["errorCode"] = erreur
    e.update(plus); return e
A, B = "192.0.2.10", "203.0.113.77"      # plages de documentation (RFC 5737)
lots = {
 "h08.json": [ev("08:02:11", "ConsoleLogin", "signin", "user/alice", A, additionalEventData={"MFAUsed": "Yes"}, responseElements={"ConsoleLogin": "Success"}),
              ev("08:05:40", "DescribeInstances", "ec2", "user/alice", A)],
 "h09.json": [ev(f"09:1{i}:00", n, s, "user/svc-sauvegarde", B, erreur="AccessDenied") for i, (n, s) in enumerate([("ListUsers", "iam"), ("ListRoles", "iam"), ("GetAccountSummary", "iam"), ("ListSecrets", "secretsmanager"), ("DescribeInstances", "ec2")])]
           + [ev("09:20:00", "ListBuckets", "s3", "user/svc-sauvegarde", B)],
 "h10.json": [ev("10:01:00", "CreateAccessKey", "iam", "user/svc-sauvegarde", B, "us-east-1", requestParameters={"userName": "alice"}),
              ev("10:03:00", "AttachUserPolicy", "iam", "user/svc-sauvegarde", B, "us-east-1", requestParameters={"userName": "svc-sauvegarde", "policyArn": "arn:aws:iam::aws:policy/AdministratorAccess"}),
              ev("10:04:30", "StopLogging", "cloudtrail", "user/svc-sauvegarde", B, requestParameters={"name": "piste-principale"}),
              ev("10:06:00", "RunInstances", "ec2", "user/svc-sauvegarde", B, "ap-southeast-2")],
 "h11.json": [ev("11:30:00", "ConsoleLogin", "signin", "root", B, "us-east-1", type_="Root", additionalEventData={"MFAUsed": "No"}, responseElements={"ConsoleLogin": "Success"})],
}
prec = "0" * 64
with open("condenses.txt", "w") as c:
    for nom, evs in lots.items():
        open(nom, "w", encoding="utf-8", newline="\n").write(json.dumps({"Records": evs}, indent=1))
        h = hashlib.sha256(open(nom, "rb").read()).hexdigest()
        prec = hashlib.sha256((prec + h).encode()).hexdigest()
        c.write(f"{nom} {h} {prec}\n")
print(sum(map(len, lots.values())), "événements dans", len(lots), "fichiers")
```

**2. Contrôler et analyser** : `analyser.py`

```python
import json, hashlib, collections, pathlib
REGIONS = {"eu-west-3", "us-east-1"}                       # us-east-1 : services globaux
JOURNAL = {"StopLogging", "DeleteTrail", "UpdateTrail", "PutEventSelectors", "DeleteFlowLogs", "DeleteDetector"}
DROITS = {"CreateAccessKey", "CreateUser", "AttachUserPolicy", "PutUserPolicy", "AttachRolePolicy", "UpdateAssumeRolePolicy", "CreateLoginProfile"}
prec = "0" * 64; attendus = []
for l in open("condenses.txt"):
    nom, h, chaine = l.split(); attendus.append(nom); p = pathlib.Path(nom)
    r = hashlib.sha256(p.read_bytes()).hexdigest() if p.exists() else None
    prec = hashlib.sha256((prec + (r or "")).encode()).hexdigest()
    print(f"{nom}  {'ABSENT' if r is None else 'intact' if r == h else 'MODIFIÉ'}  chaîne {'ok' if prec == chaine else 'ROMPUE'}")
evs = sorted((e for n in attendus if pathlib.Path(n).exists() for e in json.load(open(n, encoding="utf-8"))["Records"]), key=lambda e: e["eventTime"])
refus = collections.Counter()
def alerte(niv, e, txt): print(f"[{niv}] {e['eventTime'][11:19]} {e['userIdentity']['arn'].split(':')[-1]:<20} {e['sourceIPAddress']:<13} {txt}")
for e in evs:
    n, u = e["eventName"], e["userIdentity"]
    if u["type"] == "Root": alerte("HAUT ", e, f"{n} par le compte racine")
    if n == "ConsoleLogin" and e.get("additionalEventData", {}).get("MFAUsed") == "No": alerte("HAUT ", e, "connexion console sans MFA")
    if n in JOURNAL: alerte("HAUT ", e, f"{n} : atteinte à la journalisation")
    if n in DROITS: alerte("MOYEN", e, f"{n} {e.get('requestParameters', {})}")
    if e["awsRegion"] not in REGIONS: alerte("MOYEN", e, f"{n} dans une région non utilisée ({e['awsRegion']})")
    if e.get("errorCode") == "AccessDenied":
        refus[u["arn"]] += 1
        if refus[u["arn"]] == 5: alerte("MOYEN", e, "5 refus d'accès : énumération probable")
```

**3. Lancer.**

```bash
python generer.py && python analyser.py
```
```text
13 événements dans 4 fichiers
h08.json  intact  chaîne ok
h09.json  intact  chaîne ok
h10.json  intact  chaîne ok
h11.json  intact  chaîne ok
[MOYEN] 09:14:00 user/svc-sauvegarde  203.0.113.77  5 refus d'accès : énumération probable
[MOYEN] 10:01:00 user/svc-sauvegarde  203.0.113.77  CreateAccessKey {'userName': 'alice'}
[MOYEN] 10:03:00 user/svc-sauvegarde  203.0.113.77  AttachUserPolicy {'userName': 'svc-sauvegarde', 'policyArn': 'arn:aws:iam::aws:policy/AdministratorAccess'}
[HAUT ] 10:04:30 user/svc-sauvegarde  203.0.113.77  StopLogging : atteinte à la journalisation
[MOYEN] 10:06:00 user/svc-sauvegarde  203.0.113.77  RunInstances dans une région non utilisée (ap-southeast-2)
[HAUT ] 11:30:00 root                 203.0.113.77  ConsoleLogin par le compte racine
[HAUT ] 11:30:00 root                 203.0.113.77  connexion console sans MFA
```

**4. Lire l'histoire.** La clé du compte `svc-sauvegarde` est volée. L'attaquant tâtonne (cinq refus), crée une clé pour `alice`, se donne tous les droits, arrête la piste, lance des machines dans une autre région, puis se connecte en compte racine depuis la même adresse. Prise séparément, l'alerte « moyenne » de 09:14 est la seule qui aurait permis d'agir **avant** les dégâts.

*Dans la réalité, après `StopLogging`, les fichiers suivants ne seraient plus livrés par cette piste ; il resterait l'historique de 90 jours. Ils sont conservés ici pour l'exercice.*

**5. Falsifier un journal, puis en supprimer un.**

```bash
sed -i 's/StopLogging/ListTrails/' h10.json && python analyser.py | head -4
rm h11.json && python analyser.py | head -4
```
```text
h08.json  intact  chaîne ok
h09.json  intact  chaîne ok
h10.json  MODIFIÉ  chaîne ROMPUE
h11.json  ABSENT  chaîne ROMPUE
```
L'alerte `StopLogging` a disparu, mais la falsification se voit. Ici, un attaquant qui peut réécrire `condenses.txt` efface aussi cette preuve : c'est la raison d'être de la **signature** des condensés par AWS et du **compte d'archivage séparé**.

Question : une clé de lecture sur un stockage de fichiers clients a fuité il y a deux mois. Quels journaux faut-il pour savoir ce qui a été lu, et étaient-ils actifs ? *(Les événements de données ; non, sauf décision prise avant l'incident.)*

## Fiches liées
- [[Compte_compromis]]
- [[Identites_et_acces_dans_le_cloud]]
- [[Modele_de_responsabilite_partagee]]
- [[Journalisation_et_centralisation]]
- [[SIEM_et_cas_d_usage]]
- [[Kubernetes_durcissement_du_cluster]]
- [[Guide_Microsoft_Sentinel]]

## Sources
- [S1] *Working with CloudTrail event history*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/view-cloudtrail-events.html
- [S2] *Activity log in Azure Monitor*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log
- [S3] *Quotas and limits (Cloud Logging)*, Google Cloud, version consultée le 2026-12-27, 2026-12-27 — https://docs.cloud.google.com/logging/quotas
- [S4] *Logging data events*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/logging-data-events-with-cloudtrail.html
- [S5] *Diagnostic settings in Azure Monitor*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/data-collection/diagnostic-settings
- [S6] *Cloud Audit Logs overview*, Google Cloud, version consultée le 2026-12-27, 2026-12-27 — https://docs.cloud.google.com/logging/docs/audit
- [S7] *Disable or Modify Cloud Log (T1685.002)*, MITRE ATT&CK, version 1.0, 2026-05-12 — https://attack.mitre.org/techniques/T1685/002/
- [S8] *Security best practices in AWS CloudTrail*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/best-practices-security.html
- [S9] *Validating CloudTrail log file integrity*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-log-file-validation-intro.html
- [S10] *CloudTrail Lake availability change*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-lake-service-availability-change.html
- [S11] *Azure Activity Log event schema*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/azure/azure-monitor/fundamentals/activity-log-schema
- [S12] *Microsoft Entra data retention*, Microsoft, version page du 2026-03-25, 2026-03-25 — https://learn.microsoft.com/en-us/entra/identity/monitoring-health/reference-reports-data-retention
- [S13] *CloudTrail userIdentity element*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-user-identity.html
- [S14] *CloudTrail record contents*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html
- [S15] *Recommandations de sécurité pour l'architecture d'un système de journalisation*, ANSSI, version 2.0, 2022-01-28 — https://messervices.cyber.gouv.fr/guides/recommandations-de-securite-pour-larchitecture-dun-systeme-de-journalisation
- [S16] *AWS CLI, cloudtrail*, AWS, version consultée le 2026-12-27, 2026-12-27 — https://docs.aws.amazon.com/cli/latest/reference/cloudtrail/
- [S17] *az monitor activity-log*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/cli/azure/monitor/activity-log?view=azure-cli-latest
- [S18] *az monitor diagnostic-settings subscription*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/cli/azure/monitor/diagnostic-settings/subscription?view=azure-cli-latest
- [S19] *gcloud logging sinks list*, Google Cloud, version consultée le 2026-12-27, 2026-12-27 — https://docs.cloud.google.com/sdk/gcloud/reference/logging/sinks/list
- [S20] *gcloud logging buckets list*, Google Cloud, version consultée le 2026-12-27, 2026-12-27 — https://docs.cloud.google.com/sdk/gcloud/reference/logging/buckets/list
