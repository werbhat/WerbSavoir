---
id: SAV-14-053
titre: Maroochy, 2000 : le sabotage radio d'un réseau d'eaux usées
domaine: 14_Actifs_industriels
sous_domaine: Attaques
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Lessons Learned from the Maroochy Water Breach"
    organisme: J. Slay et M. Miller, IFIP
    version: "2007"
    date: 2007-01-01
    url: https://dl.ifip.org/db/conf/ifip11-10/cip2007/SlayM07.pdf
  - titre: "Maroochy Water Breach (C0020)"
    organisme: MITRE ATT&CK
    version: "v20"
    date: 2026-12-26
    url: https://attack.mitre.org/campaigns/C0020/
  - titre: "Cybersafety Analysis of the Maroochy Shire Sewage Spill"
    organisme: N. Sayfayn et S. Madnick, MIT
    version: "Working Paper 2017-09"
    date: 2017-05
    url: https://web.mit.edu/smadnick/www/wp/2017-09.pdf
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Maroochy, 2000 : le sabotage radio d'un réseau d'eaux usées

## L'essentiel en 3 lignes
- En 2000, en Australie, un **ancien sous-traitant** pilote par **radio** les stations de pompage d'eaux usées qu'il avait aidé à installer [S1].
- Des centaines de milliers de litres d'eaux usées sont déversés dans des parcs et des rivières [S2].
- Aucune faille : le réseau radio faisait confiance à **toute station** qui parlait le bon protocole.

## Fonctionnement
### Fiche d'identité
| Élément | Valeur |
|---|---|
| Date | De fin janvier au 23 avril 2000 [S3] |
| Lieu | Maroochy Shire, Queensland, Australie [S1] |
| Secteur | Assainissement |
| Cible | 142 stations de pompage, 2 postes de surveillance, 3 fréquences radio [S1] |
| Équipement | Unités terminales *PDS Compact 500* de l'intégrateur Hunter Watertech [S3] |
| Auteur | Vitek Boden, ancien chef de chantier de l'intégrateur [S3] |
| Motif | Vengeance : le comté avait refusé de l'embaucher [S1] |
| Effet physique | Déversement d'eaux usées, pompes arrêtées, alarmes muettes |

### Contexte
Le comté modernise la conduite de son réseau. Chaque station possède une unité terminale (RTU) qui reçoit ses ordres par radio et renvoie son état. Boden supervise l'installation, se fâche avec son employeur et démissionne le 3 décembre 1999. Il postule deux fois auprès du comté ; il est refusé en janvier 2000 [S3]. L'installation se termine au même moment : les premières pannes passent donc pour des **défauts de jeunesse** [S1].

### Chronologie
| Date | Fait |
|---|---|
| 1997 | Début de l'installation des unités dans les 142 stations [S3] |
| 3 décembre 1999 | Démission de Boden [S3] |
| Mi-janvier 2000 | Installation terminée [S3] |
| Fin janvier 2000 | Pertes de communication, pompes incontrôlables, fausses alarmes [S3] |
| Ensuite | L'intégrateur réinstalle les logiciels : les pannes continuent [S1] |
| Mars 2000 | L'identifiant de la station 14 est changé en 3 ; ce qui se présente encore comme « 14 » est donc faux [S3] |
| 16 mars 2000 | Un ingénieur voit les messages de la fausse station et bloque l'intrus un moment ; celui-ci change d'identifiant [S3] |
| 23 avril 2000, 19 h 30 à 21 h | Quatre stations désactivées sous l'identité de la station 4 [S3] |
| 23 avril 2000, vers 22 h | Voiture arrêtée : ordinateur portable, radio, unité PDS Compact 500 [S3] |
| 31 octobre 2001 | Condamnation à deux ans de prison [S3] |
| 10 mai 2002 | Appel rejeté [S3] |

