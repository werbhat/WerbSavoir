---
id: SAV-17-001
titre: Sécurité d'Android
domaine: 17_Mobiles
sous_domaine: Systemes
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Verified Boot"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-09-30"
    date: 2026-09-30
    url: https://source.android.com/docs/security/features/verifiedboot
  - titre: "Application Sandbox"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-12-16"
    date: 2026-12-16
    url: https://source.android.com/docs/security/app-sandbox
  - titre: "File-based encryption"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-12-16"
    date: 2026-12-16
    url: https://source.android.com/docs/security/features/encryption/file-based
  - titre: "Hardware-backed Keystore"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-12-16"
    date: 2026-12-16
    url: https://source.android.com/docs/security/features/keystore
  - titre: "Measure biometric unlock security"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-12-16"
    date: 2026-12-16
    url: https://source.android.com/docs/security/features/biometric/measure
  - titre: "App signing"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-12-16"
    date: 2026-12-16
    url: https://source.android.com/docs/security/features/apksigning
  - titre: "Use Google Play Protect to help keep your apps safe and your data private"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/googleplay/answer/2812853?hl=en
  - titre: "Android developer verification"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://developer.android.com/developer-verification
  - titre: "Mainline"
    organisme: Android Open Source Project (Google)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://source.android.com/docs/core/ota/modular-system
  - titre: "Android Security and Update Bulletins"
    organisme: Android Open Source Project (Google)
    version: "page du 2026-12-10"
    date: 2026-12-10
    url: https://source.android.com/docs/security/bulletin
  - titre: "Learn when you'll get software updates on Google Pixel phones"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/pixelphone/answer/4457705?hl=en
  - titre: "Improve device security with Advanced Protection for Android"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/android/answer/16339980?hl=en
  - titre: "Abuse Accessibility Features (T1453)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1453/
  - titre: "Input Capture (T1417)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1417/
  - titre: "Protected User Data (T1636)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1636/
  - titre: "Mobile Devices Threat Landscape since 2015"
    organisme: ANSSI / CERT-FR
    version: "CERTFR-2025-CTI-013"
    date: 2025-11-26
    url: https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
  - titre: "Protect your personal data against theft"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/android/answer/15146908?hl=en
  - titre: "SIM Card Swap (T1451)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1451/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sécurité d'Android

## L'essentiel en 3 lignes
- Android enferme chaque application dans son propre compte système, vérifie son démarrage et chiffre les fichiers. Les attaques courantes passent donc par **l'utilisateur** : une application installée hors du magasin, puis une autorisation de trop.
- L'autorisation la plus dangereuse est **l'accessibilité** : elle laisse une application lire l'écran et appuyer à votre place.
- Trois réglages font l'essentiel : mises à jour récentes, magasin officiel seulement, protections contre le vol activées. Les personnes exposées ajoutent la **Protection avancée** (Android 16).

## Fonctionnement
### Les couches de protection
```text
 Application A        Application B        <- un compte système (UID) chacune, SELinux, appels système filtrés
 ───────────────────────────────────────
 Services Android, autorisations           <- contrôle à l'exécution : caméra, micro, SMS, position
 ───────────────────────────────────────
 Noyau Linux                               <- fait respecter les cloisons
 ───────────────────────────────────────
 Démarrage vérifié (Verified Boot)         <- chaque étape contrôle la suivante
 ───────────────────────────────────────
 Matériel : TEE ou puce StrongBox          <- garde les clés, limite les essais de code
```

### Le démarrage vérifié
Chaque étape du démarrage contrôle la signature de la suivante, depuis une base matérielle jusqu'à la partition système. La **protection contre le retour en arrière** empêche de réinstaller une version ancienne et vulnérable [S1].

Au démarrage, l'écran renseigne sur l'état de l'appareil : un avertissement « chargeur déverrouillé » ou « système différent » signifie que cette garantie n'existe plus. Un téléphone d'occasion qui affiche ce message ne doit pas recevoir de données professionnelles.

### Le bac à sable
Android donne à chaque application un **identifiant d'utilisateur Linux** différent. Le noyau empêche alors une application de lire les fichiers d'une autre. Cette base a été renforcée au fil des versions [S2] :

