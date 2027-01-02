---
id: SAV-18-002
titre: Badges et lecteurs - technologies et faiblesses
domaine: 18_Securite_physique
sous_domaine: Acces
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Recommandations sur la sécurisation des systèmes de contrôle d'accès physique et de vidéoprotection (ANSSI-PA-72)"
    organisme: ANSSI
    version: "2.2"
    date: 2025-04-08
    url: https://messervices.cyber.gouv.fr/documents-guides/recommandations-sur-la-s%C3%A9curisation-des-syst%C3%A8mes-de-contr%C3%B4le-d_acces-physique-et-vid%C3%A9oprotection-v2.2.pdf
  - titre: "Le contrôle d'accès biométrique sur les lieux de travail"
    organisme: CNIL
    version: "page du 2019-03-28"
    date: 2019-03-28
    url: https://www.cnil.fr/fr/le-controle-dacces-biometrique-sur-les-lieux-de-travail
  - titre: "L'accès aux locaux et le contrôle des horaires"
    organisme: CNIL
    version: "mise à jour du 2026-06-17"
    date: 2026-06-17
    url: https://www.cnil.fr/fr/lacces-aux-locaux-et-le-controle-des-horaires-sur-le-lieu-de-travail
  - titre: "Unsaflok"
    organisme: Lennert Wouters, Ian Carroll et al.
    version: "publication de mars 2024"
    date: 2024-03
    url: https://unsaflok.com/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Badges et lecteurs : technologies et faiblesses

## L'essentiel en 3 lignes
- Beaucoup de badges ne font que **réciter un numéro** : celui qui lit ce numéro peut le rejouer. Un bon badge **prouve** qu'il détient une clé, sans la révéler.
- La sécurité se joue sur toute la chaîne : badge, lecteur, câble, contrôleur, serveur. Un badge excellent derrière un câble en clair reste contournable.
- Le quotidien compte autant que la technique : badge perdu désactivé dans l'heure, dates de fin, journal **regardé**.

## Fonctionnement
### La chaîne complète
```text
 ZONE NON CONTRÔLÉE            │        ZONE CONTRÔLÉE
                               │
 badge ))) tête de lecture ────┼────► UTL ──────────► GAC
           (lit, transmet)     │     (décide,        (droits, badges,
                               │      ouvre)          journal)
                               │        │
                               │        └──► gâche, ventouse, contact de porte
```
- **Tête de lecture** : du côté exposé, donc accessible à l'attaquant.
- **UTL** (unité de traitement local), le contrôleur : prend la décision. Toujours du côté protégé.
- **GAC** (gestion des accès contrôlés) : le serveur et ses postes de gestion.

L'UTL garde de préférence une **copie des droits**, pour continuer à fonctionner si le serveur tombe [S1].

### Trois familles de badges
L'ANSSI relie la technologie à la résistance attendue [S1] :

| Technologie | Le badge… | Résistance logique | Que faire |
|---|---|---|---|
| Transpondeur **125 kHz**, ou carte 13,56 MHz lue **par son seul numéro** | Récite un numéro | La plus basse | À remplacer pour toute zone sensible |
| Carte à cryptographie **propriétaire ou défaillante** | Prétend chiffrer | La plus basse aussi | À remplacer |
| Carte ISO 14443 à **cryptographie reconnue** (AES), clé commune | Prouve une clé, partagée par tous | Moyenne | Acceptable, clé à protéger |
| Idem, clé **propre à chaque badge** ou paire de clés asymétriques | Prouve **sa** clé | Haute | La cible |
| Idem, plus **code ou biométrie** | Prouve sa clé, et le porteur se prouve | La plus haute | Zones sensibles |

La deuxième ligne surprend souvent. Un vieux badge « crypté » dont l'algorithme a été cassé vaut un simple numéro. **Demander par écrit** au fournisseur la référence exacte de la puce et l'usage qui en est fait : une excellente carte dont l'installateur ne lit que le numéro de série retombe à la première ligne.

### Identifier n'est pas authentifier

**Légende** : ✅ non, ou sans danger · ⚠️ en partie ou sous condition · ❌ oui, point faible

| | Identification seule | Authentification |
|---|---|---|
| Échange | « Je suis le n° 4521 » | « Voici un nombre au hasard. » « Voici sa transformation par ma clé. » |
| Rejouable ? | ❌ Oui, toujours le même | ✅ Non, le nombre change |
| Copiable ? | ❌ Oui | ⚠️ Non, si la puce protège sa clé |

### Quatre architectures, une seule recommandée
L'ANSSI décrit quatre configurations types [S1] :

