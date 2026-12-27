---
id: SAV-18-004
titre: Salle serveur : énergie, climatisation, incendie
domaine: 18_Securite_physique
sous_domaine: Locaux_et_supports
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Thermal Guidelines for Data Processing Environments, carte de référence"
    organisme: ASHRAE TC 9.9
    version: "5e édition"
    date: 2021
    url: https://www.ashrae.org/file%20library/technical%20resources/bookstore/supplemental%20files/therm-gdlns-5th-r-e-refcard.pdf
  - titre: "Sécurité : protéger les locaux"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/securite-proteger-les-locaux
  - titre: "Les agents extincteurs gazeux utilisés dans les installations fixes d'extinction"
    organisme: INRS
    version: "ED 6063, 2e édition"
    date: 2022-09
    url: https://www.inrs.fr/dam/inrs/CataloguePapier/ED/TI-ED-6063.pdf
  - titre: "Flash ARIA : accidents sur systèmes d'extinction au CO2"
    organisme: BARPI, ministère de la Transition écologique
    version: "édition de 2013"
    date: 2013-05
    url: https://www.aria.developpement-durable.gouv.fr/wp-content/uploads/2013/05/Flash-ARIA_CO2.pdf
  - titre: "Rapport d'enquête sur l'incendie au sein du stockage de données OVH situé à Strasbourg le 10 mars 2021"
    organisme: BEA-RI
    version: "MTE-BEARI-2022-005"
    date: 2022-05-24
    url: https://www.igedd.developpement-durable.gouv.fr/IMG/pdf/rapport_ovh_67_vdif_cle01cf13.pdf
  - titre: "Network UPS Tools User Manual : Configuration notes"
    organisme: Network UPS Tools (projet)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://networkupstools.org/docs/user-manual.chunked/Configuration_notes.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Salle serveur : énergie, climatisation, incendie

## L'essentiel en 3 lignes
- Quatre choses arrêtent une salle serveur plus sûrement qu'un pirate : **le courant, la chaleur, le feu et l'eau**. Les trois premières s'enchaînent souvent.
- L'onduleur ne sert pas à continuer : il sert à **s'arrêter proprement**. Encore faut-il que l'arrêt soit automatique et essayé.
- Un gaz d'extinction éteint le feu en prenant l'oxygène ou en agissant sur le corps : **évacuer d'abord**, toujours.

## Fonctionnement
### La chaîne électrique
```text
 réseau public ──► tableau ──► onduleur (ASI) ──► bandeau A ──► alimentation 1 ┐
      │                          + batteries                                    ├─ serveur
      └──► groupe électrogène ──► tableau secouru ──► bandeau B ──► alimentation 2 ┘
```
| Élément | Couvre | Durée | Panne typique |
|---|---|---|---|
| Onduleur | Microcoupures, quelques minutes de panne | Minutes | **Batterie usée**, découverte le jour de la coupure |
| Groupe électrogène | Panne longue | Heures, selon le carburant | Ne démarre pas, jamais essayé **en charge** |
| Double alimentation | Panne d'un bandeau ou d'un onduleur | — | Les deux cordons sur le même bandeau |

Deux voies à 60 % de charge ne se secourent pas : si l'une tombe, l'autre passe à 120 % et coupe. Chaque voie doit pouvoir porter **toute** la charge.

### Le froid
L'ASHRAE, référence du domaine, recommande **18 à 27 °C** à l'**entrée d'air** des serveurs. La plage tolérée va de 15 à 32 °C pour la classe A1, plus large pour les suivantes [S1].

| Idée reçue | Réalité |
|---|---|
| « Il faut 18 °C partout » | Jusqu'à 27 °C à l'entrée d'air, le matériel est dans sa plage recommandée |
| « Le thermostat dit 22 » | C'est l'air devant les serveurs, en **haut** de baie, qui compte |
| « On ouvre la porte s'il fait chaud » | La salle n'est plus protégée ; la CNIL cite ce cas [S2] |

La variation compte aussi : pour le matériel courant, pas plus de 20 °C en une heure, ni 5 °C en quinze minutes [S1].

Règles simples : allées chaudes et froides séparées, obturateurs dans les emplacements vides, deux climatiseurs dont **un seul suffit**, évacuation des condensats loin des baies.

