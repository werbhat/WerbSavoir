---
id: SAV-17-002
titre: Sécurité d'iOS et iPadOS
domaine: 17_Mobiles
sous_domaine: Systemes
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Boot process for iPad and iPhone devices"
    organisme: Apple
    version: "page du 2021-02-18"
    date: 2021-02-18
    url: https://support.apple.com/guide/security/boot-process-for-iphone-and-ipad-devices-secb3000f149/web
  - titre: "Apple security releases"
    organisme: Apple
    version: "page du 2026-12-21"
    date: 2026-12-21
    url: https://support.apple.com/en-us/100100
  - titre: "The Secure Enclave"
    organisme: Apple
    version: "page du 2024-12-19"
    date: 2024-12-19
    url: https://support.apple.com/guide/security/the-secure-enclave-sec59b0b31ff/web
  - titre: "Data Protection overview"
    organisme: Apple
    version: "page du 2026-08-03"
    date: 2026-08-03
    url: https://support.apple.com/guide/security/data-protection-overview-secf6276da8a/web
  - titre: "Data Protection classes"
    organisme: Apple
    version: "page du 2024-12-19"
    date: 2024-12-19
    url: https://support.apple.com/guide/security/data-protection-classes-secb010e978a/web
  - titre: "Passcodes and passwords"
    organisme: Apple
    version: "page du 2024-12-19"
    date: 2024-12-19
    url: https://support.apple.com/guide/security/passcodes-and-passwords-sec20230a10d/web
  - titre: "Security of runtime process in iOS, iPadOS, and visionOS"
    organisme: Apple
    version: "page du 2024-12-19"
    date: 2024-12-19
    url: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
  - titre: "App security overview"
    organisme: Apple
    version: "page du 2026-01-28"
    date: 2026-01-28
    url: https://support.apple.com/guide/security/app-security-overview-sec35dd877d0/web
  - titre: "About alternative app distribution"
    organisme: Apple
    version: "page du 2026-10-26"
    date: 2026-10-26
    url: https://support.apple.com/en-us/118110
  - titre: "Device management restrictions for iPhone and iPad devices"
    organisme: Apple
    version: "page du 2025-12-17"
    date: 2025-12-17
    url: https://support.apple.com/guide/deployment/restrictions-for-iphone-and-ipad-dep0f7dd3d8/web
  - titre: "About Background Security Improvements"
    organisme: Apple
    version: "page du 2026-09-14"
    date: 2026-09-14
    url: https://support.apple.com/en-us/102657
  - titre: "About Lockdown Mode"
    organisme: Apple
    version: "page du 2026-09-14"
    date: 2026-09-14
    url: https://support.apple.com/en-us/105120
  - titre: "About Stolen Device Protection for iPhone"
    organisme: Apple
    version: "page du 2026-12-01"
    date: 2026-12-01
    url: https://support.apple.com/en-us/120340
  - titre: "iCloud data security overview"
    organisme: Apple
    version: "page du 2026-01-05"
    date: 2026-01-05
    url: https://support.apple.com/en-us/102651
  - titre: "Mobile Devices Threat Landscape since 2015"
    organisme: ANSSI / CERT-FR
    version: "CERTFR-2025-CTI-013"
    date: 2025-11-26
    url: https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
  - titre: "About Apple threat notifications and protecting against mercenary spyware"
    organisme: Apple
    version: "page du 2026-08-13"
    date: 2026-08-13
    url: https://support.apple.com/en-us/102174
  - titre: "Update your iPhone or iPad"
    organisme: Apple
    version: "page du 2026-09-15"
    date: 2026-09-15
    url: https://support.apple.com/en-us/118575
  - titre: "Activation Lock for iPhone and iPad"
    organisme: Apple
    version: "page du 2026-12-14"
    date: 2026-12-14
    url: https://support.apple.com/en-us/108794
  - titre: "Use Safety Check"
    organisme: Apple
    version: "page du 2026-12-01"
    date: 2026-12-01
    url: https://support.apple.com/guide/personal-safety/safety-check-iphone-ios-16-ips2aad835e1/web
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sécurité d'iOS et iPadOS

