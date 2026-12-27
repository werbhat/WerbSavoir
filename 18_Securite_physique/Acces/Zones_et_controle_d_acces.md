---
id: SAV-18-001
titre: Zones et contrôle d'accès
domaine: 18_Securite_physique
sous_domaine: Acces
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Recommandations sur la sécurisation des systèmes de contrôle d'accès physique et de vidéoprotection (ANSSI-PA-72)"
    organisme: ANSSI
    version: "2.2"
    date: 2025-04-08
    url: https://messervices.cyber.gouv.fr/documents-guides/recommandations-sur-la-s%C3%A9curisation-des-syst%C3%A8mes-de-contr%C3%B4le-d_acces-physique-et-vid%C3%A9oprotection-v2.2.pdf
  - titre: "Sécurité : protéger les locaux"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/securite-proteger-les-locaux
  - titre: "Hardware Additions (T1200)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1200/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Zones et contrôle d'accès

## L'essentiel en 3 lignes
- La sécurité physique se pense en **zones emboîtées** : plus on approche de ce qui compte, plus le contrôle est fort. Une porte blindée ne sert à rien si la cloison d'à côté s'arrête au faux plafond.
- L'attaquant prend le **chemin le plus facile**, rarement la porte principale. C'est le maillon faible qu'il faut chercher, pas le plus visible.
- La **vie passe avant tout** : aucun contrôle d'accès ne doit retenir quelqu'un pendant une évacuation.

## Fonctionnement
### Pourquoi un informaticien doit s'en occuper
Un accès physique contourne la plupart des protections logiques : brancher un boîtier sur une prise réseau, emporter un disque, démarrer un poste sur une clé, réinitialiser un équipement. L'inverse est vrai aussi : le contrôle d'accès est lui-même un **système d'information**, avec serveur, base, réseau et comptes. Il se pirate comme les autres.

### Les zones
L'ANSSI recommande de définir une échelle explicite, puis de découper le site selon cette échelle [S1]. L'exemple le plus courant en compte quatre :

```text
┌ Zone 0 ─ rue, parking, abords ───────────────────────────────┐
│ ┌ Zone 1 ─ accueil ────────────────────────────────────────┐ │
│ │ ┌ Zone 2 ─ bureaux ────────────────────────────────────┐ │ │
│ │ │ ┌ Zone 3 ─ serveurs, baies, contrôle d'accès ──────┐ │ │ │
│ │ │ │                                                  │ │ │ │
│ │ │ └─────────────── badge + second facteur ───────────┘ │ │ │
│ │ └───────────────── badge ──────────────────────────────┘ │ │
│ └─────────────────── contrôle visuel, visiteurs ───────────┘ │
└──────────────────────────────────────────────────────────────┘
```
| Zone | Qui entre | Contrôle |
|---|---|---|
| 0 | Tout le monde | Éclairage, vue dégagée |
| 1 | Visiteurs | Accueil, contrôle visuel |
| 2 | Salariés ; visiteurs badgés **et accompagnés** | Badge |
| 3 | Personnes désignées ; visiteurs accompagnés | Badge **et** code ou biométrie |

Deux règles évitent la plupart des erreurs :
1. **On ne saute pas de zone.** Un passage direct de la rue à la zone 2 (quai, issue de secours, parking) doit être contrôlé comme l'entrée principale.
2. **Le système de contrôle d'accès va dans la zone la plus protégée** du site [S1]. Son serveur sous le bureau de l'accueil donne les clés de tout le bâtiment.

### Dissuader, détecter, retarder, réagir
| Fonction | Exemples | Ce qu'elle apporte |
|---|---|---|
| Dissuader | Éclairage, panneau, présence humaine | Écarte l'occasion |
| **Détecter** | Contact de porte, détecteur de mouvement, caméra | Déclenche la réaction |
| **Retarder** | Porte, serrure, cloison, baie fermée | Donne du temps |
| Réagir | Gardien, télésurveillance, police | Arrête |

La formule utile tient en une ligne : **le retard doit dépasser le temps de réaction**, à partir de la détection. Une porte qui résiste cinq minutes, sans alarme, ne retarde personne : l'intrus a la nuit devant lui.

### Quatre niveaux d'attaquant
L'ANSSI et le CNPP classent les équipements selon la menace à laquelle ils résistent [S1] :

| Niveau | Qui | Moyens |
|---|---|---|
| I | Entrée involontaire, curieux | Aucun, ou outil très simple |
| II | Personne décidée, peu équipée | Matériel du commerce, information publique |
| III | Personne préparée | Matériel électronique spécifique, dispositif étudié à l'avance |
| IV | Équipe très équipée et renseignée | Moyens conçus exprès, informations confidentielles |

Une PME vise le niveau II partout et le niveau III pour ses serveurs. Se préparer au niveau IV sans analyse de risques est un gaspillage.

