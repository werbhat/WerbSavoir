---
id: SAV-09-033
titre: Attaques célèbres contre la cryptographie et leurs leçons
domaine: 09_Cryptographie_PKI
sous_domaine: Fondamentaux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 2.1
date_verification: 2026-12-30
sources:
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "RFC 7465 - Prohibiting RC4 Cipher Suites"
    organisme: IETF
    version: "Standards Track"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7465.txt
  - titre: "EFF DES Cracker machine brings honesty to crypto debate"
    organisme: EFF
    version: "page consultée"
    date: 1998-07-17
    url: https://w2.eff.org/Privacy/Crypto/Crypto_misc/DESCracker/HTML/19980716_eff_descracker_pressrel.html
  - titre: "Weaknesses in the Key Scheduling Algorithm of RC4"
    organisme: Fluhrer, Mantin, Shamir
    version: "article"
    date: 2001
    url: https://www.cs.cornell.edu/people/egs/615/rc4_ksaproc.pdf
  - titre: "RFC 7457 - Summarizing Known Attacks on TLS and DTLS"
    organisme: IETF
    version: "Informational"
    date: 2015-02
    url: https://www.rfc-editor.org/rfc/rfc7457.txt
  - titre: "DSA-1571-1 - openssl, predictable random number generator"
    organisme: Debian
    version: "DSA-1571-1"
    date: 2008-05-13
    url: https://www.debian.org/security/2008/dsa-1571
  - titre: "MD5 considered harmful today"
    organisme: Sotirov, Stevens et al.
    version: "page consultée"
    date: 2008-12-30
    url: https://www.win.tue.nl/hashclash/rogue-ca/
  - titre: "Counter-cryptanalysis (ePrint 2013/358)"
    organisme: Marc Stevens, IACR
    version: "résumé"
    date: 2013-06
    url: https://eprint.iacr.org/2013/358
  - titre: "The Heartbleed Bug"
    organisme: heartbleed.com
    version: "page consultée"
    date: 2026-12-26
    url: https://heartbleed.com/
  - titre: "CVE-2015-0204 (FREAK)"
    organisme: CVE Program
    version: "page consultée"
    date: 2015-01
    url: https://www.cve.org/CVERecord?id=CVE-2015-0204
  - titre: "Weak Diffie-Hellman and the Logjam Attack"
    organisme: weakdh.org
    version: "page consultée"
    date: 2026-12-26
    url: https://weakdh.org/
  - titre: "The DROWN Attack"
    organisme: drownattack.com
    version: "page consultée"
    date: 2026-12-26
    url: https://drownattack.com/
  - titre: "Sweet32 - Birthday attacks on 64-bit block ciphers"
    organisme: Inria
    version: "page consultée"
    date: 2026-12-26
    url: https://sweet32.info/
  - titre: "CVE-2017-15361 (ROCA), bibliothèque RSA d'Infineon"
    organisme: CVE Program
    version: "page consultée"
    date: 2017-10-16
    url: https://www.cve.org/CVERecord?id=CVE-2017-15361
  - titre: "KRACK Attacks - Breaking WPA2"
    organisme: KU Leuven
    version: "page consultée"
    date: 2026-12-26
    url: https://www.krackattacks.com/
  - titre: "The ROBOT Attack"
    organisme: robotattack.org
    version: "page consultée"
    date: 2026-12-26
    url: https://robotattack.org/
  - titre: "SHA-1 is a Shambles"
    organisme: Leurent et Peyrin
    version: "page consultée"
    date: 2026-12-26
    url: https://sha-mbles.github.io/
  - titre: "EFAIL"
    organisme: efail.de
    version: "page consultée"
    date: 2026-12-26
    url: https://efail.de/
  - titre: "Dragonblood - Analysing WPA3's Dragonfly Handshake"
    organisme: Vanhoef et Ronen
    version: "page consultée"
    date: 2026-12-26
    url: https://wpa3.mathyvanhoef.com/
  - titre: "TPM-Fail"
    organisme: tpm.fail
    version: "page consultée"
    date: 2026-12-26
    url: https://tpm.fail/
  - titre: "Zerologon - Unauthenticated domain controller compromise"
    organisme: Secura
    version: "livre blanc"
    date: 2026-12-26
    url: https://www.secura.com/uploads/whitepapers/Zerologon.pdf
  - titre: "Psychic Signatures in Java (CVE-2022-21449)"
    organisme: Neil Madden
    version: "page consultée"
    date: 2022-04-19
    url: https://neilmadden.blog/2022/04/19/psychic-signatures-in-java/
  - titre: "Terrapin Attack"
    organisme: Ruhr-Universität Bochum
    version: "page consultée"
    date: 2026-12-26
    url: https://terrapin-attack.com/
  - titre: "SSLkeys"
    organisme: Debian Wiki
    version: "page consultée"
    date: 2026-12-30
    url: https://wiki.debian.org/SSLkeys
  - titre: "ROCA - Vulnerable RSA generation (CVE-2017-15361)"
    organisme: CRoCS, université Masaryk
    version: "page consultée"
    date: 2026-12-30
    url: https://crocs.fi.muni.cz/public/papers/rsa_ccs17
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Attaques célèbres contre la cryptographie et leurs leçons