**Légende** : ✅ sûr · ⚠️ déconseillé · ❌ exposé · ⛔ à proscrire

| N° | Badge | Lecteur | Câble lecteur-UTL | Avis de l'ANSSI |
|---|---|---|---|---|
| **1** | ✅ Sécurisé, s'authentifie **auprès de l'UTL** | Transparent, **aucun secret** | ✅ Protégé de bout en bout | ✅ **Recommandée** |
| 2 | ✅ Sécurisé, s'authentifie auprès du lecteur | Contient les clés, côté exposé | ✅ Protégé | ⚠️ Déconseillée |
| 3 | ❌ Non sécurisé | Simple relais | ✅ Protégé | ⛔ **À proscrire** |
| 4 | ✅ Sécurisé | Contient les clés | ❌ **En clair** | ⛔ **À proscrire** |

La configuration 1 est élégante : voler ou ouvrir le lecteur n'apprend rien, puisqu'il ne sait rien. En contrepartie, l'UTL porte les clés et doit être d'autant mieux protégée.

### Les clés cryptographiques
C'est la partie la plus négligée. Trois questions à poser à l'intégrateur :
1. **Qui possède les clés ?** Si c'est lui, il peut fabriquer vos badges, et vous ne pouvez pas changer de prestataire.
2. **Clé unique ou dérivée ?** Avec une clé symétrique unique, un seul badge ou lecteur compromis condamne tout le parc. L'ANSSI recommande de l'éviter [S1].
3. **Comment les change-t-on ?** Le remplacement se prépare avant la compromission.

### Biométrie : une donnée à part
On change un badge ou un code ; on ne change pas ses empreintes. Les données biométriques sont **sensibles** au sens du RGPD, et le règlement type de la CNIL est **contraignant** : justifier le besoin, garantir la maîtrise du gabarit, documenter les choix [S2]. En pratique, préférer un gabarit stocké **sur le badge** que garde la personne, plutôt que dans une base centrale. L'ANSSI demande alors une carte très résistante [S1].

La CNIL juge excessive la biométrie pour **contrôler les horaires** [S3].

### Le badge dans le téléphone
Pratique, mais l'ANSSI le déconseille fortement quand rien ne garantit le stockage des secrets. La portée du Bluetooth n'est pas adaptée à une porte, et un téléphone ne vaut pas une carte certifiée [S1]. À réserver aux zones peu sensibles, sauf garantie écrite sur le stockage matériel.

## Risques et attaques
| Risque | Où | Parade |
|---|---|---|
| Copie d'un badge à numéro seul | Badge | Badge à authentification |
| Écoute ou rejeu sur le câble | Lecteur vers UTL | Configuration 1, liaison chiffrée |
| Lecteur démonté ou remplacé | Façade | Contact d'arrachement, alarme |
| Clés par défaut ou connues de l'installateur | UTL, lecteur | Clés propres au site, remises sous scellé |
| Interphone qui ouvre la porte | Façade | L'ouverture doit venir de l'UTL seule, jamais du câble de l'interphone [S1] |
| Serveur sur le réseau bureautique | GAC | Réseau séparé |
| Badge prêté, ou perdu et non déclaré | Usage | Procédure simple, sans reproche |

Les serrures d'hôtel ont donné un exemple spectaculaire. En mars 2024, des chercheurs ont rendu publiques des failles de la marque Saflok, touchant **plus de trois millions** de serrures dans 131 pays ; ils les avaient signalées au fabricant en septembre 2022 [S4]. La leçon vaut pour tous : un parc de serrures met des **années** à être corrigé. Prévoir la mise à jour dès l'achat.

Cette fiche ne décrit pas les méthodes de copie. Pour choisir et corriger, il suffit de connaître la famille du badge.