### Les visiteurs et les prestataires
| Étape | À faire |
|---|---|
| Avant | Visite annoncée par l'hôte, pas par le visiteur |
| Arrivée | Identité relevée, badge **visible** et daté |
| Pendant | Accompagné hors des zones d'accueil [S2] |
| Départ | Badge rendu, heure notée |

Pour le prestataire régulier, le vrai risque est la **fin** : le badge non rendu qui reste actif. D'où une date de fin programmée dès la création [S1].

## Risques et attaques
| Attaque | Comment | Parade |
|---|---|---|
| **Talonnage** | Entrer derrière quelqu'un, les bras chargés | Culture du « chacun badge », sas pour la zone 3 |
| Prétexte | Faux livreur, faux technicien | Rappeler l'entreprise au numéro **connu** |
| Porte calée | Pause cigarette, livraison | Alarme de porte ouverte trop longtemps |
| Faux plafond, faux plancher | Passer au-dessus de la cloison | Cloison de dalle à dalle |
| Clé qui traîne | Tiroir, boîte à clés connue de tous | Armoire à clés tracée |
| Prise réseau en salle d'attente | Boîtier branché en deux minutes [S3] | Prises inutiles débranchées, 802.1X |
| Fenêtre, écran visible | Lire depuis la rue | Orientation, filtre |
| Personne interne | Droits jamais retirés | Revue des accès |

### Le contrôle poli
Le talonnage exploite la politesse. Demander à un collègue de « refuser l'entrée » ne marche pas ; lui donner une phrase, si : *« Bonjour, je ne vous connais pas encore, je vous accompagne à l'accueil ? »* Elle rend service à la personne honnête et gêne l'autre.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Portes verrouillées, clés et codes d'alarme protégés | Essentiel | Recommandation | CNIL [S2] |
| Distinguer les zones selon le risque, accès dédié pour la salle informatique | Essentiel | Recommandation | CNIL [S2] |
| Liste des personnes autorisées par zone, revue périodiquement | Essentiel | Recommandation | CNIL [S2] |
| Visiteurs accompagnés hors des zones d'accueil | Essentiel | Recommandation | CNIL [S2] |
| Alarme anti-intrusion vérifiée périodiquement | Essentiel | Recommandation | CNIL [S2] |
| Prises et baies réseau protégées, équipements autorisés seulement | Essentiel | Recommandation | CNIL [S2] |
| Déverrouillage de tous les accès de la zone en alarme évacuation | Essentiel | Recommandation | ANSSI, qui renvoie aux normes NF S 61-937 et NF S 61-931 [S1] |
| Échelle de zones écrite, sites découpés selon elle | Renforcé | Recommandation | ANSSI, R5 [S1] |
| Contrôle d'accès logé dans la zone la plus protégée | Renforcé | Recommandation | ANSSI, R4 [S1] |
| Analyse de risques pour fixer le niveau de sûreté de chaque site | Renforcé | Recommandation | ANSSI, R6 [S1] |
| Flux de circulation étudiés : qui, quand, combien | Renforcé | Recommandation | ANSSI, R7 [S1] |
| Authentification à deux facteurs pour les zones sensibles | Élevé | Recommandation | ANSSI, R78 [S1] |

### Évacuer sans ouvrir à tous
En alarme, les portes concernées se déverrouillent ; le système doit pouvoir éditer la liste des présents. Restent deux questions à régler **avant** : comment contrôler le retour dans les locaux, et que faire si quelqu'un déclenche l'alarme exprès pour entrer [S1]. Un gardien aux portes et une vérification rapide des zones 3 y répondent. Le choix des serrures et leur raccordement à l'alarme incendie relèvent d'un professionnel.

### La tournée d'une heure
À faire une fois par trimestre, carnet en main, **de l'extérieur vers les serveurs** :
1. Quelle porte est calée, à 8 h et à midi ?
2. Où passe-t-on sans badger ?
3. Les cloisons de la salle montent-elles jusqu'à la dalle ?
4. Où sont les clés, et qui les a prises en dernier ?
5. Quelle prise réseau est active dans une zone ouverte ?
6. Que lit-on sur les écrans depuis la rue ?
7. L'alarme sonne-t-elle quelque part où quelqu'un l'entend ?

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : bâtiment fictif, sur papier et en Python. Ne jamais tester une porte ou une alarme sans autorisation écrite du responsable du site.

**But** : trouver le chemin le plus facile vers les serveurs, et vérifier où un euro de travaux sert vraiment.