## L'essentiel en 3 lignes
- Les algorithmes modernes résistent ; ce sont les **implémentations, les modes et les clés** qui cèdent.
- Les mêmes erreurs reviennent : aléa pauvre, nonce réutilisé, message d'erreur trop bavard, ancien protocole actif.
- Chaque attaque a produit une **règle simple** encore valable.

## Fonctionnement
Lecture conseillée : pour chaque ligne, cherchez si le même défaut existe chez vous.

### Attaques célèbres — ce qu'elles enseignent

| Année | Nom | Cible | Leçon | Source |
|---|---|---|---|---|
| 1998 | **Bleichenbacher** | RSA PKCS#1 v1.5 | Les messages d'erreur sont des oracles → OAEP, erreurs uniformes | [S1] |
| 1998 | EFF **Deep Crack** | DES | Clé de 56 bits retrouvée en 56 heures | [S3] |
| 2001 | **WEP** (Fluhrer-Mantin-Shamir) | RC4, clé secrète accolée à un IV connu | Ne pas bricoler l'usage d'un algorithme | [S4] |
| 2002 | **Vaudenay** | CBC + padding | Authentifier avant de déchiffrer (EtM / AEAD) | [S5] |
| 2008 | **Debian OpenSSL** | PRNG | L'aléa est critique : clés à régénérer | [S6] |
| 2008 | Certificat d'AC forgé (MD5) | MD5 | Collision à préfixe choisi = fausse autorité de certification | [S7] |
| 2011 | **BEAST** | TLS 1.0 CBC | IV prévisible | [S5] |
| 2012 | **Flame** | MD5 | Variante inconnue d'une collision, découverte dans un logiciel espion | [S8] |
| 2013 | **Lucky13** | TLS CBC | Canaux temporels sur MAC-then-Encrypt | [S5] |
| 2014 | **Heartbleed** (CVE-2014-0160) | OpenSSL | Bug mémoire → fuite des clés privées ; la crypto ne protège pas d'un mauvais code | [S9] |
| 2014 | **POODLE** | SSL 3.0 | Repli de version (downgrade) | [S5] |
| 2015 | **FREAK / Logjam** | Suites « export » RSA/DH | La crypto affaiblie volontairement revient hanter tout le monde | [S10] [S11] |
| 2016 | **DROWN** | SSLv2 | Un vieux protocole encore activé compromet le TLS moderne | [S12] |
| 2016 | **Sweet32** | 3DES, Blowfish | Blocs de 64 bits : témoin de session récupéré après 785 Go | [S13] |
| 2017 | **ROCA** | Puces Infineon | Génération de premiers RSA biaisée | [S14] |
| 2017 | **KRACK** | WPA2 | Réinstallation de clé → réutilisation de nonce | [S15] |
| 2017 | **ROBOT** | RSA PKCS#1 v1.5 (TLS) | Bleichenbacher, 19 ans plus tard | [S16] |
| 2017 / 2020 | **SHAttered / Shambles** | SHA-1 | Première collision, puis collision à préfixe choisi | [S1] [S17] |
| 2018 | **EFAIL** | PGP / S/MIME | Pas d'intégrité = exfiltration du clair | [S18] |
| 2019 | **Dragonblood** | WPA3-SAE | Canaux auxiliaires dans les implémentations | [S19] |
| 2019 | **TPM-Fail** | ECDSA dans des TPM | Fuite temporelle pendant la signature | [S20] |
| 2020 | **Zerologon** (CVE-2020-1472) | Netlogon AES-CFB8 | **IV fixé à zéro** → chaque essai réussit pour 1 clé de session sur 256 | [S21] |
| 2022 | **Psychic Signatures** (CVE-2022-21449) | ECDSA en Java | Signature `(r=0, s=0)` acceptée → toujours vérifier les bornes | [S22] |
| 2023 | **Terrapin** | SSH | Troncature de la négociation | [S23] |

