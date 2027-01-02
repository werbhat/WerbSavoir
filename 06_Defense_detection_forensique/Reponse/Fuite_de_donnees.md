---
id: SAV-06-014
titre: Fuite de données - mesurer, notifier, informer
domaine: 06_Defense_detection_forensique
sous_domaine: Reponse
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Règlement général sur la protection des données, chapitre IV (articles 33 et 34)"
    organisme: CNIL (texte du règlement (UE) 2016/679)
    version: "règlement (UE) 2016/679"
    date: 2016-04-27
    url: https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4
  - titre: "Notifier une violation de données personnelles"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles
  - titre: "Guidelines 9/2022 on personal data breach notification under GDPR"
    organisme: CEPD (EDPB)
    version: "2.0"
    date: 2023-03-28
    url: https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf
  - titre: "Exfiltration Over Web Service (T1567)"
    organisme: MITRE ATT&CK
    version: "1.5"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1567/
  - titre: "Exfiltration Over Alternative Protocol (T1048)"
    organisme: MITRE ATT&CK
    version: "1.6"
    date: 2026-09-03
    url: https://attack.mitre.org/techniques/T1048/
  - titre: "Data from Cloud Storage (T1530)"
    organisme: MITRE ATT&CK
    version: "2.2"
    date: 2026-11-03
    url: https://attack.mitre.org/techniques/T1530/
  - titre: "Email Collection - Email Forwarding Rule (T1114.003)"
    organisme: MITRE ATT&CK
    version: "1.4"
    date: 2026-11-03
    url: https://attack.mitre.org/techniques/T1114/003/
  - titre: "Archive Collected Data (T1560)"
    organisme: MITRE ATT&CK
    version: "1.0"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1560/
  - titre: "Les bons réflexes en cas d'intrusion sur un système d'information"
    organisme: CERT-FR (ANSSI)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cert.ssi.gouv.fr/les-bons-reflexes-en-cas-dintrusion-sur-un-systeme-dinformation/
  - titre: "Violation ou fuite de données personnelles, que faire ?"
    organisme: Cybermalveillance.gouv.fr
    version: "mise à jour du 2026-12-18"
    date: 2026-12-18
    url: https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles
  - titre: "#StopRansomware Guide"
    organisme: CISA
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cisa.gov/stopransomware/ransomware-guide
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Fuite de données : mesurer, notifier, informer

## L'essentiel en 3 lignes
- Trois questions guident tout : **quelles données**, **combien de personnes**, **sont-elles vraiment sorties** ?
- Si un risque existe pour les personnes, notifier la CNIL **dans les 72 heures si possible** après en avoir pris connaissance ; si le risque est **élevé**, prévenir aussi les personnes [S1].
- On n'attend pas de tout savoir : la notification peut être **complétée ensuite** [S1] [S2].

> Cette fiche explique la démarche technique et le cadre. Elle ne remplace pas l'avis du délégué à la protection des données (DPO) ou d'un juriste.

## Fonctionnement
### De quoi parle-t-on ?
Au sens du RGPD, une **violation de données personnelles** ne se limite pas au vol. Le Comité européen de la protection des données (CEPD) distingue trois atteintes, qui peuvent se cumuler [S3] :

| Atteinte | Exemple |
|---|---|
| Confidentialité | Fichier de clients copié, courriel envoyé à la mauvaise liste |
| Intégrité | Données modifiées sans autorisation |
| Disponibilité | Seule copie chiffrée par un rançongiciel, support perdu |

Une fuite peut aussi porter sur des données **non personnelles** (plans, code, contrats). Le RGPD ne s'applique alors pas, mais d'autres engagements le peuvent : contrat, secret des affaires, [[Directive_NIS2]].

### Par où sortent les données
| Voie | Technique ATT&CK | Où la voir |
|---|---|---|
| Service web : stockage en ligne, dépôt de code | T1567 [S4] | Proxy, DNS, passerelle cloud |
| Protocole différent du canal de commande : SFTP, DNS… | T1048 [S5] | Pare-feu, flux réseau |
| Stockage cloud mal protégé | T1530 [S6] | Journaux d'accès aux objets |
| Règle de transfert de messagerie | T1114.003 [S7] | Audit de la messagerie |
| Erreur humaine, matériel perdu | sans objet | Signalement |

Avant l'envoi, les données sont souvent **regroupées et compressées** (T1560) : une grosse archive créée dans un dossier temporaire est un bon indice [S8].

