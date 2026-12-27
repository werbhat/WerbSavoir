---
id: SAV-09-030
titre: Certificats en environnement industriel
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "MODBUS/TCP Security Protocol Specification (MB-TCP-Security)"
    organisme: Modbus Organization
    version: "v36"
    date: 2021-07-30
    url: https://www.modbus.org/file/secure/modbussecurityprotocol.pdf
  - titre: "OPC 10000-6 - Mappings, 6.2 Certificates"
    organisme: OPC Foundation
    version: "v1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/specs/OPC-10000-6/6.2
  - titre: "OPC 10000-12 - Discovery and Global Services, 7 Certificate Management"
    organisme: OPC Foundation
    version: "v1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/specs/OPC-10000-12/7
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Certificats en environnement industriel

## L'essentiel en 3 lignes
- Les versions sécurisées des protocoles industriels (**OPC UA**, **Modbus/TCP Security**) reposent sur des certificats.
- Un certificat expiré peut **arrêter un échange de production** : l'inventaire et les alertes comptent plus qu'ailleurs.
- Préférez une autorité **séparée** de celle du réseau de bureau.

## Fonctionnement
**Modbus/TCP Security** [S1]
- Port **802**, TLS 1.2 ou plus, authentification **mutuelle** obligatoire.
- Le certificat du client peut porter un **rôle**, dans une extension dédiée ; l'équipement s'en sert pour autoriser ou non une fonction.

**OPC UA**
- Chaque application a son certificat. Son SAN doit contenir l'**`ApplicationUri`** de l'application [S2].
- Un gestionnaire de certificats peut distribuer certificats et **listes de confiance** aux applications [S3].

**Particularités du terrain** (avis) : horloges mal réglées, équipements sans renouvellement automatique, zones sans Internet où il faut **apporter** les listes de révocation, interventions limitées aux arrêts planifiés.

### Cryptographie en environnement OT / ICS

#### Pourquoi c'est différent

| IT | OT |
|---|---|
| Priorité : **C**onfidentialité → I → D | Priorité : **D**isponibilité / sûreté → **I**ntégrité → C |
| Renouvellement en quelques années | Équipements gardés **des décennies** |
| Processeurs puissants | Automates et capteurs **contraints** (calcul, mémoire) |
| Latence tolérée | **Temps réel** (la milliseconde, voire moins) |
| Mises à jour fréquentes | Arrêts de production planifiés, requalification |
| Horloge synchronisée | Parfois **pas d'horloge fiable** → validation des certificats (dates) problématique |

*Tableau : avis, à nuancer selon l'installation.*

➡️ En OT, la cryptographie sert **d'abord à l'intégrité et à l'authenticité** (éviter qu'une commande soit forgée ou modifiée) avant la confidentialité.

#### Protocoles industriels historiques — aucun chiffrement

**Modbus, Profibus, PROFINET (RT), DNP3 (sans SA), IEC 60870-5-104, BACnet, EtherNet/IP (CIP) classique, S7comm (ancien)** : ni authentification, ni intégrité cryptographique (au mieux un CRC, qui ne protège que contre les erreurs **accidentelles**).
➡️ Un attaquant présent sur le réseau peut **lire, rejouer, injecter** des commandes. Le détail, protocole par protocole, est dans [[Comparatif_des_protocoles_OT]].

#### Les versions sécurisées

| Protocole | Variante sécurisée | Mécanismes | Fiche |
|---|---|---|---|
| **Modbus/TCP** | Modbus/TCP Security (port **802**) [S1] | TLS 1.2 ou plus, authentification mutuelle, rôle dans le certificat | [[Modbus_securite]] |
| **OPC UA** | Modes `Sign` et `SignAndEncrypt` | Certificats d'application ; éviter `None`, `Basic128Rsa15` et `Basic256` | [[OPC_UA_securite]] |
| **DNP3** | *Secure Authentication* v5, v6, ou TLS | Défi-réponse ; certificats X.509 en v6 | [[DNP3]] |
| **IEC 60870-5-104** | IEC 62351 | TLS | [[IEC_104_securite]] |
| **IEC 61850** (MMS, GOOSE, SV) | IEC 62351-4 et 62351-6 | TLS ; authentification des trames | [[IEC_61850_securite]] |
| **EtherNet/IP** | CIP Security | TLS et DTLS, certificats ou clés partagées | [[EtherNet_IP_et_CIP]] |
| **PROFINET** | Classes de sécurité 1 à 3 | Robustesse, puis intégrité, puis confidentialité | [[PROFINET_securite]] |
| **S7comm** | Communication sécurisée, TIA Portal V17 et plus | TLS, certificat de l'automate | [[S7comm_securite]] |