> **Moralité** : les algorithmes modernes résistent ; ce qui casse, ce sont les **implémentations**, les **modes**, les **nonces**, l'**aléa**, les **replis vers le legacy** et la **gestion des clés**.

### Les familles d'attaques, définies

| Famille | Définition | Exemples |
|---|---|---|
| **Force brute** | Essayer toutes les clés | Deep Crack |
| **Oracle** | Un système répond « oui » ou « non » à des messages fabriqués, et chaque réponse livre un peu du secret | Bleichenbacher, Vaudenay, ROBOT |
| **Canal auxiliaire** | Le secret fuit par la durée, le cache, la consommation ou le bruit, pas par le résultat | Lucky13, TPM-Fail, Dragonblood |
| **Repli** | Faire choisir une version ou une clé plus faible | POODLE, FREAK, Logjam |
| **Collision** | Deux contenus différents, même empreinte | Fausse AC, Flame, Shambles |
| **Clé mal générée** | La clé est longue, mais elle est prévisible ou possède une structure exploitable | Debian (aléa), ROCA (forme des nombres premiers) |
| **Réutilisation de nonce ou d'IV** | Une valeur qui devait être unique ou imprévisible ne l'est pas | WEP, BEAST, KRACK, Zerologon |
| **Erreur de code** | L'algorithme est bon, le programme non | Heartbleed, Psychic Signatures |
| **Malléabilité** | On modifie le chiffré, et le clair change de façon contrôlée | EFAIL |

```mermaid
flowchart LR
    A["Attaquant"] -->|chiffré modifié| S["Serveur"]
    S -->|erreur A ou B| A
    A --> R["Un peu du<br/>secret appris"]
    R -->|recommencer| A
```

*L'oracle, attaque la plus fréquente de la liste : la clé ne sort jamais, mais les réponses suffisent.*

### Les attaques expliquées une par une

Pour chacune : la **condition** nécessaire, le **mécanisme** dans son principe, et ce qu'il faut **contrôler** aujourd'hui. Les explications restent au niveau de la compréhension ; le cadre légal est dans [[Cadre_legal_et_autorisations]].

#### Bleichenbacher (1998) et ROBOT (2017)
- **Condition** : un serveur déchiffre du RSA PKCS#1 v1.5 et réagit différemment si le remplissage est mauvais.
- **Mécanisme** : un texte clair bien formé commence par `00 02`. L'attaquant multiplie le chiffré capturé par des valeurs de son choix, ce qui multiplie le clair. Chaque « remplissage correct » lui apprend que le résultat est dans un certain intervalle ; les intervalles se resserrent jusqu'à une seule valeur.
- **Pourquoi 19 ans plus tard ?** La parade consistait à cacher l'erreur. Beaucoup de programmes la laissaient voir autrement : alerte différente, coupure, délai. ROBOT permettait de déchiffrer, et aussi de **signer** avec la clé du serveur [S16].
- **À contrôler** : aucune suite `TLS_RSA_*` active. Supprimer l'usage vaut mieux que masquer l'erreur.

#### Deep Crack (1998)
- **Condition** : une clé de 56 bits, soit 2⁵⁶ possibilités.
- **Mécanisme** : une machine spécialisée essaie les clés. Elle a trouvé en 56 heures [S3].
- **Leçon** : la longueur de clé est une question de **budget**, et le budget de l'attaquant augmente chaque année.
- **À contrôler** : aucun usage de DES, y compris dans les vieux équipements et les tickets Kerberos.