### Reconnaître son installation sans la forcer
1. Lire la référence imprimée sur le badge et le lecteur, puis la fiche du fabricant.
2. Relire le bon de commande : référence de la puce, mention d'AES, de clé par badge.
3. Demander à l'intégrateur le schéma de câblage et le protocole entre lecteur et UTL.
4. Une réponse vague **est** une réponse : prévoir un audit par un prestataire autorisé.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Perte ou vol signalé sans délai, badge invalidé | Essentiel | Recommandation | ANSSI, R85 [S1] |
| Date de fin sur tous les badges, prestataires compris | Essentiel | Recommandation | ANSSI, R80 et R82 [S1] |
| Badges liés au processus d'arrivée et de départ | Essentiel | Recommandation | ANSSI, R81 [S1] |
| Un badge unique par personne | Essentiel | Recommandation | ANSSI, R34 et R77 [S1] |
| Peu d'informations sur le badge, ni adresse ni niveau d'accès | Essentiel | Recommandation | ANSSI, R32 [S1] |
| Journaux supprimés après trois mois | Essentiel | Recommandation | CNIL [S3] |
| Configuration type n° 1 | Renforcé | Recommandation | ANSSI, R41 [S1] |
| Carte certifiée résistante (AVA_VAN.3) | Renforcé | Recommandation | ANSSI, R33 [S1] |
| UTL en zone contrôlée, flux chiffrés et authentifiés | Renforcé | Recommandation | ANSSI, R38 et R40 [S1] |
| Réseau du contrôle d'accès cloisonné | Renforcé | Recommandation | ANSSI, R10 et R27 [S1] |
| Sauvegarde au moins hebdomadaire, restauration testée chaque année | Renforcé | Recommandation | ANSSI, R94 [S1] |
| Pas de clé symétrique unique ; bi-clés à privilégier | Élevé | Recommandation | ANSSI, R68 et R71 [S1] |
| Second facteur en zone sensible | Élevé | Recommandation | ANSSI, R78 [S1] |

### Oubli, perte, vol
- **Oubli** : badge provisoire de **24 heures au plus**, et badge oublié suspendu pendant ce temps. Un oubli répété cache souvent une perte non déclarée [S1].
- **Perte ou vol** : désactivation immédiate, même un dimanche. Prévoir **qui** peut le faire et depuis où.

### Ce que l'employeur peut faire du journal
Le journal sert à la sécurité des locaux. Il ne peut **pas** servir à vérifier les horaires, ni à suivre les déplacements à l'intérieur des locaux, ni à gêner les représentants du personnel. Les salariés sont informés, leurs représentants informés ou consultés avant [S3].

### Moderniser sans tout casser
Des lecteurs compatibles avec l'ancien **et** le nouveau badge permettent une transition. Elle doit avoir une **date de fin** : tant que l'ancien badge est accepté, la porte a la sécurité de l'ancien. Commencer par la zone 3, où il y a peu de portes et peu de porteurs.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : journal et personnel fictifs, conteneur sans réseau. Aucun badge réel n'est lu ni copié.

**But** : trouver ce qui cloche dans un journal que personne ne lit.