### Étape 1, arrêter la fuite sans effacer les traces
1. Couper la **voie** : règle de pare-feu, clé d'accès révoquée, partage public fermé, compte bloqué ([[Compte_compromis]]).
2. Copier les **journaux** avant qu'ils ne tournent, et allonger leur durée de conservation [S9].
3. Noter l'heure exacte de chaque constat dans la main courante.
4. Pour un fichier publié par erreur : le retirer, puis demander le retrait des **copies** dans les moteurs de recherche et les caches.
5. Pour un courriel envoyé au mauvais destinataire : demander la suppression **et une confirmation écrite**. Elle réduit le risque, elle ne l'annule pas.

### Étape 2, établir ce qui est sorti
Raisonner par niveau de certitude, et l'écrire :

| Niveau | Preuve | Formulation honnête |
|---|---|---|
| Accès possible | Le compte avait les droits | « Les données étaient accessibles » |
| Accès constaté | Journal de lecture du fichier | « Les données ont été consultées » |
| Sortie constatée | Volume sortant cohérent, destination identifiée | « Les données ont été copiées à l'extérieur » |
| Publication | Échantillon vérifié | « Les données sont diffusées » |

**L'absence de journal n'est pas une preuve d'absence de fuite.** Si l'accès en lecture n'est pas journalisé, il faut raisonner sur ce qui était accessible.

Ne pas télécharger soi-même les données publiées par un attaquant sans avis juridique : passer par le prestataire ou les enquêteurs (avis).

### Étape 3, évaluer le risque pour les personnes
Le risque se mesure **pour les personnes concernées**, pas pour l'organisation. Critères du CEPD [S3] :

- type de violation ;
- nature, sensibilité et volume des données ;
- facilité d'identifier les personnes ;
- gravité des conséquences : usurpation d'identité, perte financière, atteinte à la réputation ;
- caractéristiques des personnes, par exemple des enfants ;
- caractéristiques du responsable du traitement, par exemple un établissement de santé ;
- nombre de personnes.

Les données combinées aggravent le risque : santé, pièces d'identité et données bancaires sont nuisibles séparément, et permettent ensemble une usurpation d'identité [S3].

Exemples tirés des lignes directrices [S3] :

**Légende** : ✅ à prévenir · ⚠️ selon le cas · ❌ pas obligatoire

| Cas | Autorité | Personnes |
|---|---|---|
| Sauvegarde **chiffrée** sur clé USB volée, clé de chiffrement intacte, autre copie disponible | ❌ Non | ❌ Non |
| Coupure de courant de quelques minutes dans un centre d'appels | ❌ Non, mais à inscrire au registre | ❌ Non |
| Identifiants, mots de passe et historique d'achats publiés | ✅ Oui | ✅ Oui |
| Dossiers médicaux indisponibles 30 heures dans un hôpital | ✅ Oui | ✅ Oui |
| Données d'étudiants envoyées à une liste de plus de 1 000 destinataires | ✅ Oui | ⚠️ Selon les données et les conséquences |

### Étape 4, décider et notifier
```text
Violation constatée
 ├─ toujours ................................ inscription au registre interne (art. 33.5)
 ├─ risque pour les personnes ? ── non ──► rien d'autre, garder la justification écrite
 │            └── oui ──► CNIL, 72 h si possible (art. 33.1)
 └─ risque ÉLEVÉ ? ── oui ──► informer aussi les personnes (art. 34)
              └── sauf données incompréhensibles (chiffrées), risque écarté par des mesures
                  ultérieures, ou effort disproportionné ► communication publique
```

**Quand le délai commence-t-il ?** Quand le responsable a un **degré raisonnable de certitude** qu'un incident a compromis des données personnelles. Une courte enquête pour vérifier l'alerte est admise [S3]. Écrire l'heure de cette certitude, et ce qui l'a fondée.

**Le week-end compte** dans le calcul proposé ici, qui additionne 72 heures consécutives. Le CEPD renvoie, pour le calcul des délais, au règlement n° 1182/71 [S3], qui n'a pas été étudié dans cette fiche : retenir la date la plus proche est le choix prudent (avis).

**Contenu minimal** de la notification [S1] :

1. nature de la violation ; si possible, catégories et nombre approximatif de personnes et d'enregistrements ;
2. nom et coordonnées du DPO ou d'un autre contact ;
3. conséquences probables ;
4. mesures prises ou proposées.

Elle se fait par le téléservice de la CNIL. Si tout n'est pas connu, envoyer une notification **initiale**, puis la compléter [S2]. Au-delà de 72 heures, notifier quand même, en expliquant le retard [S1].

