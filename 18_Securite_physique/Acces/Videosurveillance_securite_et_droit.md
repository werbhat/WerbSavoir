---
id: SAV-18-003
titre: Vidéosurveillance - sécurité et droit
domaine: 18_Securite_physique
sous_domaine: Acces
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "La vidéosurveillance - vidéoprotection au travail"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/la-videosurveillance-videoprotection-au-travail
  - titre: "Vidéosurveillance sur la voie publique (F2517)"
    organisme: Service Public (DILA)
    version: "vérifiée le 2026-01-06"
    date: 2026-01-06
    url: https://www.service-public.gouv.fr/particuliers/vosdroits/F2517
  - titre: "Autorisation d'installation d'un système de vidéoprotection"
    organisme: Préfecture des Hauts-de-Seine
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.hauts-de-seine.gouv.fr/demarches/activites-reglementees-police-administrative-et-manifestations/autorisation-dinstallation-dun-systeme-de-videoprotection
  - titre: "La vidéoprotection"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/la-videosurveillance-videoprotection-sur-la-voie-publique
  - titre: "Video Capture (T1125)"
    organisme: MITRE ATT&CK
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1125/
  - titre: "Recommandations sur la sécurisation des systèmes de contrôle d'accès physique et de vidéoprotection (ANSSI-PA-72)"
    organisme: ANSSI
    version: "2.2"
    date: 2025-04-08
    url: https://messervices.cyber.gouv.fr/documents-guides/recommandations-sur-la-s%C3%A9curisation-des-syst%C3%A8mes-de-contr%C3%B4le-d_acces-physique-et-vid%C3%A9oprotection-v2.2.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Vidéosurveillance : sécurité et droit

## L'essentiel en 3 lignes
- Une caméra est à la fois un **traitement de données personnelles** et un **ordinateur accroché à un mur extérieur**. Elle demande donc deux contrôles : droit et sécurité.
- Côté droit : un but précis, pas de poste de travail ni de lieu de repos, un mois au plus, un panneau, et une **autorisation du préfet** si le lieu est ouvert au public.
- Côté sécurité : réseau séparé, mot de passe d'usine changé, flux chiffré, jamais d'accès direct depuis Internet.

## Fonctionnement
### Les composants
```text
 caméra IP ──► commutateur dédié ──► enregistreur / serveur (VMS) ──► poste de visionnage
 (exposée)     (réseau isolé)        (images, droits, journal)         (écran non visible)
```
| Élément | Rôle | Point faible habituel |
|---|---|---|
| Caméra | Filme, parfois analyse | Mot de passe d'usine, logiciel jamais mis à jour |
| Câble et prise | Alimentent et relient | Prise réseau **dehors** |
| Enregistreur | Stocke | Accessible depuis Internet pour « voir de chez soi » |
| Poste de visionnage | Affiche | Écran visible des visiteurs, compte partagé |

### Vidéosurveillance ou vidéoprotection ?
La loi distingue selon le **lieu**, pas selon le matériel [S1] :

| Lieu filmé | Exemples | Règles |
|---|---|---|
| **Non ouvert au public** | Réserve, bureaux, atelier | RGPD ; aucune formalité auprès de la CNIL, inscription au **registre** |
| **Ouvert au public** | Magasin, accueil, caisses, parking client | Code de la sécurité intérieure ; **autorisation du préfet** avant la mise en service |
| **Voie publique** | Rue | Réservé en principe aux **autorités publiques** [S2] |

Un commerce a donc souvent les deux régimes à la fois : la surface de vente et la réserve.

L'autorisation préfectorale vaut **cinq ans** et se renouvelle à la demande du titulaire. Exploiter sans elle expose à trois ans d'emprisonnement, 45 000 € d'amende et à une fermeture administrative de trois mois, selon la préfecture des Hauts-de-Seine [S3].

### Ce qu'on peut filmer au travail
| Autorisé, si c'est justifié | À exclure |
|---|---|
| Entrées, sorties, issues de secours, circulations | Poste de travail, sauf cas particulier |
| Zones de marchandises et de biens de valeur | Zones de pause, de repos, toilettes |
| Caisse, en cadrant **la caisse plutôt que la personne** | Locaux syndicaux, et leur accès s'il ne mène qu'à eux |

Le **son** est réservé à des situations particulières, déclenché par le salarié en cas d'événement. Regarder à distance pour faire des remarques sur le travail est interdit : la CNIL a sanctionné une entreprise qui plaçait un salarié sous surveillance permanente [S1].

### Combien de temps garder les images ?
**Quelques jours** suffisent le plus souvent ; la durée n'excède pas **un mois**. Elle se fixe d'après le but, pas d'après la taille du disque [S1] [S4]. En cas de procédure, on **extrait** la séquence, on le consigne dans un registre, et on la garde le temps de la procédure.

### Informer
Un panneau visible en permanence indique au moins : le pictogramme, le but, la durée, le responsable ou le délégué à la protection des données avec son téléphone, l'existence des droits, et la possibilité de saisir la CNIL. Le reste peut être en ligne [S1]. Les représentants du personnel sont informés et consultés **avant**.