#### WEP (2001)
- **Condition** : la clé RC4 est formée d'un IV public de 24 bits **collé devant** la clé secrète, toujours la même.
- **Mécanisme** : pour certains IV, le premier octet produit par RC4 est lié à un octet de la clé. Comme le début des trames est connu, il suffit d'accumuler les trames et de compter [S4]. De plus, 24 bits ne font que 16,7 millions d'IV : ils finissent par se répéter.
- **Leçon** : on combine une clé et un nonce avec une fonction prévue pour cela, jamais en les accolant.
- **À contrôler** : plus aucun équipement en WEP ou en TKIP.

#### Vaudenay (2002) et Lucky13 (2013)
- **Condition** : CBC, avec un MAC calculé **avant** le chiffrement. Le récepteur doit retirer le remplissage avant d'avoir vérifié l'intégrité.
- **Mécanisme de Vaudenay** : « remplissage invalide » et « MAC invalide » donnent deux erreurs distinctes. En modifiant un octet du bloc précédent, on teste la valeur du dernier octet, puis des suivants : 256 essais au plus par octet, au lieu de 2¹²⁸.
- **Mécanisme de Lucky13** : les messages sont devenus identiques, mais le MAC porte sur une longueur différente selon le remplissage. La **durée** varie légèrement, et des mesures répétées la révèlent [S5].
- **À contrôler** : seulement des suites AEAD. L'ordre sûr et l'attaque pas à pas sont dans [[Modes_de_chiffrement_et_AEAD]].

#### Debian OpenSSL (2008)
- **Condition** : des clés créées sur Debian ou un dérivé avec le paquet OpenSSL modifié.
- **Mécanisme** : des lignes retirées pour faire taire un outil d'analyse supprimaient l'entropie. Il ne restait que le numéro de processus, soit **32 767** valeurs possibles par architecture, pour un type et une taille de clé donnés [S24]. Les clés paraissaient normales, mais on pouvait toutes les précalculer.
- **Leçon** : mettre à jour le programme ne suffit pas. Il fallait **régénérer toutes les clés**, même celles copiées sur d'autres systèmes [S6].
- **À contrôler** : des clés SSH ou des certificats très anciens encore acceptés.

#### Fausse autorité MD5 (2008), Flame (2012), SHA-1 (2017 et 2020)
- **Condition** : une signature porte sur une empreinte faible, et le signataire accepte un contenu en partie choisi par l'attaquant.
- **Mécanisme** : une **collision à préfixe choisi** part de deux débuts différents et leur ajoute des octets calculés pour aboutir à la même empreinte. L'autorité signe le document anodin ; sa signature vaut aussi pour l'autre, un certificat d'**autorité**. Les chercheurs ont employé plus de 200 consoles PlayStation 3, environ 18 heures pour l'étape principale [S7].
- **Flame** a montré que la technique servait à de vrais espions, avec une variante alors inconnue [S8]. **Shambles** l'a étendue à SHA-1 [S17].
- **Leçon** : on abandonne une fonction dès la première faiblesse théorique, car la pratique suit.
- **À contrôler** : aucun certificat signé en MD5 ou SHA-1 ([[Fonctions_de_hachage]]).

#### BEAST (2011)
- **Condition** : TLS 1.0 en CBC, qui prend comme IV le **dernier bloc chiffré** déjà envoyé. L'attaquant voit le trafic et peut faire émettre des requêtes au navigateur de la victime.
- **Mécanisme** : connaissant l'IV à l'avance, il prépare un bloc qui l'annule et teste ainsi une supposition sur un bloc antérieur [S5].
- **Leçon** : en CBC, unique ne suffit pas, l'IV doit être **imprévisible**.
- **À contrôler** : TLS 1.0 désactivé.

#### Heartbleed (2014)
- **Condition** : une version vulnérable d'OpenSSL avec l'extension *heartbeat*.
- **Mécanisme** : le client envoie un petit message et **annonce** une longueur. Le serveur recopiait cette longueur sans la comparer à la taille reçue : il renvoyait ce qui suivait en mémoire, jusqu'à 64 Ko par requête, autant de fois que voulu, sans trace dans les journaux habituels [S9].
- **Leçon** : corriger, **puis** changer les clés, révoquer les certificats et renouveler les mots de passe. Sans ces étapes, une clé déjà volée reste utilisable.
- **À contrôler** : les équipements embarqués, rarement mis à jour.