**Sous-traitant** : il prévient le responsable du traitement dans les meilleurs délais, sans évaluer lui-même le risque. En principe, le responsable est réputé « avoir connaissance » dès qu'il est prévenu [S1] [S3]. Prévoir le délai et le contact dans le contrat.

### Étape 5, informer les personnes
Le message doit être rédigé en termes **clairs et simples**, avec la nature de la violation, un contact, les conséquences probables et les mesures prises [S1]. Ce qui aide vraiment les personnes, selon les données touchées :

| Donnée | Conseil à donner |
|---|---|
| Mot de passe | Le changer sur le service **et partout où il est réutilisé**, activer la double authentification [S10] |
| IBAN | Prévenir sa banque, surveiller les prélèvements, demander une liste blanche de créanciers [S10] |
| Courriel, téléphone | Se méfier des messages et des faux conseillers qui citent des informations exactes [S10] |
| Pièce d'identité | Conserver les preuves et déposer plainte en cas d'usage frauduleux [S10] |

À éviter : « aucune preuve d'utilisation frauduleuse » quand on n'a pas cherché, le jargon, un lien de connexion dans le message (il ressemblerait à un hameçonnage), l'annonce noyée dans une lettre commerciale.

### Étape 6, tenir le registre
Le registre concerne **toutes** les violations, même non notifiées : faits, effets, mesures. Il permet à l'autorité de contrôler le respect de l'obligation [S1]. Modèle de ligne :

```text
N°            : 2026-007
Constat       : 18/12/2026 17:30, alerte de volume sortant, confirmée par les journaux
Faits         : copie de 3 fichiers depuis SRV-FIC vers un dépôt externe, compte svc-sauv
Données       : identité, IBAN, salaire, courriel, santé
Personnes     : 5 371 au maximum, avant dédoublonnage
Risque        : élevé (santé, données bancaires)
Décision      : CNIL notifiée le 19/12 à 11:00 ; personnes informées le 21/12
Mesures       : compte bloqué, destination bloquée, secret renouvelé, règle de détection ajoutée
Justification : lien vers l'analyse, décideur, avis du DPO
```

## Risques et attaques
| Erreur | Conséquence |
|---|---|
| Attendre la fin de l'enquête pour notifier | Délai dépassé sans raison valable |
| Confondre « pas de trace » et « pas de fuite » | Personnes non prévenues |
| Oublier l'indisponibilité | Violation non déclarée, par exemple après un rançongiciel |
| Annoncer un nombre exact trop tôt | Communication à corriger publiquement |
| Croire que le chiffrement protège toujours | Sans effet si la clé ou le compte autorisé ont été volés |
| Supprimer les journaux en « nettoyant » | Étendue impossible à établir |
| Négliger la suite | Les données servent à des hameçonnages crédibles [S10] |

La fuite accompagne souvent un rançongiciel : les données sont copiées **avant** le chiffrement pour ajouter un chantage à la publication [S11].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Notifier l'autorité sous 72 heures si possible, sauf absence de risque | Essentiel | Norme | [S1] |
| Informer les personnes en cas de risque élevé | Essentiel | Norme | [S1] |
| Documenter toute violation, notifiée ou non | Essentiel | Norme | [S1] |
| Sous-traitant : prévenir le responsable dans les meilleurs délais | Essentiel | Norme | [S1] |
| Disposer d'une procédure interne de détection et de traitement des violations | Essentiel | Recommandation | [S3] |
| Chiffrer les données exposées au vol, et protéger la clé à part | Renforcé | Avis | WerbSavoir |
| Journaliser les lectures sur les dossiers sensibles | Renforcé | Avis | WerbSavoir |
| Alerter sur les volumes sortants inhabituels, serveur par serveur | Renforcé | Avis | WerbSavoir |
| N'autoriser les serveurs à sortir que vers des destinations connues | Renforcé | Avis | WerbSavoir |
| Tenir une cartographie « dossier, données, nombre de personnes » | Renforcé | Avis | WerbSavoir |
| Placer des fichiers leurres surveillés dans les dossiers sensibles | Élevé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Journaux fabriqués par un script, aucune donnée réelle.

Objectif : établir l'étendue d'une fuite à partir du proxy et du serveur de fichiers, puis calculer l'échéance.

1. Créez `prepare.py`, puis lancez `python prepare.py` :

