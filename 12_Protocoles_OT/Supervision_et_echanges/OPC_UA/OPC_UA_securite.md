---
id: SAV-12-007
titre: OPC UA - sécurité et gestion des certificats
domaine: 12_Protocoles_OT
sous_domaine: Supervision_et_echanges/OPC_UA
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Practical Security Recommendations for building OPC UA Applications"
    organisme: OPC Foundation
    version: "3"
    date: 2018-06
    url: https://opcfoundation.org/wp-content/uploads/2017/11/OPC-UA-Security-Advise-EN.pdf
  - titre: "OPC UA Part 2 - Security Model"
    organisme: OPC Foundation
    version: "1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/Core/Part2/v105/docs/4
  - titre: "OPC UA Part 4 - Services, sécurité et certificats"
    organisme: OPC Foundation
    version: "1.05"
    date: 2026-12-26
    url: https://reference.opcfoundation.org/Core/Part4/v105/docs/6.1
  - titre: "OPC UA Security Analysis 2022"
    organisme: BSI
    version: "2022"
    date: 2026-12-26
    url: https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Publications/Studies/OPCUA/OPCUA_2022_EN.pdf?__blob=publicationFile
  - titre: "APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)"
    organisme: CISA
    version: "page consultée"
    date: 2026-12-26
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "asyncua, security_policies.py (code source)"
    organisme: FreeOpcUa
    version: "branche master"
    date: 2026-12-26
    url: https://raw.githubusercontent.com/FreeOpcUa/opcua-asyncio/master/asyncua/crypto/security_policies.py
---
<!-- WerbSavoir – Développé par @WerbHat -->
# OPC UA : sécurité et gestion des certificats

## L'essentiel en 3 lignes
- Trois réglages font la sécurité : **mode** (`Sign` ou `SignAndEncrypt`), **confiance** (liste de certificats) et **droits** par utilisateur.
- Le mode `None` ne protège rien ; l'OPC Foundation demande au minimum la politique **`Basic256Sha256`** [S1].
- L'erreur la plus fréquente : un serveur bien chiffré qui **accepte tous les certificats**.

## Fonctionnement
### Quatre verrous, dans l'ordre
| Verrou | Question | Mécanisme |
|---|---|---|
| 1. Réseau | Qui peut joindre 4840 ? | Pare-feu |
| 2. Canal | Quelle **application** ? | Certificats échangés, listes de confiance |
| 3. Session | Quelle **personne** ? | Compte, certificat utilisateur, jeton |
| 4. Nœud | Quel **droit** ? | Lecture, écriture, appel, par rôle |

Ouvrir un verrou n'ouvre pas les autres. L'exercice montre les trois derniers.

### Les modes

**Légende** : ✅ oui · ❌ non

| Mode | Intégrité, authenticité | Confidentialité | Usage |
|---|---|---|---|
| `None` | ❌ Non | ❌ Non | Essai seulement ; doit être désactivé par défaut quand un autre profil existe [S2] |
| `Sign` | ✅ **Oui** | ❌ Non | Réseau maîtrisé avec sonde de détection |
| `SignAndEncrypt` | ✅ **Oui** | ✅ **Oui** | Réseau partagé ou non maîtrisé, données sensibles |

L'ANSSI admet l'intégrité et l'authenticité seules sur un réseau maîtrisé, où le chiffrement gênerait la détection ; ailleurs, il faut chiffrer [S6].

### Les politiques
| Politique | Avis |
|---|---|
| `Basic128Rsa15`, `Basic256` | **À refuser** : anciennes, fondées sur SHA-1 ; la bibliothèque `asyncua` les signale obsolètes, à ne plus utiliser [S7] |
| `Basic256Sha256` | Minimum demandé en 2018 [S1] |
| `Aes128_Sha256_RsaOaep` | Correct |
| `Aes256_Sha256_RsaPss` | À préférer si tous les clients la prennent en charge |

Pour la taille des clés RSA, voir [[Tailles_de_cles_et_algorithmes]].

### Les certificats d'application
Chaque application, cliente ou serveur, possède un **certificat d'instance** et sa clé privée [S3]. Il contient l'**URI de l'application**, comparée à celle annoncée.

