---
id: SAV-17-003
titre: Gérer une flotte de mobiles (MDM)
domaine: 17_Mobiles
sous_domaine: Gestion
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Intro to device management"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/intro-to-mdm-profiles-depc0aadd3fe/web
  - titre: "SP 800-124 Rev. 2 - Guidelines for Managing the Security of Mobile Devices in the Enterprise"
    organisme: NIST
    version: "Rev. 2"
    date: 2023-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-124r2.pdf
  - titre: "Android Enterprise : Overview"
    organisme: Google
    version: "page du 2025-08-28"
    date: 2025-08-28
    url: https://developers.google.com/android/work/overview
  - titre: "User Enrollment and device management"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/user-enrollment-and-mdm-dep23db2037d/web
  - titre: "Automated Device Enrollment and device management"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/automated-device-enrollment-management-dep73069dd57/web
  - titre: "About Apple device supervision"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/about-device-supervision-dep1d89f0bff/web
  - titre: "Zero-touch enrollment for IT admins"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/work/android/answer/7514005?hl=en
  - titre: "Intro to declarative device management and Apple devices"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/intro-to-declarative-device-management-depb1bab77f8/web
  - titre: "App protection policies overview"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/mem/intune/apps/app-protection-policy
  - titre: "BYOD : quelles sont les bonnes pratiques ?"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/byod-quelles-sont-les-bonnes-pratiques
  - titre: "Guide de la sécurité des données personnelles, fiche 7"
    organisme: CNIL
    version: "édition 2024"
    date: 2024-03
    url: https://www.cnil.fr/sites/default/files/2024-03/cnil_guide_securite_personnelle_2024.pdf
  - titre: "Android Management API : enterprises.policies"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://developers.google.com/android/management/reference/rest/v1/enterprises.policies
  - titre: "Android Management API : PasswordRequirements"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://developers.google.com/android/management/reference/rest/v1/PasswordRequirements
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Gérer une flotte de mobiles (MDM)

## L'essentiel en 3 lignes
- Un outil de gestion (**MDM**, ou EMM) inscrit les téléphones, pousse des réglages et des applications, vérifie leur état et efface en cas de perte.
- Le choix décisif vient **avant** l'outil : qui possède l'appareil, et quel mode d'inscription. Il fixe ce que l'entreprise peut voir et faire.
- Le serveur de gestion peut effacer tout le parc : ses comptes administrateurs se protègent **comme ceux d'un annuaire**.

## Fonctionnement
### Le trajet d'un ordre
```text
 Administrateur ──► serveur MDM ──► service de notification ──► téléphone
                        ▲           (Apple APNs, Google)            │
                        └────── il se connecte, prend ses ordres ◄──┘
                                 et rend compte de son état
```
Le serveur ne pousse pas l'ordre directement : il réveille l'appareil, qui vient le chercher. Un téléphone **éteint, sans réseau ou désinscrit** n'exécute donc rien. Apple le précise : appareil allumé, inscrit, capable de joindre son service de notification, et **certificat APNs valide** [S1]. Ce certificat expire : s'il n'est pas renouvelé, tout le parc Apple devient muet.

### À qui est l'appareil ?
Le NIST distingue plusieurs modèles [S2] :

| Modèle | Propriétaire | Usage privé | Contrôle possible | Convient à |
|---|---|---|---|---|
| Entreprise strict | Entreprise | Non | Total | Poste sensible, terrain, caisse |
| **COPE** | Entreprise | Toléré | Fort | La plupart des salariés équipés |
| **CYOD** | Variable | Oui | Moyen | Choix dans une liste de modèles approuvés |
| **BYOD** | Salarié | Oui | Limité à la partie professionnelle | Accès léger, voir [[Telephone_personnel_au_travail]] |

Pour un premier parc, COPE offre le meilleur équilibre : l'entreprise choisit des modèles suivis longtemps et garde la maîtrise, sans imposer deux téléphones.

### Les modes d'inscription
**Android** [S3] :
| Mode | Pour | Ce que l'entreprise gère |
|---|---|---|
| Profil professionnel, appareil personnel | BYOD | Le profil seulement |
| Profil professionnel, appareil de l'entreprise | COPE | Le profil, et quelques réglages de l'appareil |
| Gestion complète | Entreprise strict | Tout |
| Appareil dédié | Kiosque, scanner | Tout, une ou quelques applications |

**Apple** :
| Mode | Pour | Ce que l'entreprise gère |
|---|---|---|
| Inscription par l'utilisateur | BYOD | Ses comptes, réglages et données seulement [S4] |
| Inscription de l'appareil | Intermédiaire | Davantage de réglages |
| **Inscription automatisée** | Appareil acheté par l'entreprise | Tout, avec **supervision** ; le retrait peut être interdit [S5] |

