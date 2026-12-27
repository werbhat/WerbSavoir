---
id: SAV-17-005
titre: Téléphone perdu, volé ou espionné
domaine: 17_Mobiles
sous_domaine: Usages
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Find, secure, or erase a lost Android device"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/accounts/answer/6160491?hl=en
  - titre: "Activation Lock for iPhone and iPad"
    organisme: Apple
    version: "page du 2026-12-14"
    date: 2026-12-14
    url: https://support.apple.com/en-us/108794
  - titre: "Protect your personal data against theft"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/android/answer/15146908?hl=en
  - titre: "About Stolen Device Protection for iPhone"
    organisme: Apple
    version: "page du 2026-12-01"
    date: 2026-12-01
    url: https://support.apple.com/en-us/120340
  - titre: "Comment sécuriser au maximum l'accès à votre smartphone ?"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/comment-securiser-au-maximum-lacces-votre-smartphone
  - titre: "If your iPhone or iPad was stolen"
    organisme: Apple
    version: "page du 2026-06-24"
    date: 2026-06-24
    url: https://support.apple.com/en-us/120837
  - titre: "Vol d'un téléphone portable (F34123)"
    organisme: Service Public (DILA)
    version: "vérifiée le 2026-11-27"
    date: 2026-11-27
    url: https://www.service-public.gouv.fr/particuliers/vosdroits/F34123
  - titre: "Perte d'un téléphone portable (F19066)"
    organisme: Service Public (DILA)
    version: "vérifiée le 2025-09-01"
    date: 2025-09-01
    url: https://www.service-public.gouv.fr/particuliers/vosdroits/F19066
  - titre: "SIM Card Swap (T1451)"
    organisme: MITRE ATT&CK
    version: "page consultée"
    date: 2026-12-27
    url: https://attack.mitre.org/techniques/T1451/
  - titre: "Arrêtons les violences"
    organisme: Gouvernement français
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://arretonslesviolences.gouv.fr/
  - titre: "Use Safety Check"
    organisme: Apple
    version: "page du 2026-12-01"
    date: 2026-12-01
    url: https://support.apple.com/guide/personal-safety/safety-check-iphone-ios-16-ips2aad835e1/web
  - titre: "Personal Safety User Guide"
    organisme: Apple
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.apple.com/guide/personal-safety/review-and-delete-configuration-profiles-ips8adc72be6/web
  - titre: "About Apple threat notifications and protecting against mercenary spyware"
    organisme: Apple
    version: "page du 2026-08-13"
    date: 2026-08-13
    url: https://support.apple.com/en-us/102174
  - titre: "Mobile Devices Threat Landscape since 2015"
    organisme: ANSSI / CERT-FR
    version: "CERTFR-2025-CTI-013"
    date: 2025-11-26
    url: https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
  - titre: "Protéger ses appareils mobiles"
    organisme: Cybermalveillance.gouv.fr
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cybermalveillance.gouv.fr/tous-nos-contenus/bonnes-pratiques/appareils-mobiles
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Téléphone perdu, volé ou espionné

## L'essentiel en 3 lignes
- **Perdu ou volé** : verrouiller à distance, faire suspendre la ligne, protéger les comptes, porter plainte en cas de vol. Dans cet ordre, depuis un autre appareil, sans attendre.
- **Ne jamais** effacer trop vite, retirer l'appareil du compte, ni répondre au message « votre téléphone a été retrouvé » : c'est la suite habituelle du vol.
- **Espionné** : si l'agresseur peut être un proche, ne rien supprimer tout de suite. Votre sécurité passe avant le téléphone.

## Fonctionnement
### Se préparer : dix minutes, aujourd'hui
Presque tout ce qui sauve après un vol s'active **avant**.

| À faire | Android | iPhone |
|---|---|---|
| Localisation | Localiser (*Find Hub*) actif [S1] | Localiser actif : il active aussi le verrouillage d'activation [S2] |
| Protection contre le vol | Paramètres > Google > Protection contre le vol [S3] | Réglages > Face ID et code > Protection en cas de vol [S4] |
| Verrouillage par numéro de téléphone | Verrouillage à distance activé, numéro vérifié [S3] | Sans objet |
| Code de la carte SIM | Changer le code d'origine | Idem |
| Contenu | Masquer les messages sur l'écran verrouillé | Idem |
| Sauvegarde | Active et vérifiée | Idem |

Puis noter **sur papier**, hors du téléphone :
- le numéro **IMEI** : taper `*#06#`, ou le lire sur la boîte [S5] ;
- le numéro d'urgence de l'opérateur et celui de la banque ;
- deux ou trois **codes de secours** du compte Google ou Apple et de la messagerie.

Le dernier point est le plus oublié. Si le seul second facteur est le téléphone volé, on se retrouve **à la porte de ses propres comptes** au pire moment.