```python
import csv, random
random.seed(7); L = []
for j in range(8, 16):
    for poste in ("PC-11", "PC-12", "PC-13", "SRV-FIC"):
        for _ in range(12): L.append([f"2026-12-{j:02}T{random.randint(8,17):02}:{random.randint(0,59):02}:00", poste, random.choice(["intranet.example.org", "maj.example.com", "actu.example.com"]), random.randint(500, 90000)])
for k in range(9): L.append([f"2026-12-14T02:{10+4*k:02}:00", "SRV-FIC", "depot.example.net", 480_000_000 + k * 1000])
L.append(["2026-12-13T23:50:00", "SRV-FIC", "depot.example.net", 1200])
L.sort(); w = csv.writer(open("proxy.csv", "w", newline="")); w.writerow(["heure", "source", "destination", "octets_envoyes"]); w.writerows(L)
w = csv.writer(open("fichiers.csv", "w", newline="")); w.writerow(["heure", "compte", "fichier", "categorie", "personnes"])
w.writerows([("2026-12-13T09:12:00", "bob", "projets/plan.docx", "aucune", 0), ("2026-12-14T01:31:00", "svc-sauv", "rh/paie_2026.csv", "identité, IBAN, salaire", 214),
 ("2026-12-14T01:33:00", "svc-sauv", "clients/contacts.csv", "identité, courriel", 5120), ("2026-12-14T01:36:00", "svc-sauv", "rh/arrets.csv", "santé, identité", 37), ("2026-12-14T01:40:00", "svc-sauv", "projets/plan.docx", "aucune", 0)])
```

2. Créez `portee.py`, puis lancez `python portee.py` :

```python
import collections, csv, statistics
from datetime import datetime, timedelta
P = list(csv.DictReader(open("proxy.csv"))); F = list(csv.DictReader(open("fichiers.csv")))
jour = collections.Counter(); vus = collections.defaultdict(set)
for l in P: jour[l["source"], l["heure"][:10]] += int(l["octets_envoyes"]); vus[l["destination"]].add(l["source"])
print("1. Volumes sortants anormaux (plus de 10 fois la médiane du poste)")
for (s, j), v in sorted(jour.items()):
    med = statistics.median(x for (a, _), x in jour.items() if a == s)
    if v > 10 * med: print(f"   {j} {s} : {v/1e9:.2f} Go envoyés, médiane {med/1e6:.2f} Mo"); suspect = s
print("2. Destinations contactées par un seul poste"); rares = [d for d, s in vus.items() if len(s) == 1]
for d in rares:
    l = [x for x in P if x["destination"] == d]; print(f"   {d} depuis {l[0]['source']}, de {l[0]['heure']} à {l[-1]['heure']}, {sum(int(x['octets_envoyes']) for x in l)/1e9:.2f} Go")
debut = datetime.fromisoformat(next(x["heure"] for x in P if x["destination"] in rares))
print("3. Fichiers lus dans les 6 heures qui suivent le premier contact")
lus = [f for f in F if debut <= datetime.fromisoformat(f["heure"]) <= debut + timedelta(hours=6)]
for f in lus: print("  ", f["heure"], f["compte"], f["fichier"], "|", f["categorie"], "|", f["personnes"], "personnes")
print("   Maximum de personnes concernées, sans dédoublonnage :", sum(int(f["personnes"]) for f in lus))
```

```text
1. Volumes sortants anormaux (plus de 10 fois la médiane du poste)
   2026-12-14 SRV-FIC : 4.32 Go envoyés, médiane 0.52 Mo
2. Destinations contactées par un seul poste
   depot.example.net depuis SRV-FIC, de 2026-12-13T23:50:00 à 2026-12-14T02:42:00, 4.32 Go
3. Fichiers lus dans les 6 heures qui suivent le premier contact
   2026-12-14T01:31:00 svc-sauv rh/paie_2026.csv | identité, IBAN, salaire | 214 personnes
   2026-12-14T01:33:00 svc-sauv clients/contacts.csv | identité, courriel | 5120 personnes
   2026-12-14T01:36:00 svc-sauv rh/arrets.csv | santé, identité | 37 personnes
   2026-12-14T01:40:00 svc-sauv projets/plan.docx | aucune | 0 personnes
   Maximum de personnes concernées, sans dédoublonnage : 5371
```

3. Interprétez :
   - Le premier contact, à 23 h 50, ne transporte presque rien : c'est un **essai**. L'envoi réel commence à 2 h 10. Une alerte fondée sur le volume seul ferait débuter l'incident trop tard.
   - Le compte `svc-sauv` est un compte de service : pourquoi lit-il des fichiers de paie à 1 h 31 ? Vérifiez que ce n'est pas sa sauvegarde habituelle avant de conclure.
   - Le total de 5 371 est un **maximum** : un salarié peut figurer dans deux fichiers.
   - 4,32 Go sont sortis. Comparez avec la taille des fichiers lus : si elle est bien plus faible, il manque des lectures dans vos journaux.