La **supervision** ouvre les restrictions les plus fortes. Elle s'obtient par l'inscription automatisée ou par Apple Configurator, ce dernier **effaçant** l'appareil [S6]. La décider avant de distribuer les téléphones : après, il faudra tous les reprendre.

### L'inscription sans contact
L'acheteur fait enregistrer les numéros des appareils chez Google ou Apple. Au premier allumage, **et après chaque remise à zéro**, le téléphone retrouve seul le serveur de l'entreprise :
- **Android zero-touch** : Android 9 ou plus, appareil acheté chez un revendeur agréé [S7] ;
- **Apple Business** avec inscription automatisée [S5].

C'est aussi une protection contre le vol : un appareil effacé redemande la gestion de l'entreprise. En contrepartie, il faut **retirer l'appareil du portail** avant de le revendre ou de le donner.

### Gestion déclarative chez Apple
Dans l'ancien modèle, le serveur interroge et ordonne. Dans le modèle déclaratif, l'appareil reçoit l'**état attendu**, l'applique lui-même et signale ses changements [S8]. Le suivi devient plus rapide et résiste mieux aux coupures. Vérifier que l'outil choisi le prend en charge.

### Gérer l'application plutôt que l'appareil
La gestion d'applications (**MAM**) protège seulement les données professionnelles **dans** les applications : code à l'ouverture, copie interdite vers le privé, effacement sélectif. Chez Microsoft Intune, elle fonctionne **sans inscrire** l'appareil [S9]. C'est souvent la réponse la plus simple pour un téléphone personnel qui ne lit que le courrier.

## Risques et attaques
| Menace | Effet | Parade |
|---|---|---|
| **Compte administrateur du MDM volé** | Effacement du parc, application piégée poussée partout | Authentification multifacteur, comptes dédiés, droits découpés [S2] |
| Administrateur malveillant | Idem | Double validation pour l'effacement de masse, journal exporté |
| Profil de gestion frauduleux | Téléphone confié à un inconnu | Bloquer l'ajout de profils ; former |
| Appareil modifié (root, jailbreak) | Les contrôles mentent | Attestation matérielle, accès refusé |
| Appareil muet depuis des semaines | Il n'a reçu ni correctif ni ordre | Suspension automatique de l'accès |
| Téléphone en fin de suivi | Failles jamais corrigées | Date de fin connue à l'achat, remplacement prévu |
| Contournement | Messagerie ouverte sur un appareil hors gestion | Accès conditionnel : pas de conformité, pas d'accès |

### L'effacement à distance n'est pas une garantie
Le NIST le qualifie de **fondamentalement peu fiable** s'il est seul : le voleur peut lire les données avant, ou éteindre l'appareil pour ne jamais recevoir l'ordre [S2]. La vraie protection est en amont : chiffrement, code solide, peu de données sur l'appareil. L'effacement vient **en plus**, et la révocation des sessions côté serveur compte davantage, car elle marche même si le téléphone est éteint.

### Effacement complet ou sélectif
| Type | Retire | À utiliser |
|---|---|---|
| Sélectif | Comptes, applications et données professionnels | Départ d'un salarié, BYOD |
| Complet | Tout, y compris les photos privées | Appareil de l'entreprise, perte avérée |

Effacer des données privées pose un problème juridique, souligné par le NIST [S2] et tranché par la CNIL pour le BYOD : la partie professionnelle seulement [S10].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Inventorier les appareils et choisir un modèle de déploiement | Essentiel | Recommandation | NIST SP 800-124r2 [S2] |
| Sécuriser complètement un appareil **avant** de le remettre | Essentiel | Recommandation | NIST SP 800-124r2 [S2] |
| Tenir à jour système et applications, avec un groupe pilote | Essentiel | Recommandation | NIST SP 800-124r2 [S2] |
| Authentification multifacteur pour les administrateurs du MDM | Essentiel | Recommandation | NIST SP 800-124r2 [S2] |
| Utiliser un MDM pour uniformiser les réglages, appareils personnels compris | Essentiel | Recommandation | CNIL, guide 2024 [S11] |
| Refuser l'accès à un appareil modifié ou trop ancien | Renforcé | Recommandation | NIST SP 800-124r2 [S2] |
| Réponse graduée : prévenir, suspendre, effacer | Renforcé | Recommandation | NIST SP 800-124r2 [S2] |
| Ne pas compter sur le seul effacement à distance | Renforcé | Recommandation | NIST SP 800-124r2 [S2] |
| Inscription automatisée et supervision des appareils achetés | Renforcé | Avis | WerbSavoir |
| Examiner les applications avant de les autoriser | Renforcé | Recommandation | NIST SP 800-124r2 [S2] |
| Double validation de tout effacement de masse | Élevé | Avis | WerbSavoir |
| Détection de menace mobile (MTD) reliée au MDM | Élevé | Recommandation | NIST SP 800-124r2 [S2] |