### Déroulé, étape par étape
1. **Garder le matériel.** L'auteur dispose d'un ordinateur, du logiciel de configuration, d'une unité terminale et d'un émetteur radio.
2. **S'approcher.** Il se déplace en voiture, à portée radio des répéteurs.
3. **Se faire passer pour une station.** Il règle son unité sur un identifiant existant. Les autres équipements n'ont aucun moyen de vérifier.
4. **Envoyer de faux ordres et de faux états.** Pompes arrêtées ou lancées en continu, réglages modifiés.
5. **Faire taire les alarmes.** Le poste central n'est plus averti : elles sont désactivées dans quatre stations [S2].
6. **Gêner l'enquête.** Il coupe temporairement l'accès d'un enquêteur au réseau [S2].

### Pourquoi cela a marché
```text
Poste central  <~~~ radio ~~~>  Répéteur  <~~~ radio ~~~>  Station 14 (vraie)
                                    ^
                                    |~~~ radio ~~~  « Je suis la station 14 »  (voiture)
```
Le protocole portait un **numéro d'expéditeur**, pas une **preuve d'identité**. Un numéro se recopie ; une preuve suppose un secret (clé) et une protection contre le rejeu.

### Ce que l'on pouvait voir
| Indice | Explication |
|---|---|
| Trafic radio en hausse, communications perdues [S1] | Deux émetteurs pour un même identifiant |
| Réglages qui changent tout seuls [S1] | Écriture non demandée |
| Pannes toujours présentes après réinstallation complète [S1] | La cause est **extérieure** au logiciel |
| Station saine sur place, défaillante à l'écran [S3] | Le message vient d'ailleurs |
| Pannes regroupées le soir, sur quelques stations | Présence humaine à portée |

L'astuce de l'ingénieur mérite d'être retenue : **changer l'identifiant de la vraie station**. Tout message portant l'ancien numéro devient, par construction, celui de l'intrus.

### Points discutés
| Sujet | Positions |
|---|---|
| Volume déversé | 800 000 litres [S2] ; un million de litres sur trois mois [S1] |
| Nombre de stations | 142 dans la description du système, 150 ailleurs dans le même article [S1] |
| Nature | Souvent citée comme « attaque d'Internet » : **faux**, tout est passé par la radio |

## Risques et attaques
### Techniques, selon MITRE [S2]
| Technique | Identifiant | Ce qui a été fait |
|---|---|---|
| *Transient Cyber Asset* | T0864 | Ordinateur équipé du logiciel de l'intégrateur |
| *Wireless Compromise* | T0860 | Radio réglée sur les fréquences des répéteurs |
| *Rogue Master* | T0848 | Adresse réseau falsifiée |
| *Unauthorized Message: Command Message* | T1692.001 | Faux ordres aux pompes |
| *Unauthorized Message: Reporting Message* | T1692.002 | Faux états vers le central |
| *Modify Parameter* | T0836 | Réglages des stations modifiés |
| *Modify Alarm Settings* | T0838 | Alarmes désactivées dans quatre stations |
| *Alarm Suppression* | T0878 | Remontée d'alarme bloquée |
| *Denial of Control*, *Denial of View* | T0813, T0815 | Enquêteur exclu du réseau |
| *Damage to Property* | T0879 | Parcs et rivières souillés |

### Leçons
| Leçon | Traduction concrète |
|---|---|
| La personne qui part emporte son savoir | Départ d'un prestataire : comptes, clés, matériel et logiciels restitués le jour même |
| Une « panne bizarre » peut être une attaque | Prévoir la question dans la procédure de diagnostic |
| Sans journal, pas d'enquête | Horodater chaque ordre et son émetteur |
| La radio traverse la clôture | Considérer toute liaison radio comme publique |

### Le même scénario aujourd'hui
Télérelève, LoRa, modems 4G ou radio privée : dès que l'équipement accepte un ordre sans vérifier l'émetteur, le scénario reste valable. Voir [[Liaisons_serie_RS232_RS422_RS485_UART]] et [[Modbus_securite]].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Comptes des personnes parties supprimés (R86) | Essentiel | Recommandation | [S4] |
| Revue régulière des intervenants et de leurs comptes (R17) | Essentiel | Recommandation | [S4] |
| Sans-fil limité au strict nécessaire (R142) | Essentiel | Recommandation | [S4] |
| Protocole applicatif sécurisé lorsqu'il passe par un sans-fil (R152) | Élevé | Recommandation | [S4] |
| Liaisons entre sites maîtrisées (R136) | Renforcé | Recommandation | [S4] |
| Équipements dans des armoires à accès contrôlé (R68) | Essentiel | Recommandation | [S4] |
| Contrôles de cohérence dans la logique de l'automate (R196) | Renforcé | Recommandation | [S4] |
| Modifications de paramètres journalisées (R206) | Essentiel | Recommandation | [S4] |
| Exercices de gestion de crise (R82) | Renforcé | Recommandation | [S4] |
| Rejeter tout message dont l'identifiant est double ou inattendu | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