| | Auto-signés | Autorité de certification |
|---|---|---|
| Principe | Chaque serveur approuve chaque client **à la main** | Le serveur approuve l'autorité |
| Convient à | Quelques clients et un serveur [S3] | Installations plus grandes : gestion centrale recommandée [S3] |
| Ajouter un client | Intervenir sur chaque serveur | Émettre un certificat |
| Retirer un client | Supprimer son certificat partout | Révoquer, **si** les listes de révocation sont diffusées |
| Danger | Lassitude : on finit par tout accepter | Tout certificat de l'autorité est accepté : **autorité dédiée à l'OT** |

Un **serveur de découverte global** (GDS) peut distribuer certificats et listes de confiance aux applications [S1].

### Le premier contact, sans se faire piéger
Au premier essai, le certificat du client arrive dans un dossier **« rejetés »** du serveur. La règle d'OPC UA : ne jamais communiquer avec une application à laquelle on ne fait pas confiance [S3].

1. Sur le client, relever l'**empreinte** de son certificat.
2. Sur le serveur, ouvrir le certificat rejeté et relever la sienne.
3. **Comparer les deux par un autre moyen** : sur place, par téléphone.
4. Identiques : déplacer vers « approuvés ». Sinon : incident.
5. Faire de même côté client pour le certificat du serveur.
6. **Désactiver** l'option « accepter automatiquement », souvent activée pendant la mise en service.

### Les comptes et les droits

**Légende** : ✅ autorisé · ⚠️ sous condition · ⛔ interdit

| Rôle | Lire | Écrire les consignes | Appeler une méthode | Configurer |
|---|---|---|---|---|
| Historisation | ✅ Oui | ⛔ Non | ⛔ Non | ⛔ Non |
| Opérateur | ✅ Oui | ✅ Oui | ⚠️ Selon la méthode | ⛔ Non |
| Maintenance | ✅ Oui | ✅ Oui | ✅ Oui | ⛔ Non |
| Administrateur | ✅ Oui | ⛔ Non | ⛔ Non | ✅ Oui |

L'OPC Foundation demande de limiter l'identité anonyme, car on ne sait pas **qui** a agi [S1].

### Ce que la sécurité d'OPC UA ne règle pas
- Un **client autorisé mais compromis** écrit normalement.
- L'automate derrière le serveur reste joignable en Modbus ou S7 : **fermer ce chemin**.
- Un défaut du logiciel serveur : le mettre à jour. L'étude du BSI rappelle que des **listes de confiance mal configurées** ont été relevées dans des produits du commerce [S4].

### Durcir un serveur, pas à pas
1. Lister les points d'accès réellement proposés, avec un client de test.
2. Supprimer `None` et les politiques anciennes.
3. Remplacer le certificat livré par défaut, protéger la clé privée.
4. Vider la liste de confiance, puis n'y ajouter que les clients connus.
5. Supprimer l'accès anonyme ; un compte par usage, mot de passe propre.
6. Passer toutes les variables en lecture seule, puis ouvrir au besoin.
7. Activer les **événements d'audit** et les envoyer au collecteur.
8. Noter la date d'expiration des certificats et prévenir **deux mois avant** (avis).

### Dépanner sans affaiblir
| Message | Mauvaise réponse | Bonne réponse |
|---|---|---|
| `BadCertificateUntrusted` | Tout accepter | Comparer l'empreinte, approuver ce certificat |
| `BadCertificateTimeInvalid` | Ignorer les dates | Corriger l'heure ou renouveler |
| `BadSecurityPolicyRejected` | Activer `None` | Mettre le client à jour |
| `BadUserAccessDenied` | Passer en administrateur | Donner le droit manquant |

## Risques et attaques
| Attaque | Condition | Parade |
|---|---|---|
| Connexion anonyme et écriture | `None` ou anonyme actif | Verrous 2 à 4 |
| Essai de mots de passe | Compte par défaut [S5] | Comptes propres, blocage, alerte |
| Interception | Client qui accepte tout certificat | Liste de confiance des **deux** côtés |
| Vol de la clé privée d'un poste | Fichier lisible par tous | Droits stricts, révocation, renouvellement |
| Repli vers `None` | Point d'accès faible encore proposé | Le supprimer, pas seulement le déconseiller |
| Saturation de sessions | Port ouvert à tous | Filtrage, limite de sessions |