| Version | Ajout |
|---|---|
| 5.0 | SELinux sépare les applications du système |
| 6.0 | Séparation étendue entre utilisateurs de l'appareil |
| 8.0 | Filtre des appels système (seccomp) pour toutes les applications |
| 9 | Un bac à sable SELinux **par application**, si elle vise l'API 28 ou plus |

La cloison dépend donc en partie de la version **visée** par l'application (`targetSdkVersion`). Une application qui vise une vieille version garde des règles plus souples, même sur un téléphone récent.

### Le chiffrement par fichier
Les appareils livrés avec Android 10 ou plus chiffrent **chaque fichier** avec des clés distinctes, au lieu d'un seul bloc [S3]. Deux zones en découlent :

| Zone | Disponible | Contenu type |
|---|---|---|
| *Device encrypted* | Dès le démarrage | Réveil, appels entrants, accessibilité |
| *Credential encrypted* | Après la **première saisie du code** | Messages, photos, données des applications |

Un téléphone éteint, ou rallumé sans que le code ait été saisi, est donc **bien mieux protégé** qu'un téléphone simplement verrouillé. C'est la raison du redémarrage automatique proposé par la Protection avancée.

### Le magasin de clés
Une application peut créer une clé qui **ne sort jamais** du matériel sécurisé : l'environnement d'exécution isolé (TEE), ou une puce séparée appelée **StrongBox**. L'**attestation** permet à un serveur de vérifier que la clé est bien dans le matériel et que le démarrage est intègre [S4]. C'est ce mécanisme qui rend solides les clés d'accès (*passkeys*).

### Code et biométrie
Toutes les biométries ne se valent pas. Android les classe selon des taux mesurés [S5] :

| Classe | Niveau | Retour obligatoire au code | Usage |
|---|---|---|---|
| 3, forte | Leurres acceptés : 7 % au plus ; erreur : 1 sur 50 000 | Au plus tard après 72 h | Déverrouiller **et** libérer une clé |
| 2, faible | Leurres acceptés : 7 à 20 % ; erreur : 1 sur 50 000 | Après 24 h, 4 h d'inactivité ou 3 échecs | Déverrouiller seulement |
| 1, confort | Au-delà | Idem | Déverrouiller seulement |

La biométrie **complète** le code et ne le remplace pas : sa vraie valeur est de rendre supportable un code long, saisi rarement.

### Les applications
- **Signature obligatoire.** Android refuse un paquet non signé, et refuse une mise à jour signée par une autre clé [S6]. La signature prouve la continuité de l'auteur, **pas son honnêteté** : n'importe qui peut créer sa clé.
- **Play Protect** analyse les applications, y compris celles qui viennent d'ailleurs, et peut les désactiver ou les retirer [S7].
- **Vérification des développeurs.** Depuis le 30 septembre 2026, dans certains pays et pour les magasins participants, une application doit venir d'un développeur identifié sur les appareils certifiés. L'extension au monde entier est annoncée pour 2027 [S8]. Jusque-là, ne pas compter dessus en France.

### Les mises à jour : trois canaux
| Canal | Contenu | Qui le livre |
|---|---|---|
| Correctif mensuel | Système, noyau, pilotes | Le **fabricant**, à son rythme |
| Mainline | Modules du système, sans mise à jour complète [S9] | Google, par le Play Store |
| Applications | Navigateur, messagerie | Play Store |

Le bulletin mensuel d'Android publie deux niveaux de correctif, par exemple `2026-12-01` et `2026-12-05` ; le second contient tout [S10]. Le niveau installé se lit dans **Paramètres > À propos du téléphone > Version d'Android**.

La **durée de suivi** se vérifie à l'achat, pas après. Google annonce 7 ans pour les Pixel 8 et suivants, 5 ans pour les Pixel 6a, 7, 7a et Fold [S11]. Chaque fabricant publie la sienne.

### La Protection avancée (Android 16)
Un seul interrupteur active un ensemble de défenses, et empêche de les retirer une par une [S12] :

| Domaine | Effet |
|---|---|
| Applications | Sources inconnues bloquées, Play Protect verrouillé, accessibilité réservée aux outils vérifiés |
| Mémoire | Protection matérielle contre les erreurs mémoire (MTE), si le téléphone la possède |
| Appareil | Redémarrage après 72 h sans déverrouillage, USB limité quand l'écran est verrouillé |
| Réseau | 2G coupée, pas de connexion automatique aux Wi-Fi non sûrs |
| Navigation | HTTPS imposé, optimiseur JavaScript coupé |
| Enquête | Journal d'intrusion chiffré de bout en bout, consultable après un incident |