## Risques et attaques
### La caméra comme porte d'entrée
| Risque | Conséquence | Parade |
|---|---|---|
| Accès ouvert sur Internet | Images visibles de tous, appareil enrôlé dans un réseau d'attaque | VPN, jamais de redirection de port |
| Mot de passe d'usine | Prise de contrôle immédiate | Mot de passe propre à chaque caméra |
| Câble réseau d'une caméra extérieure | Entrée directe dans le réseau interne | Réseau dédié aux caméras extérieures, port contrôlé |
| Logiciel jamais mis à jour | Failles connues | Suivi du fabricant, remplacement prévu |
| Flux en clair | Images interceptées ou remplacées | Chiffrement et authentification |
| Service « nuage » du fabricant | Images hors de votre contrôle | Le désactiver, ou l'encadrer par contrat |

L'attaquant peut aussi utiliser les caméras d'un site pour **observer** : repérer un code tapé, un horaire de ronde. MITRE le décrit comme capture vidéo [S5].

### Les angles morts de l'organisation
- **Personne ne regarde.** Une caméra n'arrête rien. Reliée à une détection, elle permet de réagir ; seule, elle documente.
- **Horloge fausse.** Une image datée de travers perd l'essentiel de sa valeur de preuve.
- **Caméra factice** : à éviter. Elle peut être ressentie comme une surveillance, et ne fournit rien le jour utile.
- **Analyse automatique**, reconnaissance de visages ou de comportements : régime juridique bien plus strict. Consulter le délégué à la protection des données avant tout essai.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Autorisation préfectorale pour un lieu ouvert au public | Essentiel | Norme | Code de la sécurité intérieure, rappelé par la CNIL [S1] |
| Images gardées un mois au plus | Essentiel | Norme | Code de la sécurité intérieure pour les lieux publics, rappelé par la CNIL [S4] |
| Panneau d'information complet | Essentiel | Norme | RGPD, article 13, rappelé par la CNIL [S1] |
| Inscription au registre des traitements | Essentiel | Norme | RGPD, rappelé par la CNIL [S1] |
| Consultation des représentants du personnel | Essentiel | Norme | Code du travail, rappelé par la CNIL [S1] |
| Mots de passe des caméras configurés | Essentiel | Recommandation | ANSSI, R52 [S6] |
| Visionnage réservé à des personnes habilitées et formées | Essentiel | Recommandation | CNIL [S1] |
| Fonctions d'administration inutiles désactivées | Renforcé | Recommandation | ANSSI, R54 [S6] |
| Flux chiffrés et authentifiés, certificats d'usine remplacés | Renforcé | Recommandation | ANSSI, R50 et R53 [S6] |
| Réseau physique dédié aux caméras extérieures | Renforcé | Recommandation | ANSSI, R22 ; à défaut, cloisonnement logique [S6] |
| Horloges synchronisées sur une source fiable | Renforcé | Recommandation | ANSSI, R63 [S6] |
| Alarme à l'ouverture du boîtier et au masquage de l'image | Renforcé | Recommandation | ANSSI, R59 et R61 [S6] |
| Chaque caméra vue par une autre | Élevé | Recommandation | ANSSI, R60 [S6] |
| Analyse d'impact pour une surveillance systématique à grande échelle d'un lieu public | Élevé | Norme | RGPD, rappelé par la CNIL [S1] |

### Installer proprement
1. **Écrire le but** : « constater les vols en réserve », pas « surveiller ».
2. **Chercher moins intrusif** : une serrure ou un éclairage suffit-il ?
3. **Cadrer**, puis masquer dans la caméra ce qui n'est pas utile : voisin, trottoir, poste de travail.
4. **Isoler** : réseau à part, sans sortie Internet, filtrage vers l'enregistreur seul.
5. **Régler** : mots de passe, chiffrement, heure, effacement automatique.
6. **Informer** et inscrire au registre.
7. **Relire** chaque année : autorisation, cadrage, mises à jour, liste des personnes habilitées.

### Et chez soi ?
Une caméra privée filme **sa** propriété : ni la rue, ni le jardin du voisin. L'accès à distance passe par un mot de passe unique et un second facteur.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : parc fictif décrit dans un fichier, conteneur sans réseau. Ne jamais chercher ni ouvrir la caméra d'un tiers.