#### POODLE (2014)
- **Condition** : les deux côtés acceptent encore SSL 3.0.
- **Mécanisme** : l'attaquant fait échouer les connexions modernes, et le navigateur réessaie avec une version plus ancienne. Or SSL 3.0 ne vérifie pas le contenu du remplissage : on retrouve un oracle. Aucune correction n'existe pour ce protocole [S5].
- **À contrôler** : SSL 3.0 absent, pas seulement « moins prioritaire ».

#### FREAK et Logjam (2015)
- **Condition** : des suites « export », limitées à 512 bits par d'anciennes lois américaines, encore présentes dans le code.
- **Mécanisme** : l'attaquant modifie la négociation pour obtenir une clé RSA (FREAK) ou un groupe Diffie-Hellman (Logjam) de 512 bits, qu'il casse. Dans FREAK, le client acceptait cette petite clé **sans l'avoir demandée** [S10].
- **L'aggravation de Logjam** : l'essentiel du calcul ne dépend que du nombre premier. Fait une fois, il sert contre tous les serveurs qui partagent ce nombre [S11].
- **Leçon** : un affaiblissement volontaire survit à la loi qui l'imposait.
- **À contrôler** : aucune suite `EXPORT` ; groupes d'au moins 2 048 bits.

#### DROWN (2016)
- **Condition** : la **même clé privée** sert sur un serveur moderne et sur un service qui accepte SSLv2, même un autre protocole comme la messagerie.
- **Mécanisme** : l'attaquant enregistre une connexion TLS moderne, puis se sert du vieux service comme d'un oracle de type Bleichenbacher pour cette clé [S12].
- **Leçon** : la sécurité d'une clé est celle du **plus faible** endroit où elle est installée.
- **À contrôler** : où chaque certificat, y compris joker, est copié.

#### Sweet32 (2016)
- **Condition** : un chiffrement par blocs de **64 bits** et une connexion très longue.
- **Mécanisme** : c'est le paradoxe des anniversaires. Vers 2³² blocs, soit environ 34 Go, deux blocs chiffrés identiques deviennent probables. En CBC, cette égalité révèle le XOR de deux clairs. Les chercheurs ont récupéré un témoin de session après 785 Go, en moins de deux jours [S13].
- **Leçon** : la taille du **bloc** compte autant que celle de la clé.
- **À contrôler** : 3DES et Blowfish retirés de TLS, d'OpenVPN et d'IPsec.

#### ROCA (2017)
- **Condition** : une clé RSA générée par la bibliothèque des puces Infineon concernées.
- **Mécanisme** : les nombres premiers produits ont une **structure particulière**. Elle se reconnaît à la seule lecture de la clé publique, et rend la factorisation réalisable : au pire 3 mois de calcul d'un cœur pour 1 024 bits, et 100 ans pour 2 048 bits, durée que l'on divise en ajoutant des processeurs. L'aléa de la puce n'est pas en cause [S25].
- **Leçon** : un composant certifié peut contenir un défaut de conception ; il faut savoir remplacer un parc de cartes [S14].
- **À contrôler** : cartes à puce, TPM et jetons anciens, avec un outil qui teste les clés publiques.

#### KRACK (2017)
- **Condition** : un appareil Wi-Fi non corrigé, l'attaquant à portée radio.
- **Mécanisme** : il rejoue le message 3 de la poignée de main. L'appareil réinstalle la même clé et remet son compteur à zéro : le même flot chiffre deux messages. Sous Linux et Android 6.0 ou plus, la clé installée pouvait même être **nulle** [S15].
- **Leçon** : la norme elle-même était en cause ; une preuve ne couvre que ce qu'elle a modélisé.
- **À contrôler** : les mises à jour des **clients**, objets connectés compris.

#### EFAIL (2018)
- **Condition** : l'attaquant possède un ancien courriel chiffré ; le logiciel de la victime affiche le HTML et charge les images distantes.
- **Mécanisme** : il modifie le message chiffré pour que le texte déchiffré se retrouve **dans l'adresse d'une image**. En la chargeant, le logiciel envoie le texte à l'attaquant [S18]. L'absence de contrôle d'intégrité strict rend la modification possible.
- **Leçon** : ne **jamais** livrer un clair avant d'avoir vérifié l'intégrité.
- **À contrôler** : contenu distant bloqué, logiciels de messagerie à jour.