**La climatisation est rarement secourue.** À la coupure, l'onduleur maintient les serveurs, qui chauffent un local que plus rien ne refroidit. La chaleur peut gagner avant la batterie : voir l'exercice.

### Le feu
| Moment | Moyen |
|---|---|
| Éviter | Pas de carton, d'emballage ni de stockage ; câbles non surchargés ; batteries séparées |
| Détecter | Détecteurs dans la salle, le faux plancher et le faux plafond ; aspiration de fumée pour les salles importantes |
| Contenir | Murs, portes et passages de câbles coupe-feu, **rebouchés** après chaque chantier |
| Éteindre | Extincteur adapté à portée ; installation automatique au gaz ou à brouillard d'eau |
| Couper | Coupure électrique **identifiée**, connue des secours |

### Les gaz d'extinction et les personnes
L'INRS distingue trois familles [S3] :

| Agent | Action | Danger pour l'homme |
|---|---|---|
| **Gaz inertes** (azote, argon, mélanges IG-55, IG-541) | L'oxygène passe sous 15 %, souvent vers 12 % | Manque d'oxygène ; évacuation possible si elle est immédiate |
| **CO₂** | Étouffe et refroidit | **Agit sur le corps avant même le manque d'oxygène** ; risque mortel à forte concentration |
| **Gaz halogénés** (HFC, cétones fluorées) | Interrompt la réaction | Produits de décomposition toxiques et corrosifs |

Les règles qui en découlent :
- une **temporisation** laisse impérativement le temps d'évacuer ;
- alarme sonore **et** visuelle, dedans et dehors ;
- mise en **mode manuel** quand quelqu'un travaille dans la salle ;
- pas de retour avant **dix minutes au moins**, puis par du personnel équipé d'un appareil respiratoire, après ventilation et mesure de l'oxygène et du monoxyde de carbone ;
- vérification **deux fois par an** [S3].

Un accident étranger rapporté par la base ARIA le rappelle : une fuite d'installation au CO₂ a intoxiqué 107 personnes, dont des voisins de l'usine [S4].

### L'eau
Elle vient du dessus (toiture, sanitaires, climatiseur) ou du dessous (cave, crue). Ne pas passer de canalisation au-dessus des baies, surélever le matériel, poser un détecteur au sol. **Une salle en sous-sol part avec un handicap.**

## Risques et attaques
### Strasbourg, 10 mars 2021
Le rapport du BEA-RI permet de suivre l'incendie du centre de données SBG2 d'OVH presque minute par minute [S5] :

| Heure | Fait |
|---|---|
| 0 h 35 | Alarme au poste de sécurité |
| 0 h 37 | Épaisse fumée noire dans une salle énergie |
| 0 h 42 | Appel des pompiers, sur place à 0 h 59 |
| 0 h 59 | **Arcs électriques** visibles ; la lance attend la coupure du courant |
| 1 h 13 | Énergies de secours du bâtiment coupées |
| 1 h 42 | Premier étage entièrement pris, propagation impossible à enrayer |
| 1 h 50 | Alimentation du site coupée en amont |
| 3 h 28 | Plus aucun courant sur le site |
| 10 h 02 | Feu éteint |

Aucune victime. Un bâtiment détruit, un autre touché en partie, et de nombreux clients sans service. Les départs de feu ont eu lieu presque en même temps sur des **batteries** et sur un **onduleur**, dans deux locaux distincts. La cause n'était pas établie à la date du rapport, de mai 2022 ; une hausse d'humidité a été relevée sans pouvoir conclure.

Ce que le rapport retient :
| Constat | Leçon pour une petite salle |
|---|---|
| Détection présente, **aucune extinction automatique** | Détecter ne suffit pas la nuit |
| Batteries et chargeurs dans des locaux différents, tous deux touchés | Traiter onduleur **et** batteries comme un même risque |
| Coupure électrique longue et complexe | Une procédure de coupure écrite, essayée, donnée aux secours |
| Bâtiment qui a favorisé la propagation | Compartimenter ; reboucher les passages |

La leçon la plus coûteuse est ailleurs : une **sauvegarde dans le même bâtiment** brûle avec lui. Voir [[Regle_3_2_1_et_sauvegardes_hors_ligne]].