La contrepartie est réelle : applications internes hors magasin, outils d'accessibilité non reconnus et zones couvertes en 2G seulement ne fonctionnent plus.

## Risques et attaques
### Le cheval de Troie bancaire, pas à pas
Le scénario revient d'une famille à l'autre ; il n'exploite **aucune faille** :

1. Un SMS ou une publicité mène à une fausse mise à jour ou à un faux service de livraison.
2. L'utilisateur accepte l'installation « depuis cette source ».
3. L'application réclame l'**accessibilité**, avec un prétexte.
4. Elle lit l'écran, pose de **faux écrans** par-dessus la banque, valide elle-même les autorisations suivantes et empêche sa désinstallation.
5. Elle lit le code reçu par SMS et l'envoie.

MITRE décrit cet abus sous T1453 et cite plusieurs familles : Anubis, Chameleon, qui force le retour au code pour le capter, et Crocodilus, vue en 2025 [S13]. La capture de saisie et les faux écrans relèvent de T1417 [S14], la lecture des SMS et des contacts de T1636 [S15].

### Les autres voies
| Attaque | Condition | Ce qui l'arrête |
|---|---|---|
| Logiciel espion commercial, parfois **sans clic** | Cible choisie, faille inconnue | Mise à jour immédiate, Protection avancée, redémarrage [S16] |
| Fausse antenne en 2G | Proximité, 2G active | Couper la 2G |
| Borne ou câble USB piégé | Téléphone branché et déverrouillé | Chargeur personnel, USB limité |
| Vol à l'arraché, écran allumé | Présence physique | Verrouillage sur détection de vol [S17] |
| Détournement de carte SIM | Opérateur trompé | Code à usage unique hors SMS [S18] |

### Les réglages d'une application qui trahissent un risque
Une application se décrit dans son fichier `AndroidManifest.xml`. Avant de déployer un outil interne ou un logiciel de prestataire, on y cherche : la combinaison accessibilité et superposition, le droit d'installer d'autres paquets, le mode débogage oublié, le trafic en clair, une version visée trop ancienne, un écran interne ouvert à tous. C'est l'objet de l'exercice.

### Ce que disent les sources sur la biométrie
Les avis divergent, pour des publics différents. Le CERT-FR conseille aux personnes **exposées** un mot de passe robuste et d'éviter la biométrie [S16]. Google s'appuie au contraire sur elle pour protéger les réglages sensibles après un vol [S17]. Pour un usage courant, un code long associé à une biométrie de classe 3 reste un bon choix. Pour une personne ciblée ou qui peut être contrainte, suivre le CERT-FR.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Installer les mises à jour dès leur sortie | Essentiel | Recommandation | CERT-FR [S16] |
| N'installer que depuis les magasins officiels, retirer l'inutile | Essentiel | Recommandation | CERT-FR [S16] |
| Refuser une demande d'accessibilité non justifiée | Essentiel | Recommandation | CERT-FR [S16] |
| Acheter un modèle dont la durée de suivi couvre l'usage prévu | Essentiel | Avis | WerbSavoir |
| Code d'au moins 6 chiffres, verrouillage rapide | Essentiel | Avis | WerbSavoir |
| Activer les verrouillages contre le vol | Essentiel | Avis | WerbSavoir, fonctions décrites par Google [S17] |
| Couper Wi-Fi, Bluetooth et NFC quand ils ne servent pas | Renforcé | Recommandation | CERT-FR [S16] |
| Codes à usage unique par application plutôt que par SMS | Renforcé | Recommandation | CERT-FR [S16] |
| Contrôler le manifeste des applications internes | Renforcé | Avis | WerbSavoir |
| Activer la Protection avancée pour les personnes exposées | Élevé | Recommandation | CERT-FR [S16] |
| Éteindre puis rallumer régulièrement le téléphone | Élevé | Recommandation | CERT-FR [S16] |

### Vérifier son téléphone en cinq minutes
Les libellés changent selon le fabricant ; la recherche dans les paramètres les retrouve.