#### Dragonblood (2019)
- **Condition** : une implémentation de WPA3 dont la durée ou l'usage du cache dépend du mot de passe, ou un réseau en mode de transition.
- **Mécanisme** : chaque mesure élimine une partie des mots de passe possibles, ce qui rétablit le test par dictionnaire que WPA3 devait empêcher [S19].
- **Leçon** : un bon protocole peut être difficile à programmer sans fuite.
- **À contrôler** : micrologiciels à jour, phrase de passe longue même en WPA3.

#### TPM-Fail (2019)
- **Condition** : une puce TPM dont la durée de signature ECDSA dépend du nonce.
- **Mécanisme** : une signature un peu plus rapide trahit un nonce qui commence par des zéros. Avec assez de ces cas, la clé privée se calcule : 4 à 20 minutes en local, et 5 heures à distance contre un serveur VPN [S20]. L'algèbre est expliquée dans [[Signature_electronique]].
- **Leçon** : « dans une puce » ne veut pas dire « à l'abri ».
- **À contrôler** : les mises à jour du **micrologiciel**, souvent oubliées.

#### Zerologon (2020)
- **Condition** : un contrôleur de domaine non corrigé, joignable sur le réseau.
- **Mécanisme** : Netlogon chiffrait avec AES-CFB8 et un IV **toujours nul**. Pour une clé sur 256, un clair entièrement nul donne un chiffré entièrement nul. L'authentification peut donc réussir avec des zéros, sans connaître aucun secret ; il suffit d'essayer plusieurs fois, car la clé change à chaque session [S21].
- **Leçon** : AES n'a pas failli ; la règle d'usage du mode a été ignorée.
- **À contrôler** : correctifs des contrôleurs de domaine, et Netlogon sécurisé imposé.

#### Psychic Signatures (2022)
- **Condition** : une version de Java dont ECDSA avait été réécrit sans contrôler les bornes.
- **Mécanisme** : avec `r = 0` et `s = 0`, l'équation de vérification devient `0 = 0`. Une signature vide était valable pour tout message et toute clé [S22].
- **Leçon** : tester aussi ce qui doit être **refusé**, pas seulement ce qui doit passer.
- **À contrôler** : versions de Java, y compris celles embarquées dans des logiciels.

#### Terrapin (2023)
- **Condition** : SSH avec ChaCha20-Poly1305, ou CBC avec un MAC `-etm`, et un attaquant placé sur le trajet.
- **Mécanisme** : il insère un message ignoré pendant la poignée de main, encore non protégée, ce qui décale les **numéros de séquence**. Il peut ensuite supprimer autant de messages au début du canal chiffré sans que personne ne le voie, dont celui qui annonce des options de sécurité [S23].
- **Leçon** : authentifier **tous** les messages de la négociation, et remettre les compteurs à zéro au changement de clés.
- **À contrôler** : client **et** serveur à jour ; un seul côté ne suffit pas [S23].

### Dix contrôles tirés de ces attaques

1. TLS 1.2 et 1.3 seulement ; SSH à jour des deux côtés.
2. Aucune suite `RSA` (transport de clé), `EXPORT`, `RC4`, `3DES` ou `CBC`.
3. Aucune signature MD5 ou SHA-1 dans les certificats.
4. Une clé privée par usage et par serveur.
5. Un inventaire des lieux où chaque clé est copiée.
6. Une procédure testée de remplacement **rapide** des clés et des certificats.
7. Les micrologiciels (TPM, cartes, bornes, équipements) suivis comme les logiciels.
8. Des erreurs identiques vers l'extérieur, le détail dans les journaux internes.
9. Des comparaisons à temps constant dans le code maison.
10. Des tests qui vérifient les **refus** : signature vide, nonce répété, longueur fausse.