## L'essentiel en 3 lignes
- iOS repose sur une chaîne de démarrage signée, une puce séparée pour les clés (**Secure Enclave**) et des fichiers chiffrés selon l'état de verrouillage. Le **code** reste la pièce maîtresse : il protège les clés.
- Les deux risques courants sont le **code observé puis le téléphone volé**, et le **profil de configuration** accepté sans le lire.
- À activer partout : mises à jour automatiques, protection en cas de vol, localisation. Le **mode Isolement** est réservé aux personnes ciblées.

## Fonctionnement
### Du bouton d'allumage à l'application
```text
 Boot ROM  ──► iBoot ──► noyau ──► volume système en lecture seule ──► applications
 gravée dans     signé      signé       signé                             signées, isolées
 la puce                                                       
        └── une étape au contrôle raté : arrêt, puis mode de récupération
```
Le code gravé dans la puce est la **racine de confiance** ; chaque étape vérifie la suivante [S1]. Apple signe chaque mise à jour au moment de l'installation, et iOS **ne permet pas de revenir** à la version précédente [S2].

### La Secure Enclave
C'est un processeur à part, avec sa propre mémoire et son propre système, présent depuis l'iPhone 5s [S3]. Elle garde l'identifiant unique de la puce, traite l'empreinte et le visage, et **compte les essais de code**. Le système principal lui demande un service ; il ne voit jamais les clés.

### Le chiffrement et ses quatre classes
Chaque fichier reçoit sa **clé de 256 bits**, elle-même protégée par la clé d'une classe [S4]. La classe dit **quand** le fichier est lisible [S5] :

| Classe | Lisible | Exemple d'usage |
|---|---|---|
| A, complète | Appareil déverrouillé seulement ; clé effacée environ 10 s après le verrouillage | Fichiers que l'application veut les plus protégés |
| B, sauf si ouvert | Un fichier déjà ouvert peut continuer à s'écrire | Pièce jointe en cours de réception |
| C, après la première ouverture | Du premier déverrouillage jusqu'à l'extinction. **Valeur par défaut** des applications | La plupart des données |
| D, aucune | Toujours | Ce qui doit marcher dès l'allumage |

La conséquence pratique est la même que sur Android : un iPhone **éteint**, ou rallumé sans saisie du code, protège les classes A, B et C. Un iPhone verrouillé dans la poche ne protège vraiment que la classe A. Avant un passage à risque, l'éteindre a donc un sens.

### Le code
Chaque essai coûte environ 80 ms de calcul dans la puce, qu'on ne peut pas paralléliser ailleurs. Apple estime qu'essayer tous les codes de **6 caractères** alphanumériques (minuscules et chiffres) prendrait plus de cinq ans et demi [S6]. Des délais s'ajoutent sur l'écran :

| Essais ratés | Attente |
|---|---|
| 1 à 3 | Aucune |
| 4 | 1 minute |
| 5 | 5 minutes |
| 6 | 15 minutes |
| 7 | 1 heure |
| 8 | 3 heures |
| 9 | 8 heures |
| 10 | Bloqué : passer par un ordinateur, ou effacement si l'option est active |

Le réglage « Effacer les données » efface après 10 essais. Il convient à un appareil professionnel sauvegardé, moins à un téléphone que des enfants manipulent.

### Les applications
Une application est signée, tourne dans un **bac à sable** et ne voit que ses fichiers. Elle passe par des services du système pour le reste, et le système est monté en lecture seule [S7]. Apple examine les applications de l'App Store [S8].