Le CISA recommande face à l'outil décrit dans l'alerte AA22-103A : sécurité OPC UA correctement configurée, **authentification des applications activée et listes de confiance explicites**, clés privées et mots de passe protégés [S5].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Limiter le port 4840 aux clients connus (R102) | Essentiel | Recommandation | [S6] |
| Désactiver le mode `None` | Essentiel | Recommandation | [S1] |
| Politique `Basic256Sha256` au minimum | Essentiel | Recommandation | [S1] |
| Authentification des applications et liste de confiance explicite | Essentiel | Recommandation | [S5] |
| Ne jamais communiquer avec une application non approuvée | Essentiel | Norme | [S3] |
| Protéger clés privées et mots de passe | Essentiel | Recommandation | [S5] |
| Autorité de certification et gestion centrale pour un parc important | Renforcé | Recommandation | [S3] |
| Activer les événements d'audit | Renforcé | Recommandation | [S1] |
| Chiffrement sur tout réseau non maîtrisé (R134) | Renforcé | Recommandation | [S6] |
| Sonde de détection et mode `Sign` sur les réseaux critiques maîtrisés | Élevé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, par rapprochement avec les classes C1 à C4 du guide ANSSI-PA-108 quand la mesure en vient.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test (root), avec des équipements **simulés** ou des trames fabriquées. Ne rien envoyer vers une installation réelle.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3-venv tshark tcpdump openssl
python3 -m venv /opt/ot && /opt/ot/bin/pip install asyncua cryptography
export PATH=/opt/ot/bin:$PATH
mkdir -p ~/lab && cd ~/lab
```

Objectif : un serveur qui exige certificat approuvé **et** mot de passe, et quatre tentatives de connexion.

**`serveur_sur.py`**
```python
import asyncio, hashlib, hmac
from pathlib import Path
from asyncua import Server, ua
from asyncua.crypto.permission_rules import User, UserRole
from asyncua.crypto.truststore import TrustStore
from asyncua.crypto.validator import CertificateValidator, CertificateValidatorOptions as V
SEL = b"sel-du-lab"; H = lambda p: hashlib.scrypt(p.encode(), salt=SEL, n=2**14, r=8, p=1)
COMPTES = {"operateur": H("Phrase-de-lab-2026")}
class Comptes:
    def get_user(self, iserver, username=None, password=None, certificate=None):
        ok = username in COMPTES and hmac.compare_digest(COMPTES[username], H(password or ""))
        print("connexion", username, "acceptée" if ok else "REFUSÉE", flush=True)
        return User(role=UserRole.User, name=username) if ok else None
async def main():
    s = Server(user_manager=Comptes()); await s.init(); await s.set_application_uri("urn:lab:serveur")
    s.set_endpoint("opc.tcp://127.0.0.1:4840/four")
    s.set_security_policy([ua.SecurityPolicyType.Aes256Sha256RsaPss_SignAndEncrypt])
    s.set_identity_tokens([ua.UserNameIdentityToken])
    await s.load_certificate("serveur.der"); await s.load_private_key("serveur.pem")
    confiance = TrustStore([Path("confiance")], []); await confiance.load()
    s.set_certificate_validator(CertificateValidator(V.TIME_RANGE | V.URI | V.TRUSTED | V.PEER_CLIENT, confiance))
    ns = await s.register_namespace("http://lab.local/four")
    await (await s.nodes.objects.add_object(ns, "Four")).add_variable(ns, "Consigne", 60.0)
    async with s: await asyncio.sleep(30)
asyncio.run(main())
```

**`essais.py`**
```python
import asyncio, logging
from asyncua import Client, ua
from asyncua.crypto.security_policies import SecurityPolicyAes256Sha256RsaPss
logging.disable(logging.CRITICAL)
async def essai(titre, cert=None, mdp=None):
    c = Client("opc.tcp://127.0.0.1:4840/four", timeout=4)
    try:
        if cert:
            c.application_uri = f"urn:lab:{cert}"
            await c.set_security(SecurityPolicyAes256Sha256RsaPss, f"{cert}.der", f"{cert}.pem", server_certificate="serveur.der", mode=ua.MessageSecurityMode.SignAndEncrypt)
        if mdp: c.set_user("operateur"); c.set_password(mdp)
        async with c:
            ns = await c.get_namespace_index("http://lab.local/four")
            print(titre, ": consigne =", await (await c.nodes.objects.get_child_from_string(f"{ns}:Four/{ns}:Consigne")).read_value())
    except Exception as e: print(titre, ": REFUSÉ,", type(e).__name__, str(e)[:90])