**But** : retrouver, dans un journal radio, une station usurpée. Indice : une vraie station répond toujours avec la même puissance de signal et numérote ses messages à la suite.

**`journal.csv`**
```text
heure;station;sequence;niveau_dbm;message
19:28:00;14;501;-71;etat pompe=marche
19:29:00;04;220;-83;etat pompe=marche
19:30:00;14;502;-70;etat pompe=marche
19:31:00;04;221;-84;etat pompe=marche
19:31:20;04;007;-52;ordre alarme=desactivee
19:31:40;04;008;-51;ordre pompe=arret
19:32:00;14;503;-71;etat pompe=marche
19:33:00;04;222;-83;etat pompe=marche
```

**`radio.py`**
```python
# radio.py journal.csv : cherche deux émetteurs derrière un même identifiant
import csv, sys
derniere = {}
for l in csv.DictReader(open(sys.argv[1], encoding="utf-8"), delimiter=";"):
    st, n, dbm = l["station"], int(l["sequence"]), int(l["niveau_dbm"])
    if st in derniere:
        n0, dbm0 = derniere[st]
        motifs = []
        if n != n0 + 1: motifs.append(f"séquence {n} au lieu de {n0 + 1}")
        if abs(dbm - dbm0) > 15: motifs.append(f"signal {dbm} dBm au lieu de {dbm0}")
        if motifs:
            print(f"{l['heure']} station {st} SUSPECTE ({', '.join(motifs)}) : {l['message']}")
            continue            # on garde la référence de la vraie station
    derniere[st] = (n, dbm)
```

```bash
python3 radio.py journal.csv
```

Résultat obtenu :
```text
19:31:20 station 04 SUSPECTE (séquence 7 au lieu de 222, signal -52 dBm au lieu de -84) : ordre alarme=desactivee
19:31:40 station 04 SUSPECTE (séquence 8 au lieu de 222, signal -51 dBm au lieu de -84) : ordre pompe=arret
```

Données **fictives**.

**Questions**
1. Pourquoi la vraie station 04 n'est-elle jamais signalée ? *La référence n'est pas mise à jour par les messages suspects.*
2. Un intrus attentif pourrait-il recopier la séquence ? *Oui, il l'entend. Seule une authentification par clé, avec compteur protégé, règle le problème.*
3. Que faire en premier ? *Envoyer quelqu'un à la station, en marche locale.*

## Fiches liées
- [[Attaques_sur_les_automates_et_lecons]]
- [[Attaque_Oldsmar_2021]]
- [[Attaque_Unitronics_CyberAv3ngers]]
- [[Liaisons_serie_RS232_RS422_RS485_UART]]
- [[Revue_des_droits]]
- [[MAC_et_derivation_de_cles]]
- [[Gestion_des_fournisseurs]]

## Sources
- [S1] *Lessons Learned from the Maroochy Water Breach*, J. Slay et M. Miller, IFIP, version 2007, 2007-01-01 — https://dl.ifip.org/db/conf/ifip11-10/cip2007/SlayM07.pdf
- [S2] *Maroochy Water Breach (C0020)*, MITRE ATT&CK, version v20, 2026-12-26 — https://attack.mitre.org/campaigns/C0020/
- [S3] *Cybersafety Analysis of the Maroochy Shire Sewage Spill*, N. Sayfayn et S. Madnick, MIT, version Working Paper 2017-09, 2017-05 — https://web.mit.edu/smadnick/www/wp/2017-09.pdf
- [S4] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
