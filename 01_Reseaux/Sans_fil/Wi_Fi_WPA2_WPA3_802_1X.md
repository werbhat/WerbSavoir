---
id: SAV-01-017
titre: Wi-Fi - WPA2, WPA3 et 802.1X
domaine: 01_Reseaux
sous_domaine: Sans_fil
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de sécurité relatives aux réseaux Wi-Fi (DAT-NT-005)"
    organisme: ANSSI
    version: "1.0"
    date: 2013-09
    url: https://messervices.cyber.gouv.fr/documents-guides/NP_WIFI_NoteTech.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Wi-Fi Security (page de présentation de WPA3)"
    organisme: Wi-Fi Alliance
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://www.wi-fi.org/discover-wi-fi/security
  - titre: "wpa_supplicant.conf - exemple de configuration commenté"
    organisme: Projet hostap (w1.fi)
    version: "dépôt consulté"
    date: 2026-12-26
    url: https://w1.fi/cgit/hostap/plain/wpa_supplicant/wpa_supplicant.conf
  - titre: "RFC 7664 - Dragonfly Key Exchange"
    organisme: IETF
    version: "Informational"
    date: 2015-11
    url: https://www.rfc-editor.org/rfc/rfc7664.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Wi-Fi : WPA2, WPA3 et 802.1X

## L'essentiel en 3 lignes
- La radio dépasse les murs : le Wi-Fi se protège par le **chiffrement** et l'**authentification** [S1].
- En entreprise : **WPA-Entreprise (802.1X)** plutôt qu'un mot de passe partagé [S1] [S2].
- **WPA3** est exigé des appareils certifiés Wi-Fi et impose la protection des trames de gestion [S3].

## Fonctionnement
- **Personal (PSK)** : un mot de passe partagé par tous.
- **Entreprise** : chaque utilisateur ou machine s'authentifie auprès d'un serveur, via 802.1X [S1].
- **WPA3-Personal** résiste mieux aux essais de mots de passe ; **Enhanced Open** chiffre les réseaux ouverts sans authentification ; la protection des trames de gestion (PMF) est requise [S3].
- WPA3-Personal utilise **SAE** à la place de la clé partagée classique, comme l'indique la documentation de `wpa_supplicant` [S4]. SAE est une variante de l'échange **Dragonfly** (avis), décrit par l'IETF : une écoute passive ne permet pas d'essayer des mots de passe hors ligne [S5].
- **Mode de transition** WPA2/WPA3 : le même réseau accepte les deux. Pratique pour migrer, mais les appareils en WPA2 gardent les faiblesses de WPA2 (avis).

## Risques et attaques
- **Attaque depuis l'extérieur** du périmètre physique [S2].
- **Mot de passe partagé** diffusé ou jamais changé [S1].
- **WPS** activé, qui affaiblit l'authentification [S1].
- **Réseau invité** donnant accès au réseau interne [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| En entreprise, WPA2 (ou WPA3) avec authentification centralisée 802.1X (R12) | Renforcé | Recommandation | [S1] |
| Utiliser au minimum un chiffrement robuste, WPA2 AES-CCMP (R10, mesure 20) | Essentiel | Recommandation | [S1] [S2] |
| Si un mot de passe partagé est utilisé, le changer régulièrement et maîtriser sa diffusion (R11) | Essentiel | Recommandation | [S1] |
| Désactiver WPS (R15) | Essentiel | Recommandation | [S1] |
| Isoler le Wi-Fi du réseau filaire avec un filtrage strict (R20) | Essentiel | Recommandation | [S1] |
| Infrastructure dédiée et isolée pour les visiteurs (R21) | Renforcé | Recommandation | [S1] |
| Privilégier WPA3 pour les nouveaux équipements | Renforcé | Avis | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

La note Wi-Fi de l'ANSSI date de 2013 et ne traite pas de WPA3 ; aucune version plus récente n'a été trouvée lors de la vérification.

## Exercice pratique en lab isolé
> Uniquement sur **votre** point d'accès ou celui pour lequel vous avez une autorisation écrite. Aucune écoute ni attaque d'un réseau tiers.

Audit de configuration, sans outil d'attaque :
1. Dans l'interface du point d'accès, notez le mode de sécurité, l'état de WPS, le réseau invité et la version du micrologiciel.
2. Comparez avec le tableau ci-dessus et listez les écarts.
3. Depuis un appareil connecté au réseau invité, vérifiez que l'interface d'administration et vos équipements internes sont inaccessibles.

## Fiches liées
- [[Securite_des_switchs]]
- [[Segmentation_et_zones]]
- [[Authentification_multifacteur]]
- [[Gerer_une_flotte_MDM]]

## Sources
- [S1] *Recommandations de sécurité relatives aux réseaux Wi-Fi (DAT-NT-005)*, ANSSI, version 1.0, 2013-09 — https://messervices.cyber.gouv.fr/documents-guides/NP_WIFI_NoteTech.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *Wi-Fi Security (page de présentation de WPA3)*, Wi-Fi Alliance, version consultée le 2026-12-26, 2026-12-26 — https://www.wi-fi.org/discover-wi-fi/security
- [S4] *wpa_supplicant.conf - exemple de configuration commenté*, Projet hostap (w1.fi), version dépôt consulté, 2026-12-26 — https://w1.fi/cgit/hostap/plain/wpa_supplicant/wpa_supplicant.conf
- [S5] *RFC 7664 - Dragonfly Key Exchange*, IETF, version Informational, 2015-11 — https://www.rfc-editor.org/rfc/rfc7664.txt