### Un socle de départ
| Réglage | Valeur proposée | Pourquoi |
|---|---|---|
| Code | 6 chiffres au moins, pas de suite simple | Résiste à l'observation et à quelques essais |
| Verrouillage | 2 minutes au plus | Limite le vol écran ouvert |
| Correctif | Alerte à 60 jours, suspension à 180 | Laisse le temps au fabricant, borne le risque |
| Contact | Suspension après 30 jours de silence | Un appareil muet n'est plus maîtrisé |
| Applications | Magasin géré, sources inconnues interdites | Coupe la voie principale des chevaux de Troie |
| USB | Transfert de fichiers interdit | Évite la fuite et l'attaque par câble |
| Sauvegarde | Données professionnelles exclues du nuage privé | Elles échapperaient à l'entreprise |

Ces valeurs sont un **avis** ; elles se règlent selon le parc.

Voici ce socle en partie traduit pour l'interface de gestion d'Android. Les noms viennent de la documentation de Google [S12] [S13] :
```json
{
  "minimumApiLevel": 34,
  "passwordPolicies": [{ "passwordScope": "SCOPE_DEVICE", "passwordQuality": "COMPLEXITY_HIGH" }],
  "systemUpdate": { "type": "AUTOMATIC" },
  "advancedSecurityOverrides": {
    "untrustedAppsPolicy": "DISALLOW_INSTALL",
    "googlePlayProtectVerifyApps": "VERIFY_APPS_ENFORCED",
    "developerSettings": "DEVELOPER_SETTINGS_DISABLED"
  },
  "deviceConnectivityManagement": { "usbDataAccess": "DISALLOW_USB_FILE_TRANSFER" },
  "crossProfilePolicies": { "crossProfileCopyPaste": "COPY_FROM_WORK_TO_PERSONAL_DISALLOWED" },
  "policyEnforcementRules": [{
    "settingName": "passwordPolicies",
    "blockAction": { "blockAfterDays": 1 },
    "wipeAction": { "wipeAfterDays": 10, "preserveFrp": true }
  }]
}
```
La dernière règle est **graduée** : blocage après un jour de code non conforme, effacement après dix. Google impose que le délai d'effacement soit plus long que celui du blocage [S12]. Cette politique n'a **pas** été appliquée à un vrai parc.

### Déployer en six étapes
1. **Inventorier** les téléphones qui lisent déjà le courrier : il y en a toujours plus que prévu.
2. **Choisir** le modèle, puis le mode d'inscription, puis l'outil. Pas l'inverse.
3. **Informer** les salariés : ce que l'entreprise voit, ce qu'elle ne voit pas.
4. **Piloter** avec dix volontaires variés, dont un réticent.
5. **Imposer** par l'accès conditionnel, service par service.
6. **Tester** chaque trimestre un effacement réel sur un appareil de prêt, et la restauration.

### Au départ d'un salarié
Révoquer les sessions, effacer la partie professionnelle, récupérer l'appareil, vérifier que le compte Apple ou Google **personnel** en est retiré (sinon il reste verrouillé), remettre à zéro, réattribuer.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : inventaire fictif, conteneur sans réseau, aucun appareil réel.