### Les actes volontaires
| Acte | Parade |
|---|---|
| Bouton d'arrêt d'urgence pressé, exprès ou non | Capot, accès contrôlé, caméra |
| Interface réseau de l'onduleur ou de la climatisation piratée | Réseau d'administration, mot de passe changé, mises à jour |
| Câble électrique ou fibre sectionné dehors | Deux arrivées par deux chemins |

L'interface de l'onduleur est souvent oubliée. Celui qui la contrôle **éteint la salle** à distance.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Détection de fumée et moyens de lutte, inspectés chaque année | Essentiel | Recommandation | CNIL [S2] |
| Ne pas négliger l'entretien de la climatisation et de l'onduleur | Essentiel | Recommandation | CNIL [S2] |
| Surélévation, redondance électrique et de climatisation selon le besoin | Essentiel | Recommandation | CNIL [S2] |
| Air à 18-27 °C à l'entrée des serveurs | Essentiel | Recommandation | ASHRAE [S1] |
| Rien de combustible stocké dans la salle | Essentiel | Avis | WerbSavoir |
| Arrêt automatique relié à l'onduleur, essayé chaque année | Essentiel | Avis | WerbSavoir, documentation de NUT [S6] |
| Temporisation et alarmes avant émission de gaz | Essentiel | Recommandation | INRS, ED 6063 [S3] |
| Installation de gaz vérifiée deux fois par an | Essentiel | Recommandation | INRS, ED 6063 [S3] |
| Procédure de coupure électrique préparée avec les secours | Renforcé | Recommandation | BEA-RI, rapport OVH [S5] |
| Onduleurs et batteries dans des locaux résistants au feu | Renforcé | Recommandation | BEA-RI, rapport OVH [S5] |
| Extinction automatique | Renforcé | Recommandation | BEA-RI, enseignement du rapport OVH [S5] |
| Deux arrivées électriques et réseau par des chemins distincts | Élevé | Avis | WerbSavoir |

Travaux électriques, choix du gaz et désenfumage relèvent de **professionnels qualifiés** et de textes que cette fiche ne détaille pas.

### Ce qu'il faut mesurer
| Capteur | Alerte | Pourquoi |
|---|---|---|
| Température, haut et bas de baie | 27 °C, puis 32 °C | Laisse le temps d'agir |
| Eau au sol | Toute présence | Une fuite se voit rarement à temps |
| Onduleur : charge, autonomie, sur batterie | Changement d'état | Déclenche l'arrêt |
| Porte ouverte | 2 minutes | Sécurité et climatisation |

L'alerte doit sortir par un chemin qui **survit** à la panne : un message envoyé par un serveur de la salle, à travers un routeur éteint, n'arrive jamais.

### L'arrêt automatique avec NUT
NUT, logiciel libre, lit l'état de l'onduleur et prévient chaque serveur. Un poste relié à l'onduleur est **primaire** ; les autres, **secondaires**, s'arrêtent avant lui. L'ordre à viser : machines virtuelles, hôtes, stockage, puis réseau. Au retour du courant, l'ordre s'inverse.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : calcul sur une salle fictive. Ne couper aucune alimentation réelle sans accord ni sauvegarde vérifiée.