Un premier script crée le personnel et trois jours de passages :
```python
# cree_acces.py : fabrique un journal de badges et la liste du personnel, fictifs
P = [("B101","Alix","2099-12-31","2;3"),("B102","Camille","2099-12-31","2"),("B103","Sacha","2026-11-30","2;3"),("B104","Entretien","2026-12-31","2")]
open("personnel.csv","w",encoding="utf-8").write("badge,nom,fin,zones\n" + "\n".join(",".join(p) for p in P) + "\n")
J = """2026-12-14T08:02:10,PARIS-ACC,B101,2,oui,entree
2026-12-14T08:03:00,PARIS-ACC,B102,2,oui,entree
2026-12-14T08:20:41,LYON-ACC,B102,2,oui,entree
2026-12-14T09:10:05,PARIS-SRV,B102,3,non,entree
2026-12-14T09:10:12,PARIS-SRV,B102,3,non,entree
2026-12-14T09:10:19,PARIS-SRV,B102,3,non,entree
2026-12-14T10:00:00,PARIS-SRV,B101,3,oui,entree
2026-12-14T10:30:00,PARIS-SRV,B101,3,oui,entree
2026-12-14T18:05:00,PARIS-ACC,B101,2,oui,sortie
2026-12-15T07:55:00,PARIS-ACC,B103,2,oui,entree
2026-12-15T12:00:00,PARIS-ACC,B999,2,oui,entree
2026-12-16T02:47:33,PARIS-SRV,B104,3,oui,entree"""
open("acces.csv","w",encoding="utf-8").write("heure,lecteur,badge,zone,ouvert,sens\n" + J + "\n")
```
Le second cherche les anomalies :
```python
# acces.py journal.csv personnel.csv : anomalies d'un journal de contrôle d'accès
import csv, sys
from datetime import datetime, timedelta
lit = lambda f: list(csv.DictReader(open(f, encoding="utf-8")))
gens = {p["badge"]: p for p in lit(sys.argv[2])}; dernier, dedans, refus = {}, {}, {}
def alerte(l, texte): print(f"{l['heure'][5:16].replace('T', ' ')} {l['badge']} {l['lecteur']:10} {texte}")
for l in lit(sys.argv[1]):
    h = datetime.fromisoformat(l["heure"]); b = l["badge"]; p = gens.get(b); site = l["lecteur"].split("-")[0]; ok = l["ouvert"] == "oui"
    if ok and not p: alerte(l, "porte ouverte à un badge INCONNU du fichier")
    if ok and p and l["heure"][:10] > p["fin"]: alerte(l, f"badge expiré le {p['fin']}, encore actif")
    if ok and p and l["zone"] not in p["zones"].split(";"): alerte(l, f"zone {l['zone']} hors de ses droits")
    if ok and (h.hour < 6 or h.hour >= 22): alerte(l, "accès de nuit")
    if b in dernier and dernier[b][1] != site and h - dernier[b][0] < timedelta(hours=1): alerte(l, f"vu à {dernier[b][1]} {int((h - dernier[b][0]).total_seconds() // 60)} min avant : badge copié ou prêté ?")
    if ok and l["sens"] == "entree" and dedans.get((b, l["lecteur"])): alerte(l, "deuxième entrée sans sortie")
    if ok: dedans[(b, l["lecteur"])] = l["sens"] == "entree"
    if not ok:
        refus[b] = [t for t in refus.get(b, []) if h - t < timedelta(minutes=5)] + [h]
        if len(refus[b]) == 3: alerte(l, "trois refus en cinq minutes")
    dernier[b] = (h, site)
```
Lancement : `python cree_acces.py`, puis `python acces.py acces.csv personnel.csv`
```text
12-14 08:20 B102 LYON-ACC   vu à PARIS 17 min avant : badge copié ou prêté ?
12-14 09:10 B102 PARIS-SRV  vu à LYON 49 min avant : badge copié ou prêté ?
12-14 09:10 B102 PARIS-SRV  trois refus en cinq minutes
12-14 10:30 B101 PARIS-SRV  deuxième entrée sans sortie
12-15 07:55 B103 PARIS-ACC  badge expiré le 2026-11-30, encore actif
12-15 12:00 B999 PARIS-ACC  porte ouverte à un badge INCONNU du fichier
12-16 02:47 B104 PARIS-SRV  zone 3 hors de ses droits
12-16 02:47 B104 PARIS-SRV  accès de nuit
```
**Que faire de chaque ligne ?**
| Alerte | Explication innocente possible | Vérification |
|---|---|---|
| Deux villes en 17 minutes | Horloge d'un lecteur déréglée, badge prêté | Heure des deux lecteurs, puis appel à la personne |
| Trois refus | Curiosité, droits oubliés | Demander, sans accuser |
| Deuxième entrée sans sortie | Sortie derrière un collègue | Rappel, ou badge prêté |
| Badge expiré encore actif | Date dans le fichier, **pas** dans l'UTL | Synchronisation des droits : défaut grave |
| Badge inconnu accepté | Badge de l'installateur | Le plus sérieux : l'UTL connaît quelqu'un que vous ignorez |
| Accès de nuit hors de ses droits | Droits de l'UTL plus larges que le fichier | Comparer l'UTL et le fichier |

L'alerte de deux villes se répète au retour, à 9 h 10 : normal, c'est le même fait vu deux fois.

**À retenir** : les trois dernières lignes ne se voient qu'en **comparant** le journal à la liste du personnel. Le logiciel du fournisseur, lui, trouve tout normal : la porte s'est ouverte à un badge qu'il connaît.

**Limite** : aucune installation réelle n'a été testée. Pour un vrai journal, respecter l'usage prévu et la durée de conservation.

## Fiches liées
- [[Zones_et_controle_d_acces]]
- [[Videosurveillance_securite_et_droit]]
- [[Authentification_multifacteur]]
- [[Chiffrement_symetrique_et_asymetrique]]

## Sources
- [S1] *Recommandations sur la sécurisation des systèmes de contrôle d'accès physique et de vidéoprotection (ANSSI-PA-72)*, ANSSI, version 2.2, 2025-04-08 — https://messervices.cyber.gouv.fr/documents-guides/recommandations-sur-la-s%C3%A9curisation-des-syst%C3%A8mes-de-contr%C3%B4le-d_acces-physique-et-vid%C3%A9oprotection-v2.2.pdf
- [S2] *Le contrôle d'accès biométrique sur les lieux de travail*, CNIL, version page du 2019-03-28, 2019-03-28 — https://www.cnil.fr/fr/le-controle-dacces-biometrique-sur-les-lieux-de-travail
- [S3] *L'accès aux locaux et le contrôle des horaires*, CNIL, version mise à jour du 2026-06-17, 2026-06-17 — https://www.cnil.fr/fr/lacces-aux-locaux-et-le-controle-des-horaires-sur-le-lieu-de-travail
- [S4] *Unsaflok*, Lennert Wouters, Ian Carroll et al., version publication de mars 2024, 2024-03 — https://unsaflok.com/