## Risques et attaques
- **Oublier une vieille version** : elle affaiblit aussi les échanges modernes.
- **Corriger l'algorithme mais pas la clé** : après une fuite de clé, il faut la remplacer, pas seulement mettre à jour.
- **Se croire à l'abri** car « personne n'a la clé » : plusieurs de ces attaques n'en ont pas besoin.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser un chiffrement authentifié | Essentiel | Recommandation | [S1] |
| Ne plus employer RC4 dans TLS | Essentiel | Norme | [S2] |
| Tenir à jour les bibliothèques cryptographiques | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`, `python3`.

```bash
python3 - <<'P'
# Nonce réutilisé avec un chiffrement par flot : le XOR des chiffrés donne le XOR des clairs
import os
flot=os.urandom(16); a=b"attaque a l aube"; b=b"retraite ce soir"
x=lambda p,q: bytes(i^j for i,j in zip(p,q))
c1,c2=x(a,flot),x(b,flot)
print("clair 2 retrouvé sans la clé :", x(x(c1,c2),a))
P
```

1. De quoi l'attaquant avait-il besoin ? Reliez cela à KRACK et au WEP.
2. Quel mécanisme évite ce problème ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

### Exercice 2 : reproduire quatre erreurs sur des jouets

Ces modèles tournent en mémoire, sans réseau ni logiciel réel visé.

```bash
python3 - <<'P'
import hashlib, hmac, secrets

# 1. Un IV figé à zéro (idée de Zerologon) : combien de clés donnent un résultat nul ?
def bloc(cle, x): return hmac.new(cle, x, "sha256").digest()[:16]      # remplace AES pour cette mesure
def cfb8(cle, clair, iv=bytes(16)):
    r, sortie = iv, b""
    for o in clair:
        c = o ^ bloc(cle, r)[0]; sortie += bytes([c]); r = r[1:] + bytes([c])
    return sortie
N = 50000
cles = [secrets.token_bytes(16) for _ in range(N)]
nuls = sum(cfb8(k, bytes(8)) == bytes(8) for k in cles)
print(f"IV nul : {nuls} clés sur {N}, soit 1 sur {N / nuls:.0f} (1 sur 256 attendu)")
alea = sum(cfb8(k, bytes(8), secrets.token_bytes(16)) == bytes(8) for k in cles)
print("IV imprévisible :", alea, "clé(s)")

# 2. Une comparaison qui s'arrête à la première erreur
def naive(a, b):
    n = 0
    for x, y in zip(a, b):
        n += 1
        if x != y: break
    return n                                                          # octets parcourus, donc temps passé
vrai = bytes.fromhex("5bdcc146bf60754e")
for essai in ("00dcc146bf60754e", "5b00c146bf60754e", "5bdcc14600000000"):
    print("essai", essai, "-> octets comparés :", naive(vrai, bytes.fromhex(essai)))

# 3. Un aléa réduit à 32768 graines (idée de Debian 2008)
cle = lambda graine: hashlib.sha256(b"cle" + graine.to_bytes(2, "big")).hexdigest()
victime = cle(secrets.randbelow(32768))
table = {cle(g): g for g in range(32768)}
print("clé de 256 bits retrouvée :", victime in table, "| entropie réelle : 15 bits")

# 4. Une longueur annoncée, jamais contrôlée (idée de Heartbleed)
memoire = b"BONJOUR" + b"|session=8f31|cle-privee=SECRET|"
def echo(annonce, reel, controle):
    if controle and annonce > reel: return b"(requete ignoree)"
    return memoire[:annonce]