1. **Version d'Android** : le niveau de correctif a moins de deux ou trois mois.
2. **Accessibilité > applications téléchargées** : la liste est vide, ou chaque ligne est connue.
3. **Accès spécial des applications** : regarder « installer des applis inconnues », « superposition », « accès aux notifications », « administration de l'appareil ».
4. **Play Protect** : analyse active, dernière analyse récente.
5. **Google > Protection contre le vol** : les verrouillages sont activés.
6. **Localiser** : le téléphone apparaît bien depuis un autre appareil.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : deux manifestes fictifs écrits à la main, aucune application réelle, conteneur sans réseau.

**But** : reconnaître une application dangereuse avant de l'installer, sur ce qu'elle demande.

La première, une « lampe de poche », accumule les droits d'un cheval de Troie :
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="test.lab.lampe">
  <uses-sdk android:minSdkVersion="24" android:targetSdkVersion="29"/>
  <uses-permission android:name="android.permission.CAMERA"/>
  <uses-permission android:name="android.permission.INTERNET"/>
  <uses-permission android:name="android.permission.RECEIVE_SMS"/>
  <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW"/>
  <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/>
  <application android:allowBackup="true" android:debuggable="true" android:usesCleartextTraffic="true">
    <service android:name=".Aide" android:exported="true" android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"/>
    <activity android:name=".Reglages" android:exported="true"/>
    <activity android:name=".Accueil" android:exported="true">
      <intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>
    </activity>
  </application>
</manifest>
```
La seconde, `notes.xml`, vise une version récente et ne demande que le réseau. Le script compare :
```python
# manifeste.py fichier.xml ... : ce que demande une application Android, et les mélanges à risque
import sys, xml.etree.ElementTree as ET
A = "{http://schemas.android.com/apk/res/android}"
SENSIBLES = {"RECEIVE_SMS": "lit les SMS reçus", "READ_SMS": "lit les SMS", "SYSTEM_ALERT_WINDOW": "dessine par-dessus les autres applications",
    "REQUEST_INSTALL_PACKAGES": "installe d'autres applications", "CAMERA": "appareil photo", "RECORD_AUDIO": "micro", "READ_CONTACTS": "contacts",
    "ACCESS_FINE_LOCATION": "position précise", "ACCESS_BACKGROUND_LOCATION": "position en continu", "READ_CALL_LOG": "journal d'appels"}
SERVICES = {"BIND_ACCESSIBILITY_SERVICE": "lit et pilote l'écran (accessibilité)", "BIND_DEVICE_ADMIN": "administre l'appareil", "BIND_NOTIFICATION_LISTENER_SERVICE": "lit les notifications"}
for f in sys.argv[1:]:
    m = ET.parse(f).getroot(); app = m.find("application"); court = lambda v: (v or "").split(".")[-1]
    perms = {court(p.get(A + "name")) for p in m.iter("uses-permission")}
    services = {court(s.get(A + "permission")) for s in app if s.get(A + "permission")}
    print("==", m.get("package"))
    for p in sorted(perms & set(SENSIBLES)): print("  demande  :", SENSIBLES[p])
    for s in sorted(services & set(SERVICES)): print("  service  :", SERVICES[s])
    acces = "BIND_ACCESSIBILITY_SERVICE" in services
    if acces and "SYSTEM_ALERT_WINDOW" in perms: print("  DANGER   : accessibilité + superposition = faux écrans et saisie captée")
    if (acces or "RECEIVE_SMS" in perms) and "INTERNET" in perms: print("  DANGER   : peut lire un code reçu et l'envoyer")
    if "REQUEST_INSTALL_PACKAGES" in perms: print("  DANGER   : peut proposer d'installer autre chose après coup")
    for a, note in (("debuggable", "laissée en mode débogage"), ("usesCleartextTraffic", "trafic en clair permis"), ("allowBackup", "données copiables par sauvegarde")):
        if app.get(A + a) == "true": print("  réglage  :", note)
    for c in app:
        lanceur = any(k.get(A + "name", "").endswith("LAUNCHER") for k in c.iter("category"))
        if c.get(A + "exported") == "true" and not lanceur and not c.get(A + "permission"): print(f"  exposé   : {c.tag} {c.get(A + 'name')} ouvert aux autres applications sans contrôle")
    cible = int(m.find("uses-sdk").get(A + "targetSdkVersion"))
    if cible < 33: print(f"  ancien   : vise l'API {cible}, donc des règles d'accès plus souples")