#### Ce que dit l'IEC 62443

La norme demande notamment d'authentifier les équipements, de protéger l'intégrité et la confidentialité des échanges, et d'employer une cryptographie **reconnue** avec une gestion de clés sérieuse. Son texte est **payant** : il n'a pas été lu, aucun numéro d'exigence n'est donc cité ici. Voir [[IEC_62443_industriel]].

#### Approche pragmatique en OT

1. **Segmentation d'abord** (zones et conduits) : la cryptographie ne remplace pas une architecture saine.
2. Sur les **conduits** entre zones : **tunnels chiffrés** (IPsec / VPN, passerelles TLS) quand les équipements ne savent pas chiffrer.
3. **Signature des firmwares et des projets d'automates**, vérification au chargement (Secure Boot).
4. **PKI OT dédiée** (séparée de la PKI IT), avec certificats à **longue durée de vie maîtrisée** et une stratégie de révocation **hors ligne** (CRL distribuées) si l'OCSP n'est pas joignable.
5. **Accès distants** : VPN + MFA + bastion, sessions journalisées.
6. Prévoir la **crypto-agilité** et le **post-quantique** dans les **cahiers des charges** des équipements achetés aujourd'hui (ils seront peut-être encore en service dans vingt ans).
7. Tester l'impact de la **latence** du chiffrement sur les boucles de régulation avant tout déploiement.

### Certificats en environnement OT / ICS

#### Où trouve-t-on des certificats en OT ?

| Usage | Exemples |
|---|---|
| Protocoles industriels sécurisés | **OPC UA** (certificat par application), **Modbus/TCP Security** (TLS, port 802), **CIP Security**, **IEC 62351** (postes électriques) |
| Ingénierie | Communication PG/PC ↔ automate (Siemens S7-1500, TIA Portal ≥ V17), serveurs web des automates |
| Infrastructure | VPN d'accès distant, pare-feu industriels, 802.1X sur switches industriels |
| Intégrité | **Signature des firmwares** et des projets d'automates |
| Supervision | SCADA / historiens en HTTPS, LDAPS vers l'AD industriel |

#### OPC UA — points spécifiques

- Chaque application (client **et** serveur) possède un **certificat d'instance d'application** ; son **SAN doit contenir l'`ApplicationUri`** (URI) **et** le nom d'hôte, sinon la connexion est refusée.
- Gestion par **listes de confiance** (dossiers type `own/`, `trusted/certs`, `trusted/crl`, `issuers/certs`, `issuers/crl`, `rejected/`) :
  - un certificat inconnu atterrit dans `rejected/` → l'**approuver** = le déplacer dans `trusted/certs` ;
  - avec une PKI : placer la **racine/intermédiaire** dans `issuers/` ou `trusted/` **et leurs CRL** dans le dossier `crl/` correspondant. ⚠️ **Beaucoup de piles OPC UA refusent la connexion si la CRL de l'émetteur est absente ou expirée.**
- **GDS** (*Global Discovery Server*, OPC UA Part 12) : distribue et renouvelle les certificats et les listes de confiance en mode **push** ou **pull** → c'est l'« autoenrollment » de l'OPC UA.
- Politiques : utiliser `Basic256Sha256` au minimum, `Aes256_Sha256_RsaPss` de préférence, mode **SignAndEncrypt** ; désactiver `None`, `Basic128Rsa15`, `Basic256`.

#### Modbus/TCP Security