print("sans contrôle :", echo(39, 7, False)); print("avec contrôle :", echo(39, 7, True))
P
```

3. Avec un IV nul, une clé sur 256 échoue : pourquoi cela suffit-il à un attaquant patient ?
4. Partie 2 : que mesure un attaquant qui ne voit que la durée ? Quelle fonction Python l'évite ?
5. Partie 3 : la clé fait 256 bits. Combien d'essais faut-il réellement ?
6. Partie 4 : quelle ligne corrige le défaut ? Pourquoi la correction ne suffit-elle pas après une fuite ?

Script exécuté le 2026-12-30 avec Python 3. La première partie remplace AES par une fonction pseudo-aléatoire, faute d'AES dans la bibliothèque standard : la proportion mesurée est la même.

## Fiches liées
- [[Modes_de_chiffrement_et_AEAD]]
- [[Generation_d_alea]]
- [[Algorithmes_obsoletes_et_audit_cryptographique]]
- [[Protocoles_cryptographiques]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *RFC 7465 - Prohibiting RC4 Cipher Suites*, IETF, version Standards Track, 2015-02 — https://www.rfc-editor.org/rfc/rfc7465.txt
- [S3] *EFF DES Cracker machine brings honesty to crypto debate*, EFF, version page consultée, 1998-07-17 — https://w2.eff.org/Privacy/Crypto/Crypto_misc/DESCracker/HTML/19980716_eff_descracker_pressrel.html
- [S4] *Weaknesses in the Key Scheduling Algorithm of RC4*, Fluhrer, Mantin, Shamir, version article, 2001 — https://www.cs.cornell.edu/people/egs/615/rc4_ksaproc.pdf
- [S5] *RFC 7457 - Summarizing Known Attacks on TLS and DTLS*, IETF, version Informational, 2015-02 — https://www.rfc-editor.org/rfc/rfc7457.txt
- [S6] *DSA-1571-1 - openssl, predictable random number generator*, Debian, version DSA-1571-1, 2008-05-13 — https://www.debian.org/security/2008/dsa-1571
- [S7] *MD5 considered harmful today*, Sotirov, Stevens et al., version page consultée, 2008-12-30 — https://www.win.tue.nl/hashclash/rogue-ca/
- [S8] *Counter-cryptanalysis (ePrint 2013/358)*, Marc Stevens, IACR, version résumé, 2013-06 — https://eprint.iacr.org/2013/358
- [S9] *The Heartbleed Bug*, heartbleed.com, version page consultée, 2026-12-26 — https://heartbleed.com/
- [S10] *CVE-2015-0204 (FREAK)*, CVE Program, version page consultée, 2015-01 — https://www.cve.org/CVERecord?id=CVE-2015-0204
- [S11] *Weak Diffie-Hellman and the Logjam Attack*, weakdh.org, version page consultée, 2026-12-26 — https://weakdh.org/
- [S12] *The DROWN Attack*, drownattack.com, version page consultée, 2026-12-26 — https://drownattack.com/
- [S13] *Sweet32: Birthday attacks on 64-bit block ciphers*, Inria, version page consultée, 2026-12-26 — https://sweet32.info/
- [S14] *CVE-2017-15361 (ROCA), bibliothèque RSA d'Infineon*, CVE Program, version page consultée, 2017-10-16 — https://www.cve.org/CVERecord?id=CVE-2017-15361
- [S15] *KRACK Attacks: Breaking WPA2*, KU Leuven, version page consultée, 2026-12-26 — https://www.krackattacks.com/
- [S16] *The ROBOT Attack*, robotattack.org, version page consultée, 2026-12-26 — https://robotattack.org/
- [S17] *SHA-1 is a Shambles*, Leurent et Peyrin, version page consultée, 2026-12-26 — https://sha-mbles.github.io/
- [S18] *EFAIL*, efail.de, version page consultée, 2026-12-26 — https://efail.de/
- [S19] *Dragonblood: Analysing WPA3's Dragonfly Handshake*, Vanhoef et Ronen, version page consultée, 2026-12-26 — https://wpa3.mathyvanhoef.com/
- [S20] *TPM-Fail*, tpm.fail, version page consultée, 2026-12-26 — https://tpm.fail/
- [S21] *Zerologon - Unauthenticated domain controller compromise*, Secura, version livre blanc, 2026-12-26 — https://www.secura.com/uploads/whitepapers/Zerologon.pdf
- [S22] *Psychic Signatures in Java (CVE-2022-21449)*, Neil Madden, version page consultée, 2022-04-19 — https://neilmadden.blog/2022/04/19/psychic-signatures-in-java/
- [S23] *Terrapin Attack*, Ruhr-Universität Bochum, version page consultée, 2026-12-26 — https://terrapin-attack.com/
- [S24] *SSLkeys*, Debian Wiki, version page consultée, 2026-12-30 — https://wiki.debian.org/SSLkeys
- [S25] *ROCA - Vulnerable RSA generation (CVE-2017-15361)*, CRoCS, université Masaryk, version page consultée, 2026-12-30 — https://crocs.fi.muni.cz/public/papers/rsa_ccs17