async def main():
    await essai("1. sans sécurité, anonyme     ")
    await essai("2. certificat inconnu         ", "intrus", "Phrase-de-lab-2026")
    await essai("3. bon certificat, mauvais mdp", "supervision", "azerty")
    await essai("4. bon certificat, bon mdp    ", "supervision", "Phrase-de-lab-2026")
asyncio.run(main())
```

```bash
mkdir confiance
certif() { openssl req -x509 -newkey rsa:3072 -nodes -days 30 -subj "/CN=$1" -keyout "$1.pem" -outform DER -out "$1.der" -addext "subjectAltName=URI:urn:lab:$1,DNS:localhost" -addext "keyUsage=critical,digitalSignature,nonRepudiation,keyEncipherment,dataEncipherment,keyCertSign" -addext "extendedKeyUsage=$2" 2>/dev/null; }
certif serveur serverAuth; certif supervision clientAuth; certif intrus clientAuth
cp supervision.der confiance/
python3 serveur_sur.py > journal.txt 2>&1 & sleep 4
tcpdump -i lo -w opcua.pcap tcp port 4840 2>/dev/null & sleep 1
python3 essais.py; sleep 1; kill %2; sleep 1
grep connexion journal.txt
tshark -r opcua.pcap -Y "opcua.transport.type==MSG" 2>/dev/null | tail -3
kill %1
```
**Résultat obtenu lors de l'essai**
```text
1. sans sécurité, anonyme      : REFUSÉ, BadSecurityPolicyRejected
2. certificat inconnu          : REFUSÉ, BadCertificateUntrusted
3. bon certificat, mauvais mdp : REFUSÉ, BadUserAccessDenied
4. bon certificat, bon mdp     : consigne = 60.0
connexion operateur REFUSÉE
connexion operateur acceptée
… OpcUa … UA Secure Conversation Message (encrypted)
```
**À observer :** la tentative 2 utilise le **bon** mot de passe et échoue quand même. Le journal des comptes n'en garde aucune trace : elle est arrêtée au verrou précédent.

**Questions**
1. Copiez `intrus.der` dans `confiance/` et relancez. Que devient la tentative 2 ?
2. Quel réglage d'un vrai serveur produit le même effet pour **tous** les intrus ?
3. Où faut-il surveiller pour voir les tentatives 1 et 2 ?

*Réponses :* 1. Elle réussit. 2. « Accepter automatiquement les certificats ». 3. Dans les événements d'audit du canal sécurisé, pas dans ceux des comptes.

## Fiches liées
- [[OPC_UA_fonctionnement]]
- [[Certificats_en_environnement_industriel]]
- [[Authentification_mutuelle_TLS]]
- [[Tailles_de_cles_et_algorithmes]]
- [[Comparatif_des_protocoles_OT]]
- [[Cycle_de_vie_des_certificats]]
- [[Wireshark_OPC_UA]]

## Sources
- [S1] *Practical Security Recommendations for building OPC UA Applications*, OPC Foundation, version 3, 2018-06 — https://opcfoundation.org/wp-content/uploads/2017/11/OPC-UA-Security-Advise-EN.pdf
- [S2] *OPC UA Part 2 - Security Model*, OPC Foundation, version 1.05, 2026-12-26 — https://reference.opcfoundation.org/Core/Part2/v105/docs/4
- [S3] *OPC UA Part 4 - Services, sécurité et certificats*, OPC Foundation, version 1.05, 2026-12-26 — https://reference.opcfoundation.org/Core/Part4/v105/docs/6.1
- [S4] *OPC UA Security Analysis 2022*, BSI, version 2022, 2026-12-26 — https://www.bsi.bund.de/SharedDocs/Downloads/EN/BSI/Publications/Studies/OPCUA/OPCUA_2022_EN.pdf?__blob=publicationFile
- [S5] *APT Cyber Tools Targeting ICS/SCADA Devices (AA22-103A)*, CISA, version page consultée, 2026-12-26 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa22-103a
- [S6] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S7] *asyncua, security_policies.py (code source)*, FreeOpcUa, version branche master, 2026-12-26 — https://raw.githubusercontent.com/FreeOpcUa/opcua-asyncio/master/asyncua/crypto/security_policies.py