Dans l'**Union européenne**, au Japon et au Brésil, d'autres magasins sont possibles. Ces applications passent par une **notarisation**, un contrôle de base moins étendu que l'examen de l'App Store [S9]. Le bac à sable reste le même ; le filtre à l'entrée est plus léger. En entreprise, ce point se règle par restriction sur les appareils supervisés [S10].

### Les mises à jour
| Type | Contenu | Remarque |
|---|---|---|
| Version d'iOS | Fonctions et correctifs | Au 21 décembre 2026 : 27.3.1 ; la branche 26 reçoit encore des correctifs sur certains appareils [S2] |
| **Améliorations de la sécurité en arrière-plan** | Petits correctifs de composants comme Safari et WebKit, entre deux versions | Depuis iOS 26.1 ; laisser l'installation automatique [S11] |

### Le mode Isolement
Il réduit fortement la surface d'attaque, au prix du confort [S12] :

| Domaine | Effet |
|---|---|
| Messages | La plupart des pièces jointes et les aperçus de liens sont bloqués |
| Web | Technologies complexes coupées ; certains sites s'affichent mal |
| FaceTime | Appels d'inconnus bloqués |
| Réseau | 2G et 3G coupées, pas de connexion automatique aux Wi-Fi non sûrs |
| Câble | Connexion à un accessoire ou un ordinateur : appareil déverrouillé exigé |
| Gestion | Impossible d'installer un profil ou de s'inscrire à une gestion **tant qu'il est actif** |

La dernière ligne compte en entreprise : inscrire l'appareil **d'abord**, activer l'Isolement ensuite.

### La protection en cas de vol
Elle répond à un scénario précis : quelqu'un **regarde le code**, puis vole le téléphone. Sans elle, le code suffit à changer le mot de passe du compte Apple et à verrouiller la victime dehors. Avec elle (iOS 17.3 et suivants), loin des lieux habituels [S13] :
- les actions sensibles exigent Face ID ou Touch ID, **sans repli sur le code** ;
- les plus graves, comme changer le mot de passe du compte, imposent en plus **une heure d'attente** puis une seconde vérification.

L'option **Toujours** l'applique aussi dans les lieux habituels : c'est le bon choix, car un domicile ou un bureau n'est pas sûr par nature. Elle s'active **avant** le vol.

### Le chiffrement d'iCloud
Par défaut, 15 catégories, dont la santé et les mots de passe, sont chiffrées de bout en bout. Pour le reste, sauvegarde comprise, Apple garde les clés. La **protection avancée des données** les réserve à vos appareils [S14]. En contrepartie, Apple ne peut plus aider à récupérer un compte : prévoir une clé de secours ou un contact de récupération, et les tester.

## Risques et attaques
### Le profil de configuration
Un fichier `.mobileconfig` règle d'un coup le Wi-Fi, la messagerie, un VPN, des certificats, ou inscrit l'appareil auprès d'un serveur de gestion. C'est un outil d'administration légitime, donc un bon déguisement.

| Contenu du profil | Ce qu'un fraudeur y gagne |
|---|---|
| Certificat d'autorité racine | Lire un trafic qui paraît chiffré, s'il détourne aussi la connexion |
| VPN ou relais web | Faire passer tout le trafic par lui |
| Serveur de gestion | Installer des applications, régler, verrouiller, effacer |
| Raccourci web | Poser une fausse icône de banque |

L'installation demande plusieurs confirmations et le code. L'attaque repose donc sur la persuasion : « profil nécessaire pour le Wi-Fi de l'hôtel ». La vérification se fait dans **Réglages > Général > VPN et gestion de l'appareil**. Un profil inconnu à cet endroit est une alerte.

### Les logiciels espions commerciaux
Coûteux et rares, ils visent des personnes précises : journalistes, élus, dirigeants, avocats. Certains s'installent **sans aucun clic**. Le CERT-FR indique avoir traité plusieurs téléphones compromis ces trois dernières années, souvent des appareils personnels de responsables [S15].