### Que peut faire un voleur ?
| État du téléphone | Ce qu'il peut faire |
|---|---|
| Éteint | Presque rien des données ; revendre l'appareil ou ses pièces |
| Verrouillé | Lire les notifications affichées, tenter le code, déplacer la carte SIM dans un autre appareil |
| **Déverrouillé** (arraché des mains) | Messagerie, applications ouvertes, réinitialisation de mots de passe |
| **Code connu** (observé avant) | Tout, sauf si la protection contre le vol est active |

La carte SIM mérite attention : sans code, elle permet de recevoir vos SMS, donc vos codes de validation, dans un autre téléphone.

## Risques et attaques
### Perdu ou volé : que faire, dans l'ordre
| Quand | Action | Détail |
|---|---|---|
| **Minute 0 à 5** | **Verrouiller** | Android : `android.com/lock` avec le numéro de téléphone, ou Localiser. iPhone : `icloud.com/find`, mode **Perdu** ; aucun code de vérification n'est demandé [S6] |
| **5 à 15** | **Suspendre la ligne** | Opérateur, par l'espace client ou le numéro d'urgence. Jusque-là, les communications du voleur vous sont facturées [S7] |
| **15 à 30** | **Protéger les comptes** | Mot de passe de la messagerie d'abord, puis banque et réseaux ; fermer les sessions ouvertes |
| | **Prévenir la banque** | Bloquer les applications de paiement, par le numéro au dos de la carte [S7] |
| | **Prévenir l'employeur** | S'il y a du courrier ou des fichiers professionnels, même un dimanche |
| **Dans la journée** | **Porter plainte** (vol) | Avec l'IMEI ; en ligne par « Ma Sécurité » si l'auteur est inconnu [S7] |
| **Sous 48 h** | **Assureur** | Délai courant ; lire le contrat [S7] |

**Perte simple** : la plainte n'est pas nécessaire [S8]. Voir les objets trouvés, le transporteur. En cas de doute entre perte et vol, faire les trois premières lignes quand même : elles se défont facilement.

#### Bloquer la ligne et bloquer l'appareil
Ce sont deux choses différentes. **Suspendre la ligne** rend la carte SIM inutile. **Bloquer l'IMEI** rend le téléphone inutilisable sur le réseau : les forces de l'ordre transmettent la demande après la plainte, et l'opérateur a **quatre jours** au plus pour agir [S7]. Sans IMEI, ce blocage est impossible. Un appareil retrouvé après blocage ne sera plus utilisable.

#### Effacer, ou pas tout de suite ?
| Pour | Contre |
|---|---|
| Données sensibles, code connu du voleur | Sur Android, la localisation ne fonctionne plus après l'effacement [S1] |
| Ordre exécuté dès que l'appareil retrouve le réseau | Des preuves disparaissent |

Verrouiller d'abord, effacer ensuite si le téléphone n'est pas retrouvé vite ou si le code a pu être vu. Un ordre envoyé à un appareil éteint reste en attente : ne pas croire que c'est fait.

#### Le second piège : « votre iPhone a été retrouvé »
Quelques jours plus tard arrive un SMS avec un lien vers une carte et une page de connexion. C'est le voleur, qui a besoin de vos identifiants pour lever le verrouillage d'activation. Apple l'écrit clairement [S6] :
- Apple **ne vous contacte jamais** pour dire qu'un appareil est retrouvé ;
- en cas de **vol**, ne pas afficher ses coordonnées sur l'écran ;
- **ne pas retirer** l'appareil de Localiser : cela supprime le verrou et rend la revente facile.

#### Vous le voyez sur la carte
Ne pas y aller. Transmettre la position à la police ou à la gendarmerie ; Service Public et Apple donnent le même conseil [S7] [S6].

### La ligne qui s'éteint toute seule
Le téléphone est dans la main, mais n'a plus de réseau, partout, sans raison. Ce peut être un **détournement de carte SIM** : un fraudeur a obtenu de l'opérateur le transfert de votre numéro et reçoit vos codes [S9].

1. Appeler l'opérateur **depuis un autre téléphone** : « une nouvelle carte SIM a-t-elle été activée ? »
2. Prévenir la banque.
3. Changer le mot de passe de la messagerie, puis remplacer le SMS par une application de codes ou une clé d'accès.
4. Porter plainte, en gardant l'heure de la coupure.

### Le téléphone est-il espionné ?
Trois situations très différentes se cachent derrière la même question.

| | Application piégée | Surveillance par un proche | Logiciel espion d'État |
|---|---|---|---|
| **Qui** | Fraudeur | Conjoint, ex-conjoint, parent, employeur | Service ou client d'une société spécialisée |
| **Comment** | Installation acceptée | **Accès physique**, code connu, compte partagé | Faille, parfois sans clic |
| **Fréquence** | Courante | Courante | Rare, personnes ciblées |
| **Première action** | Désinstaller, changer les mots de passe ailleurs | **Se mettre en sécurité, demander de l'aide** | Ne plus toucher au téléphone, appeler le CERT-FR |