**But** : relire un parc de caméras sous ses deux angles en une seule passe.
```csv
camera,emplacement,public,filme_poste,filme_repos,son,jours,autorisation_fin,panneau,registre,reseau,mdp_defaut,firmware_ans,flux_chiffre
C1,entree magasin,oui,non,non,non,30,2027-06-01,oui,oui,cameras,non,1,oui
C2,caisse,oui,oui,non,non,30,2026-03-01,oui,oui,cameras,non,1,oui
C3,salle de pause,non,non,oui,non,15,,oui,non,bureautique,oui,6,non
C4,quai de livraison,non,non,non,oui,90,,non,oui,cameras,non,2,oui
C5,parking client,oui,non,non,non,20,,oui,oui,internet,non,4,non
```
```python
# cameras.py cameras.csv date : relit un parc de caméras, côté droit puis côté sécurité
import csv, sys
jour = sys.argv[2]; total = 0
for c in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    o = lambda k: c[k] == "oui"; d, s = [], []
    if o("public") and not c["autorisation_fin"]: d.append("aucune autorisation préfectorale")
    elif o("public") and c["autorisation_fin"] < jour: d.append(f"autorisation finie le {c['autorisation_fin']}")
    if o("filme_repos"): d.append("filme un lieu de repos : à retirer")
    if o("filme_poste"): d.append("filme un poste de travail : recadrer sur le bien à protéger")
    if o("son"): d.append("enregistre le son en continu : à couper")
    if int(c["jours"]) > 30: d.append(f"conserve {c['jours']} jours : un mois au plus")
    if not o("panneau"): d.append("pas de panneau d'information")
    if not o("registre"): d.append("absente du registre des traitements")
    if c["reseau"] == "internet": s.append("accessible depuis Internet : urgent")
    elif c["reseau"] != "cameras": s.append(f"sur le réseau {c['reseau']} : à isoler")
    if o("mdp_defaut"): s.append("mot de passe d'usine : urgent")
    if int(c["firmware_ans"]) > 3: s.append(f"logiciel vieux de {c['firmware_ans']} ans")
    if not o("flux_chiffre"): s.append("flux en clair")
    print(f"{c['camera']} {c['emplacement']}" + ("" if d or s else " : rien à signaler")); total += len(d) + len(s)
    for t, l in (("droit", d), ("sécurité", s)):
        for x in l: print(f"   {t:9} {x}")
print(f"\n{total} point(s) à corriger")
```
Lancement : `python cameras.py cameras.csv 2026-12-27`
```text
C1 entree magasin : rien à signaler
C2 caisse
   droit     autorisation finie le 2026-03-01
   droit     filme un poste de travail : recadrer sur le bien à protéger
C3 salle de pause
   droit     filme un lieu de repos : à retirer
   droit     absente du registre des traitements
   sécurité  sur le réseau bureautique : à isoler
   sécurité  mot de passe d'usine : urgent
   sécurité  logiciel vieux de 6 ans
   sécurité  flux en clair
C4 quai de livraison
   droit     enregistre le son en continu : à couper
   droit     conserve 90 jours : un mois au plus
   droit     pas de panneau d'information
C5 parking client
   droit     aucune autorisation préfectorale
   sécurité  accessible depuis Internet : urgent
   sécurité  logiciel vieux de 4 ans
   sécurité  flux en clair

15 point(s) à corriger
```
**Par où commencer ?**
1. **C5 et C3**, tout de suite : accès depuis Internet et mot de passe d'usine. Débrancher en attendant.
2. **C3** encore : une salle de pause ne se filme pas. Le bon correctif est de **retirer** la caméra, pas de la mettre à jour.
3. **C2** : tout a l'air en ordre, mais l'autorisation est finie depuis mars. Personne ne prévient ; noter l'échéance dans un agenda partagé.
4. **C4** : 90 jours, sans doute la valeur par défaut de l'enregistreur.

**Limite** : le script contrôle des déclarations, pas des images. Le cadrage réel se vérifie devant l'écran. Aucune caméra n'a été testée, et cette fiche ne remplace pas un avis juridique.

## Fiches liées
- [[Zones_et_controle_d_acces]]
- [[Badges_et_lecteurs]]
- [[Fuite_de_donnees]]
- [[NTP_synchronisation_horaire]]

## Sources
- [S1] *La vidéosurveillance - vidéoprotection au travail*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/la-videosurveillance-videoprotection-au-travail
- [S2] *Vidéosurveillance sur la voie publique (F2517)*, Service Public (DILA), version vérifiée le 2026-01-06, 2026-01-06 — https://www.service-public.gouv.fr/particuliers/vosdroits/F2517
- [S3] *Autorisation d'installation d'un système de vidéoprotection*, Préfecture des Hauts-de-Seine, version consultée le 2026-12-27, 2026-12-27 — https://www.hauts-de-seine.gouv.fr/demarches/activites-reglementees-police-administrative-et-manifestations/autorisation-dinstallation-dun-systeme-de-videoprotection
- [S4] *La vidéoprotection*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/la-videosurveillance-videoprotection-sur-la-voie-publique
- [S5] *Video Capture (T1125)*, MITRE ATT&CK, version consultée le 2026-12-27, 2026-12-27 — https://attack.mitre.org/techniques/T1125/
- [S6] *Recommandations sur la sécurisation des systèmes de contrôle d'accès physique et de vidéoprotection (ANSSI-PA-72)*, ANSSI, version 2.2, 2025-04-08 — https://messervices.cyber.gouv.fr/documents-guides/recommandations-sur-la-s%C3%A9curisation-des-syst%C3%A8mes-de-contr%C3%B4le-d_acces-physique-et-vid%C3%A9oprotection-v2.2.pdf