**But** : savoir ce qui lâche en premier, la batterie ou la température.
```python
# salle.py : autonomie électrique, temps avant surchauffe et ordre d'arrêt d'une petite salle
CHARGE_W = {"stockage": 900, "virtualisation": 1800, "sauvegarde": 500, "reseau": 300, "annexes": 1100}
BATTERIE_WH, RENDEMENT, USURE = 2600, 0.9, 0.8            # capacité neuve, pertes de l'onduleur, batterie de 3 ans
VOLUME_M3, DEPART, LIMITE = 45, 22.0, 32.0                # air de la salle, température normale, maximum admis (classe A1)
utile = BATTERIE_WH * RENDEMENT * USURE
def autonomie(w): return 60 * utile / w
def chauffe(w):                                            # sans climatisation, air seul : majore la vitesse réelle
    joules = VOLUME_M3 * 1.2 * 1005 * (LIMITE - DEPART); return joules / w / 60
tout = sum(CHARGE_W.values())
print(f"Charge {tout} W ; batterie utile {utile:.0f} Wh")
print(f"Autonomie, tout allumé            : {autonomie(tout):5.1f} min (neuve, sur le papier : {60 * BATTERIE_WH / tout:.0f})")
print(f"Climatisation coupée, {LIMITE:.0f} °C après : {chauffe(tout):5.1f} min")
reste, energie, t = dict(CHARGE_W), utile, 0.0
ETAPES = [(2, "annexes", "éteindre tout de suite"), (5, "sauvegarde", "interrompre proprement"), (15, "virtualisation", "arrêter les machines, puis les hôtes"), (20, "stockage", "en dernier, après les hôtes")]
print("Avec arrêt par étapes :")
for minute, nom, note in ETAPES:
    energie -= sum(reste.values()) * (minute - t) / 60; t = minute; del reste[nom]
    print(f"  {minute:3} min  {nom:15} {note:38} reste {energie:5.0f} Wh, charge {sum(reste.values())} W")
print(f"  le réseau seul tient encore {60 * energie / sum(reste.values()):.0f} min" if energie > 0 else "  BATTERIE VIDE avant la fin")
```
Lancement : `python salle.py`
```text
Charge 4600 W ; batterie utile 1872 Wh
Autonomie, tout allumé            :  24.4 min (neuve, sur le papier : 34)
Climatisation coupée, 32 °C après :   2.0 min
Avec arrêt par étapes :
    2 min  annexes         éteindre tout de suite                 reste  1719 Wh, charge 3500 W
    5 min  sauvegarde      interrompre proprement                 reste  1544 Wh, charge 3000 W
   15 min  virtualisation  arrêter les machines, puis les hôtes   reste  1044 Wh, charge 1200 W
   20 min  stockage        en dernier, après les hôtes            reste   944 Wh, charge 300 W
  le réseau seul tient encore 189 min
```
**À lire dans le résultat**
- Les 34 minutes « sur le papier » deviennent 24 avec les pertes et une batterie de trois ans.
- Sans climatisation, l'air de la salle atteint 32 °C en **deux minutes** dans ce calcul. C'est volontairement pessimiste : il ignore les murs et le métal des baies, qui absorbent de la chaleur. Seul un essai dirait la vraie valeur ; l'ordre de grandeur montre que **la chaleur** commande, pas la batterie.
- Éteindre les annexes dès la deuxième minute aide deux fois : moins de courant tiré, moins de chaleur produite.
- Avec un arrêt par étapes, tout est éteint en 20 minutes avec la moitié de l'énergie en réserve.

**À essayer** : remplacer par ses propres puissances, lues sur l'onduleur. Puis chercher la charge au-delà de laquelle le stockage n'a plus le temps de s'arrêter.

**Limite** : modèle simplifié, non comparé à une vraie salle. NUT n'a pas été essayé pour cette fiche.

## Fiches liées
- [[Zones_et_controle_d_acces]]
- [[Supports_amovibles_et_mise_au_rebut]]
- [[Regle_3_2_1_et_sauvegardes_hors_ligne]]
- [[SNMP_securite]]

## Sources
- [S1] *Thermal Guidelines for Data Processing Environments, carte de référence*, ASHRAE TC 9.9, version 5e édition, 2021 — https://www.ashrae.org/file%20library/technical%20resources/bookstore/supplemental%20files/therm-gdlns-5th-r-e-refcard.pdf
- [S2] *Sécurité : protéger les locaux*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/securite-proteger-les-locaux
- [S3] *Les agents extincteurs gazeux utilisés dans les installations fixes d'extinction*, INRS, version ED 6063, 2e édition, 2022-09 — https://www.inrs.fr/dam/inrs/CataloguePapier/ED/TI-ED-6063.pdf
- [S4] *Flash ARIA : accidents sur systèmes d'extinction au CO2*, BARPI, ministère de la Transition écologique, version édition de 2013, 2013-05 — https://www.aria.developpement-durable.gouv.fr/wp-content/uploads/2013/05/Flash-ARIA_CO2.pdf
- [S5] *Rapport d'enquête sur l'incendie au sein du stockage de données OVH situé à Strasbourg le 10 mars 2021*, BEA-RI, version MTE-BEARI-2022-005, 2022-05-24 — https://www.igedd.developpement-durable.gouv.fr/IMG/pdf/rapport_ovh_67_vdif_cle01cf13.pdf
- [S6] *Network UPS Tools User Manual : Configuration notes*, Network UPS Tools (projet), version consultée le 2026-12-27, 2026-12-27 — https://networkupstools.org/docs/user-manual.chunked/Configuration_notes.html