**But** : transformer un inventaire en décisions, comme le ferait un moteur de conformité.
```csv
appareil,proprietaire,systeme,version,correctif,chiffre,code,integrite,gestion,dernier_contact,version_max
T-01,entreprise,android,16,2026-12-01,oui,6,ok,complete,2026-12-26,16
T-02,entreprise,android,14,2026-03-01,oui,6,ok,complete,2026-12-26,16
T-03,personnel,android,15,2026-11-01,oui,4,ok,profil,2026-12-20,16
T-04,entreprise,ios,27.3.1,2026-12-21,oui,6,ok,supervise,2026-11-02,27
T-05,personnel,android,16,2026-12-01,oui,6,ECHEC,profil,2026-12-26,16
T-06,entreprise,ios,26.7,2026-09-15,oui,0,ok,supervise,2026-12-26,27
T-07,entreprise,android,12,2024-02-01,oui,6,ok,complete,2026-12-25,12
```
```python
# conformite.py parc.csv date : état de chaque appareil et action graduée
import csv, sys
from datetime import date
AUJ = date.fromisoformat(sys.argv[2]); jours = lambda d: (AUJ - date.fromisoformat(d)).days
bilan = {}
for a in csv.DictReader(open(sys.argv[1], encoding="utf-8")):
    e = []                                                           # (gravité, motif)
    if a["integrite"] != "ok": e.append((3, "système modifié (root, jailbreak)"))
    if a["chiffre"] != "oui": e.append((3, "non chiffré"))
    if int(a["code"]) == 0: e.append((3, "aucun code"))
    elif int(a["code"]) < 6: e.append((1, f"code de {a['code']} chiffres"))
    j = jours(a["correctif"])
    if j > 180: e.append((2, f"correctif de {j} jours"))
    elif j > 60: e.append((1, f"correctif de {j} jours"))
    if j > 60 and a["version"].split(".")[0] == a["version_max"]: e.append((2, "plus de mise à jour possible : à remplacer"))
    if jours(a["dernier_contact"]) > 30: e.append((2, f"muet depuis {jours(a['dernier_contact'])} jours"))
    g = max((x[0] for x in e), default=0)
    action = ["conforme", "prévenir l'utilisateur", "suspendre l'accès", "bloquer l'accès"][g]
    if g == 3: action += ", effacer " + ("le profil professionnel SEULEMENT" if a["proprietaire"] == "personnel" else "si non corrigé")
    bilan[g] = bilan.get(g, 0) + 1
    print(f"{a['appareil']} {a['proprietaire']:10} {action:58} {' ; '.join(x[1] for x in e)}")
print(f"\nconformes : {bilan.get(0, 0)} sur {sum(bilan.values())}")
```
Lancement : `python conformite.py parc.csv 2026-12-27`
```text
T-01 entreprise conforme                                                   
T-02 entreprise suspendre l'accès                                          correctif de 301 jours
T-03 personnel  prévenir l'utilisateur                                     code de 4 chiffres
T-04 entreprise suspendre l'accès                                          muet depuis 55 jours
T-05 personnel  bloquer l'accès, effacer le profil professionnel SEULEMENT système modifié (root, jailbreak)
T-06 entreprise bloquer l'accès, effacer si non corrigé                    aucun code ; correctif de 103 jours
T-07 entreprise suspendre l'accès                                          correctif de 1060 jours ; plus de mise à jour possible : à remplacer

conformes : 1 sur 7
```
**À lire dans le résultat**
- **T-05** est à jour et bien verrouillé, mais son système est modifié : le reste de ses déclarations ne vaut plus rien. C'est un appareil **personnel**, donc seul le profil professionnel est effacé.
- **T-07** dit « chiffré, intègre, code de 6 ». Il est pourtant sans correctif depuis près de trois ans et n'en aura plus : aucun réglage ne le sauvera.
- **T-04** semble parfait, mais ses informations ont 55 jours. Un état ancien n'est pas une preuve.

**À essayer** : passer le seuil de 180 à 90 jours, puis compter les personnes bloquées. Une règle trop dure le premier jour se fait contourner ; prévenir d'abord, durcir ensuite.

**Limite** : le script imite la logique, il ne se connecte à aucun MDM.

## Fiches liées
- [[Telephone_personnel_au_travail]]
- [[Securite_d_Android]]
- [[Securite_d_iOS_et_iPadOS]]
- [[Telephone_perdu_vole_ou_espionne]]

## Sources
- [S1] *Intro to device management*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/intro-to-mdm-profiles-depc0aadd3fe/web
- [S2] *SP 800-124 Rev. 2 - Guidelines for Managing the Security of Mobile Devices in the Enterprise*, NIST, version Rev. 2, 2023-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-124r2.pdf
- [S3] *Android Enterprise : Overview*, Google, version page du 2025-08-28, 2025-08-28 — https://developers.google.com/android/work/overview
- [S4] *User Enrollment and device management*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/user-enrollment-and-mdm-dep23db2037d/web
- [S5] *Automated Device Enrollment and device management*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/automated-device-enrollment-management-dep73069dd57/web
- [S6] *About Apple device supervision*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/about-device-supervision-dep1d89f0bff/web
- [S7] *Zero-touch enrollment for IT admins*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/work/android/answer/7514005?hl=en
- [S8] *Intro to declarative device management and Apple devices*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/intro-to-declarative-device-management-depb1bab77f8/web
- [S9] *App protection policies overview*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/mem/intune/apps/app-protection-policy
- [S10] *BYOD : quelles sont les bonnes pratiques ?*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/byod-quelles-sont-les-bonnes-pratiques
- [S11] *Guide de la sécurité des données personnelles, fiche 7*, CNIL, version édition 2024, 2024-03 — https://www.cnil.fr/sites/default/files/2024-03/cnil_guide_securite_personnelle_2024.pdf
- [S12] *Android Management API : enterprises.policies*, Google, version consultée le 2026-12-27, 2026-12-27 — https://developers.google.com/android/management/reference/rest/v1/enterprises.policies
- [S13] *Android Management API : PasswordRequirements*, Google, version consultée le 2026-12-27, 2026-12-27 — https://developers.google.com/android/management/reference/rest/v1/PasswordRequirements