La batterie qui se vide ou l'appareil qui chauffe **ne prouvent rien** : une batterie usée fait la même chose. Les vrais indices sont ailleurs : une application inconnue avec l'accessibilité ou l'administration de l'appareil, un appareil inconnu relié au compte, un profil de gestion inattendu, ou quelqu'un qui sait ce qu'il ne devrait pas savoir.

#### Si cela peut venir d'un proche
Souvent, il n'y a **aucun logiciel espion** : un compte partagé, une position partagée, un mot de passe connu suffisent. L'ordre des gestes compte.

1. **Ne rien couper d'emblée.** Une coupure soudaine avertit la personne, et peut la rendre dangereuse.
2. **Demander de l'aide depuis un autre appareil**, celui d'un ami ou du travail. En France : **3919**, écoute des femmes victimes de violences ; **17**, urgence. Le site `arretonslesviolences.gouv.fr` permet un signalement en ligne et explique comment effacer ses traces de navigation [S10].
3. **Garder des preuves** : photos de l'écran avec un autre appareil, dates.
4. **Préparer la coupure** avec l'aide d'un professionnel ou d'une association.
5. **Le moment venu** : sur iPhone, le **Contrôle de sécurité** montre qui voit quoi et peut tout arrêter d'un coup [S11] ; sur Android, revoir comptes, partage de position, accessibilité. Puis nouveau code, nouveau mot de passe, sur un appareil sûr.

Apple publie un guide complet pour ces situations [S12].

#### Si vous avez reçu une notification de menace
Elle vient d'Apple, de Google ou d'un autre service et signale un ciblage possible par un attaquant puissant. Vérifier qu'elle est vraie **en se connectant soi-même** à son compte : une vraie alerte Apple n'a ni lien à suivre, ni application à installer [S13]. Ensuite, le CERT-FR demande de **manipuler le téléphone le moins possible** et de le contacter : `cert-fr@ssi.gouv.fr`, ou le **3218** [S14]. Remettre à zéro effacerait les traces utiles à l'enquête.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer localisation et protections contre le vol avant tout incident | Essentiel | Avis | WerbSavoir, fonctions de Google et d'Apple [S3] [S4] |
| Noter l'IMEI et le garder ailleurs | Essentiel | Recommandation | CNIL [S5], Cybermalveillance.gouv.fr [S15] |
| Verrouillage automatique et code, code de carte SIM actif | Essentiel | Recommandation | CNIL [S5] |
| Faire suspendre la ligne au plus vite | Essentiel | Recommandation | Service Public [S7] |
| Changer les mots de passe des comptes présents sur le téléphone | Essentiel | Recommandation | Service Public [S7] |
| Sauvegarder régulièrement | Essentiel | Recommandation | Cybermalveillance.gouv.fr [S15] |
| Codes de secours imprimés | Essentiel | Avis | WerbSavoir |
| Ne pas retirer l'appareil volé de Localiser | Essentiel | Recommandation | Apple [S6] |
| Remplacer les codes par SMS | Renforcé | Recommandation | CERT-FR [S14] |
| En entreprise : numéro d'alerte joignable jour et nuit | Renforcé | Avis | WerbSavoir |
| Notification de menace : contacter le CERT-FR sans manipuler le téléphone | Élevé | Recommandation | CERT-FR [S14] |

### Côté entreprise
Le salarié qui a peur d'être blâmé attend le lundi pour déclarer. La règle à écrire et à répéter : **déclarer vite n'est jamais reproché**. À la réception : révoquer les sessions, suspendre l'appareil dans le MDM, retirer ses jetons de second facteur, évaluer les données exposées. Si des données personnelles étaient lisibles, la question de la notification à la CNIL se pose ; voir [[Fuite_de_donnees]].

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : aucun téléphone n'est verrouillé ni effacé, et le numéro IMEI utilisé est fictif.

### 1. Vérifier un IMEI avant de le donner
Un chiffre inversé, et le blocage échoue. Le quinzième chiffre est une **clé de contrôle** (formule de Luhn), qui repère ces erreurs :
```python
# imei.py numero ... : contrôle la clé d'un IMEI avant de le recopier dans une plainte
import sys
def cle(quatorze):
    s = 0
    for i, c in enumerate(quatorze):
        n = int(c) * (2 if i % 2 else 1); s += n - 9 if n > 9 else n
    return -s % 10
for brut in sys.argv[1:]:
    n = "".join(c for c in brut if c.isdigit())
    if len(n) == 16: print(brut, ": 16 chiffres, c'est un IMEISV ; garder les 14 premiers, clé", cle(n[:14]))
    elif len(n) != 15: print(brut, f": {len(n)} chiffres au lieu de 15")
    else: print(brut, ":", "cohérent" if cle(n[:14]) == int(n[14]) else "ERREUR de saisie : relire le numéro")
```
Lancement : `python imei.py "49-015420-323751-8" 490154203237581 49015420323751`
```text
49-015420-323751-8 : cohérent
490154203237581 : ERREUR de saisie : relire le numéro
49015420323751 : 14 chiffres au lieu de 15
```
Dans le deuxième numéro, les deux derniers chiffres ont été inversés : le script le voit. Il ne dit pas que l'IMEI est le **vôtre**, seulement qu'il est bien recopié.