Le script voit le bâtiment comme un graphe : chaque passage a un effort de 0 (libre) à 5 et plus (très difficile).
```python
# plan.py : un bâtiment vu comme un graphe ; quel est le chemin le plus facile jusqu'aux serveurs ?
import heapq
NIVEAU = {"rue": 0, "parking": 0, "accueil": 1, "bureaux": 2, "réserve": 2, "local technique": 2, "salle serveurs": 3}
# passage : (zone A, zone B, contrôle, effort de 0 = libre à 5 = très difficile)
PASSAGES = [("rue", "accueil", "porte ouverte, hôtesse", 1), ("rue", "parking", "aucun", 0), ("accueil", "bureaux", "badge", 3),
    ("parking", "réserve", "clé, porte calée le matin", 1), ("réserve", "bureaux", "aucun", 0), ("bureaux", "local technique", "clé dans un tiroir", 1),
    ("bureaux", "salle serveurs", "badge et code", 5), ("local technique", "salle serveurs", "faux plafond commun", 2)]
def chemin(passages, depart="rue", but="salle serveurs"):
    file, vus = [(0, depart, [])], set()
    while file:
        cout, z, route = heapq.heappop(file)
        if z == but: return cout, route
        if z in vus: continue
        vus.add(z)
        for a, b, ctrl, e in passages:
            for x, y in ((a, b), (b, a)):
                if x == z: heapq.heappush(file, (cout + e, y, route + [(x, y, ctrl, e)]))
def montrer(titre, p):
    cout, route = chemin(p); print(f"== {titre} : effort total {cout}")
    for x, y, c, e in route: print(f"   {x} -> {y} : {c} ({e})")
def faibles(p):
    for a, b, c, e in p:
        saut = abs(NIVEAU[a] - NIVEAU[b])
        if saut and e < 2 * max(NIVEAU[a], NIVEAU[b]) - 1: print(f"   faible : {a} | {b} : « {c} » pour entrer en zone {max(NIVEAU[a], NIVEAU[b])}")
montrer("Aujourd'hui", PASSAGES); print("Passages trop faibles pour la zone protégée :"); faibles(PASSAGES)
fix = lambda p, a, b, c, e: [(x, y, c, e) if (x, y) == (a, b) else (x, y, k, f) for x, y, k, f in p]
v2 = fix(PASSAGES, "bureaux", "salle serveurs", "badge, code et sas", 7); montrer("Si l'on renforce seulement la porte des serveurs", v2)
v3 = fix(fix(fix(PASSAGES, "local technique", "salle serveurs", "cloison pleine hauteur", 7), "parking", "réserve", "badge, alarme si porte calée", 3), "réserve", "bureaux", "badge", 3)
montrer("Si l'on traite les passages faibles", v3)
```
Lancement : `python plan.py`
```text
== Aujourd'hui : effort total 4
   rue -> parking : aucun (0)
   parking -> réserve : clé, porte calée le matin (1)
   réserve -> bureaux : aucun (0)
   bureaux -> local technique : clé dans un tiroir (1)
   local technique -> salle serveurs : faux plafond commun (2)
Passages trop faibles pour la zone protégée :
   faible : parking | réserve : « clé, porte calée le matin » pour entrer en zone 2
   faible : local technique | salle serveurs : « faux plafond commun » pour entrer en zone 3
== Si l'on renforce seulement la porte des serveurs : effort total 4
   rue -> parking : aucun (0)
   parking -> réserve : clé, porte calée le matin (1)
   réserve -> bureaux : aucun (0)
   bureaux -> local technique : clé dans un tiroir (1)
   local technique -> salle serveurs : faux plafond commun (2)
== Si l'on traite les passages faibles : effort total 9
   rue -> accueil : porte ouverte, hôtesse (1)
   accueil -> bureaux : badge (3)
   bureaux -> salle serveurs : badge et code (5)
```
**À lire dans le résultat**
- L'intrus évite l'accueil **et** la porte badgée des serveurs. Il passe par le parking, la réserve, puis le faux plafond.
- Renforcer la belle porte des serveurs, dépense la plus demandée, ne change **rien** : le total reste à 4.
- Traiter les passages faibles fait passer l'effort de 4 à 9, et ramène l'intrus devant l'accueil et les badges : là où on le voit.

**À essayer** : décrire son propre site avec ses passages réels, sans oublier fenêtres, quai et toiture. Garder ce plan comme un document **confidentiel** : c'est un mode d'emploi.

**Limite** : les notes d'effort sont une appréciation. Le classement des chemins est plus sûr que les chiffres eux-mêmes.

## Fiches liées
- [[Badges_et_lecteurs]]
- [[Videosurveillance_securite_et_droit]]
- [[Salle_serveur_energie_climatisation_incendie]]
- [[Supports_amovibles_et_mise_au_rebut]]
- [[Sensibilisation_des_utilisateurs]]

## Sources
- [S1] *Recommandations sur la sécurisation des systèmes de contrôle d'accès physique et de vidéoprotection (ANSSI-PA-72)*, ANSSI, version 2.2, 2025-04-08 — https://messervices.cyber.gouv.fr/documents-guides/recommandations-sur-la-s%C3%A9curisation-des-syst%C3%A8mes-de-contr%C3%B4le-d_acces-physique-et-vid%C3%A9oprotection-v2.2.pdf
- [S2] *Sécurité : protéger les locaux*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/securite-proteger-les-locaux
- [S3] *Hardware Additions (T1200)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1200/