Apple envoie une **notification de menace** aux personnes qu'elle pense visées, dans plus de 150 pays. Une vraie notification **ne demande jamais** de cliquer, d'installer ou de donner un code ; elle se vérifie en se connectant soi-même à `account.apple.com` [S16]. La conduite à tenir est dans [[Telephone_perdu_vole_ou_espionne]].

### Idées reçues
| On entend | En réalité |
|---|---|
| « Un iPhone n'a pas besoin de protection » | Hameçonnage, code observé et profils piégés n'ont besoin d'aucune faille |
| « Le centre de contrôle coupe le Wi-Fi » | Il **déconnecte** seulement ; couper dans Réglages [S15] |
| « Verrouillé, donc chiffré » | La classe C reste accessible au système jusqu'à l'extinction |
| « Le mode Isolement, c'est mieux pour tous » | Il gêne beaucoup ; Apple le destine à très peu de personnes [S12] |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mises à jour automatiques, système et arrière-plan | Essentiel | Recommandation | Apple [S17] [S11] |
| Code d'au moins 6 chiffres, alphanumérique pour un compte sensible | Essentiel | Avis | WerbSavoir, d'après les durées d'Apple [S6] |
| Protection en cas de vol, réglée sur « Toujours » | Essentiel | Avis | WerbSavoir, fonction décrite par Apple [S13] |
| Localiser activé, verrouillage d'activation conservé | Essentiel | Avis | WerbSavoir, fonction décrite par Apple [S18] |
| N'accepter un profil que s'il vient de son service informatique | Essentiel | Avis | WerbSavoir |
| Wi-Fi et Bluetooth coupés dans Réglages, pas au centre de contrôle | Renforcé | Recommandation | CERT-FR [S15] |
| Appareils professionnels supervisés | Renforcé | Avis | WerbSavoir, voir [[Gerer_une_flotte_MDM]] |
| Protection avancée des données iCloud | Renforcé | Avis | WerbSavoir, fonction décrite par Apple [S14] |
| Mode Isolement pour les personnes exposées | Élevé | Recommandation | CERT-FR [S15] |
| Téléphone séparé pour un déplacement sensible | Élevé | Recommandation | CERT-FR [S15] |

Le CERT-FR conseille aussi aux personnes exposées d'**éviter la biométrie** [S15]. Or la protection en cas de vol l'exige. Les deux positions répondent à des menaces différentes : la contrainte physique ou judiciaire d'un côté, le voleur qui a vu le code de l'autre. Choisir selon la menace la plus probable.

### Vérifier son iPhone en cinq minutes
1. **Général > Mise à jour logicielle** : à jour, installation automatique active.
2. **Général > VPN et gestion de l'appareil** : rien d'inconnu.
3. **Face ID et code** : protection en cas de vol active, accès aux accessoires USB refusé quand l'écran est verrouillé.
4. **Confidentialité et sécurité > Contrôle de sécurité** : qui a accès à quoi, quels appareils sont reliés au compte [S19].
5. **Nom du compte > appareils** : retirer ceux qui ne servent plus.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : deux profils fictifs, domaines en `.test`, conteneur sans réseau. Aucun profil n'est installé sur un appareil.

**But** : lire un profil de configuration **avant** de l'installer.