- TLS ≥ 1.2, **authentification mutuelle** obligatoire, port **802**.
- Le certificat client peut porter un **rôle** (extension dédiée `1.3.6.1.4.1.50316.802.1`) utilisé par l'équipement pour **autoriser** les fonctions Modbus (lecture seule, écriture…).

#### Bonnes pratiques PKI en OT

1. **PKI OT séparée** de la PKI IT (racine distincte), dans l'esprit des zones et conduits ([[Segmentation_et_zones]]).
2. **Durées de vie adaptées** : les équipements ne savent pas toujours se renouveler automatiquement → durées plus longues (quelques années, avis), mais **inventaire et alertes** obligatoires.
3. **Horloge** : un automate sans NTP fiable rejettera des certificats « pas encore valides » ou « expirés » → prévoir NTP dans la zone, ou une marge sur `notBefore`.
4. **Révocation hors ligne** : CRL copiées dans la zone (pas d'accès Internet), publication planifiée ; OCSP rarement accessible.
5. Fenêtres de renouvellement alignées sur les **arrêts planifiés** et testées en pré-production (impact sur la communication temps réel).
6. Exiger des fournisseurs : support de PKI externe (pas seulement d'auto-signés), import de CRL, protocoles de gestion (GDS, EST, SCEP), crypto-agilité.

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Protocoles d'origine** (Modbus/TCP sur le port 502) : ni chiffrement, ni authentification.
- **« Accepter tous les certificats »** activé à la mise en service et jamais retiré.
- **Certificats de dix ans** posés par le constructeur, sans propriétaire connu.
- **Liste de révocation absente** : selon le produit, la connexion est refusée ou le contrôle est ignoré. À tester avant la mise en production.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Authentification mutuelle pour Modbus/TCP Security | Essentiel | Norme | [S1] |
| SAN contenant l'`ApplicationUri` pour OPC UA | Essentiel | Norme | [S2] |
| Autorité distincte pour le réseau industriel | Renforcé | Avis | — |
| Inventaire des certificats avec propriétaire et date de fin | Essentiel | Avis | — |
| Renouveler pendant les arrêts planifiés, après essai | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
# Certificat d'application OPC UA fictif
openssl req -x509 -newkey rsa:3072 -nodes -keyout opc.key -out opc.crt -days 730 -subj "/CN=Automate de labo" \
  -addext "subjectAltName=URI:urn:labo:automate1:serveur,DNS:automate1.labo.test" 2>/dev/null
openssl x509 -in opc.crt -noout -ext subjectAltName
# Certificat client Modbus/TCP Security avec un rôle
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout mb.key -out mb.crt -days 365 -subj "/CN=Poste de supervision" \
  -addext "1.3.6.1.4.1.50316.802.1=ASN1:UTF8String:Operateur" 2>/dev/null
openssl x509 -in mb.crt -noout -text | grep -A1 "50316"
# Alerte : le certificat finit-il dans moins de 800 jours ?
openssl x509 -in opc.crt -noout -checkend $((800*86400)) || echo "à planifier au prochain arrêt"
```

1. Que se passe-t-il si l'on renomme l'application sans refaire son certificat ?
2. Qui, dans l'organisation, doit recevoir l'alerte ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[IEC_62443_industriel]]
- [[Segmentation_et_zones]]
- [[Authentification_mutuelle_TLS]]
- [[Cycle_de_vie_des_certificats]]

## Sources
- [S1] *MODBUS/TCP Security Protocol Specification (MB-TCP-Security)*, Modbus Organization, version v36, 2021-07-30 — https://www.modbus.org/file/secure/modbussecurityprotocol.pdf
- [S2] *OPC 10000-6 - Mappings, 6.2 Certificates*, OPC Foundation, version v1.05, 2026-12-26 — https://reference.opcfoundation.org/specs/OPC-10000-6/6.2
- [S3] *OPC 10000-12 - Discovery and Global Services, 7 Certificate Management*, OPC Foundation, version v1.05, 2026-12-26 — https://reference.opcfoundation.org/specs/OPC-10000-12/7