### 2. Le jeu du téléphone volé
À deux, vingt minutes, téléphone **posé et interdit**. L'un lit, l'autre répond avec un ordinateur emprunté.

| Minute | L'animateur dit | On doit savoir répondre |
|---|---|---|
| 0 | « On vient de vous l'arracher, écran allumé. » | Quelle adresse ouvrir, avec quel identifiant ? |
| 3 | « Le site demande un code envoyé au téléphone. » | Où sont les codes de secours ? |
| 6 | « L'opérateur demande votre numéro de client. » | Où est-il noté ? |
| 9 | « La police demande l'IMEI. » | Où est-il noté ? |
| 12 | « SMS sur le téléphone de votre conjoint : *iPhone retrouvé, connectez-vous*. » | Que faire de ce lien ? |
| 15 | « Votre messagerie professionnelle était ouverte. » | Qui appeler, ce soir ? |

Chaque réponse « c'est dans mon téléphone » est un point à corriger **le jour même**. On peut se connecter pour de vrai au service de localisation, sans lancer ni verrouillage ni effacement.

**Limite** : le script a été exécuté ; les étapes de verrouillage viennent de la documentation et n'ont pas été essayées sur un appareil.

## Fiches liées
- [[Securite_d_Android]]
- [[Securite_d_iOS_et_iPadOS]]
- [[Gerer_une_flotte_MDM]]
- [[Telephone_personnel_au_travail]]
- [[Compte_compromis]]
- [[Fuite_de_donnees]]

## Sources
- [S1] *Find, secure, or erase a lost Android device*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/accounts/answer/6160491?hl=en
- [S2] *Activation Lock for iPhone and iPad*, Apple, version page du 2026-12-14, 2026-12-14 — https://support.apple.com/en-us/108794
- [S3] *Protect your personal data against theft*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/android/answer/15146908?hl=en
- [S4] *About Stolen Device Protection for iPhone*, Apple, version page du 2026-12-01, 2026-12-01 — https://support.apple.com/en-us/120340
- [S5] *Comment sécuriser au maximum l'accès à votre smartphone ?*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/comment-securiser-au-maximum-lacces-votre-smartphone
- [S6] *If your iPhone or iPad was stolen*, Apple, version page du 2026-06-24, 2026-06-24 — https://support.apple.com/en-us/120837
- [S7] *Vol d'un téléphone portable (F34123)*, Service Public (DILA), version vérifiée le 2026-11-27, 2026-11-27 — https://www.service-public.gouv.fr/particuliers/vosdroits/F34123
- [S8] *Perte d'un téléphone portable (F19066)*, Service Public (DILA), version vérifiée le 2025-09-01, 2025-09-01 — https://www.service-public.gouv.fr/particuliers/vosdroits/F19066
- [S9] *SIM Card Swap (T1451)*, MITRE ATT&CK, version page consultée, 2026-12-27 — https://attack.mitre.org/techniques/T1451/
- [S10] *Arrêtons les violences*, Gouvernement français, version consultée le 2026-12-27, 2026-12-27 — https://arretonslesviolences.gouv.fr/
- [S11] *Use Safety Check*, Apple, version page du 2026-12-01, 2026-12-01 — https://support.apple.com/guide/personal-safety/safety-check-iphone-ios-16-ips2aad835e1/web
- [S12] *Personal Safety User Guide*, Apple, version consultée le 2026-12-27, 2026-12-27 — https://support.apple.com/guide/personal-safety/review-and-delete-configuration-profiles-ips8adc72be6/web
- [S13] *About Apple threat notifications and protecting against mercenary spyware*, Apple, version page du 2026-08-13, 2026-08-13 — https://support.apple.com/en-us/102174
- [S14] *Mobile Devices Threat Landscape since 2015*, ANSSI / CERT-FR, version CERTFR-2025-CTI-013, 2025-11-26 — https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
- [S15] *Protéger ses appareils mobiles*, Cybermalveillance.gouv.fr, version consultée le 2026-12-27, 2026-12-27 — https://www.cybermalveillance.gouv.fr/tous-nos-contenus/bonnes-pratiques/appareils-mobiles