4. Créez `delai.py`, puis lancez-le :

```python
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
paris = ZoneInfo("Europe/Paris")
connaissance = datetime(2026, 12, 18, 17, 30, tzinfo=paris)
limite = (connaissance.astimezone(ZoneInfo("UTC")) + timedelta(hours=72)).astimezone(paris)
jours = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]
print("Prise de connaissance :", jours[connaissance.weekday()], connaissance.strftime("%d/%m/%Y %H:%M"))
print("Limite des 72 heures  :", jours[limite.weekday()], limite.strftime("%d/%m/%Y %H:%M"))
```

```text
Prise de connaissance : vendredi 18/12/2026 17:30
Limite des 72 heures  : lundi 21/12/2026 17:30
```

   Un constat le vendredi soir laisse **une seule** journée ouvrée incomplète : qui, chez vous, peut notifier un dimanche ?
5. Remplissez une ligne de registre pour ce cas, puis décidez : CNIL ? personnes ? Justifiez par les critères de l'étape 3.
6. Rédigez le message aux salariés concernés par `paie_2026.csv`, en dix lignes au plus.

Les trois scripts ont été exécutés tels quels, sans réseau. Sous Windows, `zoneinfo` demande le paquet `tzdata` (`pip install tzdata`).

## Fiches liées
- [[Gestion_d_un_incident]]
- [[Compte_compromis]]
- [[Repondre_a_un_rancongiciel]]
- [[Hameconnage_traiter_un_signalement]]
- [[Preservation_des_preuves]]
- [[Journalisation_et_centralisation]]
- [[Journaux_du_cloud]]
- [[Directive_NIS2]]
- [[Utiliser_l_IA_au_travail]]
- [[Securiser_un_RAG]]
- [[Telephone_personnel_au_travail]]
- [[Telephone_perdu_vole_ou_espionne]]
- [[Supports_amovibles_et_mise_au_rebut]]

## Sources
- [S1] *Règlement général sur la protection des données, chapitre IV (articles 33 et 34)*, CNIL (texte du règlement (UE) 2016/679), version règlement (UE) 2016/679, 2016-04-27 — https://www.cnil.fr/fr/reglement-europeen-protection-donnees/chapitre4
- [S2] *Notifier une violation de données personnelles*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/notifier-une-violation-de-donnees-personnelles
- [S3] *Guidelines 9/2022 on personal data breach notification under GDPR*, CEPD (EDPB), version 2.0, 2023-03-28 — https://www.edpb.europa.eu/system/files/2023-04/edpb_guidelines_202209_personal_data_breach_notification_v2.0_en.pdf
- [S4] *Exfiltration Over Web Service (T1567)*, MITRE ATT&CK, version 1.5, 2026-05-12 — https://attack.mitre.org/techniques/T1567/
- [S5] *Exfiltration Over Alternative Protocol (T1048)*, MITRE ATT&CK, version 1.6, 2026-09-03 — https://attack.mitre.org/techniques/T1048/
- [S6] *Data from Cloud Storage (T1530)*, MITRE ATT&CK, version 2.2, 2026-11-03 — https://attack.mitre.org/techniques/T1530/
- [S7] *Email Collection: Email Forwarding Rule (T1114.003)*, MITRE ATT&CK, version 1.4, 2026-11-03 — https://attack.mitre.org/techniques/T1114/003/
- [S8] *Archive Collected Data (T1560)*, MITRE ATT&CK, version 1.0, 2026-05-12 — https://attack.mitre.org/techniques/T1560/
- [S9] *Les bons réflexes en cas d'intrusion sur un système d'information*, CERT-FR (ANSSI), version consultée le 2026-12-27, 2026-12-27 — https://www.cert.ssi.gouv.fr/les-bons-reflexes-en-cas-dintrusion-sur-un-systeme-dinformation/
- [S10] *Violation ou fuite de données personnelles, que faire ?*, Cybermalveillance.gouv.fr, version mise à jour du 2026-12-18, 2026-12-18 — https://www.cybermalveillance.gouv.fr/tous-nos-contenus/fiches-reflexes/que-faire-en-cas-de-fuite-de-donnees-personnelles
- [S11] *#StopRansomware Guide*, CISA, version consultée le 2026-12-27, 2026-12-27 — https://www.cisa.gov/stopransomware/ransomware-guide