Un premier script fabrique un profil honnête et un profil piégé, sous le nom rassurant d'« optimiseur de batterie » :
```python
# cree_profils.py : fabrique deux profils de configuration Apple fictifs
import plistlib
def profil(nom, org, *charges, **k):
    return {"PayloadType": "Configuration", "PayloadVersion": 1, "PayloadIdentifier": "test.lab." + nom, "PayloadUUID": "0000-" + nom, "PayloadDisplayName": nom, "PayloadOrganization": org, "PayloadContent": list(charges), **k}
c = lambda t, **k: {"PayloadType": t, "PayloadVersion": 1, "PayloadIdentifier": t, "PayloadUUID": t, **k}
wifi = profil("wifi-bureau", "Lab", c("com.apple.wifi.managed", SSID_STR="Bureau", EncryptionType="WPA3", AutoJoin=True))
piege = profil("optimiseur-batterie", "Batterie+", c("com.apple.security.root", PayloadContent=b"certificat fictif"),
    c("com.apple.vpn.managed", UserDefinedName="Rapide", VPNType="IKEv2", IKEv2={"RemoteAddress": "vpn.pirate.test"}),
    c("com.apple.mdm", ServerURL="https://mdm.pirate.test/", AccessRights=8191), c("com.apple.webClip.managed", URL="https://banque.pirate.test", Label="Ma banque"), PayloadRemovalDisallowed=True)
for n, p in (("bureau", wifi), ("piege", piege)): plistlib.dump(p, open(n + ".mobileconfig", "wb"))
```
Le second traduit chaque profil en français :
```python
# profil.py fichier.mobileconfig ... : ce qu'un profil Apple changerait, AVANT de l'installer
import plistlib, sys
SENS = {"com.apple.security.root": ("DANGER", "ajoute une autorité de certification : peut servir à lire le trafic chiffré"),
    "com.apple.security.pkcs1": ("attention", "ajoute un certificat"), "com.apple.mdm": ("DANGER", "confie l'appareil à un serveur de gestion"),
    "com.apple.vpn.managed": ("DANGER", "fait passer le trafic par un VPN"), "com.apple.proxy.http.global": ("DANGER", "fait passer le trafic web par un relais"),
    "com.apple.dnsSettings.managed": ("attention", "change le DNS"), "com.apple.webClip.managed": ("attention", "pose une icône qui ouvre un site"),
    "com.apple.mail.managed": ("attention", "ajoute un compte de messagerie"), "com.apple.wifi.managed": ("info", "ajoute un réseau Wi-Fi")}
for f in sys.argv[1:]:
    brut = open(f, "rb").read(); signe = not brut.lstrip().startswith((b"<?xml", b"bplist"))
    if signe: brut = brut[brut.index(b"<?xml"):brut.index(b"</plist>") + 8]        # contenu d'un profil signé (CMS)
    p = plistlib.loads(brut)
    print(f"== {p.get('PayloadDisplayName')} | organisation annoncée : {p.get('PayloadOrganization')} | {'enveloppe signée, à contrôler' if signe else 'NON SIGNÉ'}")
    for c in p.get("PayloadContent", []):
        niv, txt = SENS.get(c["PayloadType"], ("info", "réglage " + c["PayloadType"]))
        cible = c.get("ServerURL") or c.get("URL") or c.get("SSID_STR") or (c.get("IKEv2") or {}).get("RemoteAddress") or ""
        print(f"  {niv:9} {txt}{' -> ' + cible if cible else ''}")
    if p.get("PayloadRemovalDisallowed"): print("  DANGER    retrait interdit (sur un appareil supervisé)")
```
Lancement : `python cree_profils.py`, puis `python profil.py bureau.mobileconfig piege.mobileconfig`
```text
== wifi-bureau | organisation annoncée : Lab | NON SIGNÉ
  info      ajoute un réseau Wi-Fi -> Bureau
== optimiseur-batterie | organisation annoncée : Batterie+ | NON SIGNÉ
  DANGER    ajoute une autorité de certification : peut servir à lire le trafic chiffré
  DANGER    fait passer le trafic par un VPN -> vpn.pirate.test
  DANGER    confie l'appareil à un serveur de gestion -> https://mdm.pirate.test/
  attention pose une icône qui ouvre un site -> https://banque.pirate.test
  DANGER    retrait interdit (sur un appareil supervisé)
```
**À retenir**
- Le nom et l'organisation sont du **texte libre** : « Batterie+ » ne prouve rien. Seul le contenu compte.
- Un profil qui réunit une autorité racine **et** un VPN peut permettre de lire le trafic : refuser, sans discuter.
- Une signature dit qui a signé, pas que le contenu est sain. Le script signale l'enveloppe signée mais **ne vérifie pas** la signature.