```
Lancement : `python manifeste.py appli.xml notes.xml`
```text
== test.lab.lampe
  demande  : appareil photo
  demande  : lit les SMS reçus
  demande  : installe d'autres applications
  demande  : dessine par-dessus les autres applications
  service  : lit et pilote l'écran (accessibilité)
  DANGER   : accessibilité + superposition = faux écrans et saisie captée
  DANGER   : peut lire un code reçu et l'envoyer
  DANGER   : peut proposer d'installer autre chose après coup
  réglage  : laissée en mode débogage
  réglage  : trafic en clair permis
  réglage  : données copiables par sauvegarde
  exposé   : activity .Reglages ouvert aux autres applications sans contrôle
  ancien   : vise l'API 29, donc des règles d'accès plus souples
== test.lab.notes
```
**À retenir**
- Aucune autorisation n'est coupable seule. C'est le **mélange** qui parle : accessibilité et superposition, SMS et réseau.
- L'application de notes ne déclenche rien : l'outil ne crie pas au loup.
- Le manifeste dit ce qu'une application **peut** faire, pas ce qu'elle fait. Une application propre ici peut encore être malveillante.

**Pour aller plus loin** : dans un vrai paquet, le manifeste est en format binaire. L'outil `apkanalyzer` du kit de développement Android l'affiche en clair. Le script lit seulement un manifeste texte ; il n'a **pas** été essayé sur un paquet réel, et aucun réglage de cette fiche n'a été testé sur un téléphone.

## Fiches liées
- [[Securite_d_iOS_et_iPadOS]]
- [[Gerer_une_flotte_MDM]]
- [[Telephone_personnel_au_travail]]
- [[Telephone_perdu_vole_ou_espionne]]

## Sources
- [S1] *Verified Boot*, Android Open Source Project (Google), version page du 2026-09-30, 2026-09-30 — https://source.android.com/docs/security/features/verifiedboot
- [S2] *Application Sandbox*, Android Open Source Project (Google), version page du 2026-12-16, 2026-12-16 — https://source.android.com/docs/security/app-sandbox
- [S3] *File-based encryption*, Android Open Source Project (Google), version page du 2026-12-16, 2026-12-16 — https://source.android.com/docs/security/features/encryption/file-based
- [S4] *Hardware-backed Keystore*, Android Open Source Project (Google), version page du 2026-12-16, 2026-12-16 — https://source.android.com/docs/security/features/keystore
- [S5] *Measure biometric unlock security*, Android Open Source Project (Google), version page du 2026-12-16, 2026-12-16 — https://source.android.com/docs/security/features/biometric/measure
- [S6] *App signing*, Android Open Source Project (Google), version page du 2026-12-16, 2026-12-16 — https://source.android.com/docs/security/features/apksigning
- [S7] *Use Google Play Protect to help keep your apps safe and your data private*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/googleplay/answer/2812853?hl=en
- [S8] *Android developer verification*, Google, version consultée le 2026-12-27, 2026-12-27 — https://developer.android.com/developer-verification
- [S9] *Mainline*, Android Open Source Project (Google), version consultée le 2026-12-27, 2026-12-27 — https://source.android.com/docs/core/ota/modular-system
- [S10] *Android Security and Update Bulletins*, Android Open Source Project (Google), version page du 2026-12-10, 2026-12-10 — https://source.android.com/docs/security/bulletin
- [S11] *Learn when you'll get software updates on Google Pixel phones*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/pixelphone/answer/4457705?hl=en
- [S12] *Improve device security with Advanced Protection for Android*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/android/answer/16339980?hl=en
- [S13] *Abuse Accessibility Features (T1453)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1453/
- [S14] *Input Capture (T1417)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1417/
- [S15] *Protected User Data (T1636)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1636/
- [S16] *Mobile Devices Threat Landscape since 2015*, ANSSI / CERT-FR, version CERTFR-2025-CTI-013, 2025-11-26 — https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
- [S17] *Protect your personal data against theft*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/android/answer/15146908?hl=en
- [S18] *SIM Card Swap (T1451)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1451/