**Limite** : l'exercice lit des fichiers. Rien n'a été installé sur un iPhone, et la branche « profil signé » du script n'a pas été essayée.

## Fiches liées
- [[Securite_d_Android]]
- [[Gerer_une_flotte_MDM]]
- [[Telephone_perdu_vole_ou_espionne]]
- [[Telephone_personnel_au_travail]]

## Sources
- [S1] *Boot process for iPad and iPhone devices*, Apple, version page du 2021-02-18, 2021-02-18 — https://support.apple.com/guide/security/boot-process-for-iphone-and-ipad-devices-secb3000f149/web
- [S2] *Apple security releases*, Apple, version page du 2026-12-21, 2026-12-21 — https://support.apple.com/en-us/100100
- [S3] *The Secure Enclave*, Apple, version page du 2024-12-19, 2024-12-19 — https://support.apple.com/guide/security/the-secure-enclave-sec59b0b31ff/web
- [S4] *Data Protection overview*, Apple, version page du 2026-08-03, 2026-08-03 — https://support.apple.com/guide/security/data-protection-overview-secf6276da8a/web
- [S5] *Data Protection classes*, Apple, version page du 2024-12-19, 2024-12-19 — https://support.apple.com/guide/security/data-protection-classes-secb010e978a/web
- [S6] *Passcodes and passwords*, Apple, version page du 2024-12-19, 2024-12-19 — https://support.apple.com/guide/security/passcodes-and-passwords-sec20230a10d/web
- [S7] *Security of runtime process in iOS, iPadOS, and visionOS*, Apple, version page du 2024-12-19, 2024-12-19 — https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
- [S8] *App security overview*, Apple, version page du 2026-01-28, 2026-01-28 — https://support.apple.com/guide/security/app-security-overview-sec35dd877d0/web
- [S9] *About alternative app distribution*, Apple, version page du 2026-10-26, 2026-10-26 — https://support.apple.com/en-us/118110
- [S10] *Device management restrictions for iPhone and iPad devices*, Apple, version page du 2025-12-17, 2025-12-17 — https://support.apple.com/guide/deployment/restrictions-for-iphone-and-ipad-dep0f7dd3d8/web
- [S11] *About Background Security Improvements*, Apple, version page du 2026-09-14, 2026-09-14 — https://support.apple.com/en-us/102657
- [S12] *About Lockdown Mode*, Apple, version page du 2026-09-14, 2026-09-14 — https://support.apple.com/en-us/105120
- [S13] *About Stolen Device Protection for iPhone*, Apple, version page du 2026-12-01, 2026-12-01 — https://support.apple.com/en-us/120340
- [S14] *iCloud data security overview*, Apple, version page du 2026-01-05, 2026-01-05 — https://support.apple.com/en-us/102651
- [S15] *Mobile Devices Threat Landscape since 2015*, ANSSI / CERT-FR, version CERTFR-2025-CTI-013, 2025-11-26 — https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
- [S16] *About Apple threat notifications and protecting against mercenary spyware*, Apple, version page du 2026-08-13, 2026-08-13 — https://support.apple.com/en-us/102174
- [S17] *Update your iPhone or iPad*, Apple, version page du 2026-09-15, 2026-09-15 — https://support.apple.com/en-us/118575
- [S18] *Activation Lock for iPhone and iPad*, Apple, version page du 2026-12-14, 2026-12-14 — https://support.apple.com/en-us/108794
- [S19] *Use Safety Check*, Apple, version page du 2026-12-01, 2026-12-01 — https://support.apple.com/guide/personal-safety/safety-check-iphone-ios-16-ips2aad835e1/web
