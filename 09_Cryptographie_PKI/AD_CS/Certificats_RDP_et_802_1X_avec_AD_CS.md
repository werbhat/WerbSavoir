---
id: SAV-09-040
titre: AD CS en pratique - certificats RDP et 802.1X
domaine: 09_Cryptographie_PKI
sous_domaine: AD_CS
niveau: Renforcé
public: technicien
statut: À vérifier
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "Configure certificate auto-enrollment"
    organisme: Microsoft
    version: "page"
    date: 2025-05-30
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-server-certificate-auto-enrollment
  - titre: "Certificate template concepts"
    organisme: Microsoft
    version: "page"
    date: 2024-02-18
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
  - titre: "Remote Desktop Services enrolling for TLS certificate from an Enterprise CA"
    organisme: Microsoft (Ask the Directory Services Team)
    version: "article"
    date: 2024-08-19
    url: https://techcommunity.microsoft.com/blog/askds/remote-desktop-services-enrolling-for-tls-certificate-from-an-enterprise-ca/4137437
  - titre: "Configure certificate templates for PEAP and EAP requirements (NPS)"
    organisme: Microsoft
    version: "page"
    date: 2025-01-16
    url: https://learn.microsoft.com/en-us/windows-server/networking/technologies/nps/nps-manage-cert-requirements
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AD CS en pratique : certificats RDP et 802.1X

## L'essentiel en 3 lignes
- Un certificat interne supprime l'alerte de Bureau à distance et authentifie les **machines** sur le réseau.
- Dans les deux cas : un modèle dédié, un groupe, une GPO, puis un renouvellement sans intervention.
- En 802.1X, le client doit **vérifier le certificat du serveur RADIUS**.

## Fonctionnement
Prérequis : [[Architecture_et_installation_AD_CS]] et [[Modeles_et_inscription_automatique_AD_CS]].

### Certificats RDP

**But** : les connexions Bureau à distance vers les serveurs du domaine présentent un certificat émis par l'AC (fin de l'alerte « identité de l'ordinateur distant »), avec renouvellement automatique.

#### Modèle « Accès RDP »

1. Dupliquer le modèle **Ordinateur**.
2. **Général** : nom complet *Accès RDP - Certificat* → nom du modèle `AccesRDP-Certificat` (sans espace ni accent — **à noter**, utilisé par la GPO).
3. **Extensions** → *Stratégies d'application* → *Modifier* → *Ajouter* → **Nouveau** : nom `Certificat RDP`, OID **`1.3.6.1.4.1.311.54.1.2`** (*Remote Desktop Authentication*).

4. Supprimer *Authentification du client* et *Authentification du serveur* : **seule** la stratégie RDP doit rester [S3].

5. **Sécurité** : groupe d'ordinateurs dédié (ex. `GG-RDP-Cert`, contenant les serveurs) → **Lecture + Inscription**, et **surtout pas *Inscription automatique*** [S3]. C'est le service de configuration du Bureau à distance qui demande et renouvelle ce certificat, et donne à *Service réseau* l'accès à la clé. Avec l'inscription automatique, l'ancien certificat est archivé au renouvellement et les connexions échouent. Les contrôleurs de domaine ne font pas partie des *Ordinateurs du domaine* : ajoutez-les à part si besoin.

6. Publier le modèle sur l'AC ([[Modeles_et_inscription_automatique_AD_CS]] étape 4).

#### GPO

**Configuration ordinateur** → *Stratégies* → *Modèles d'administration* → *Composants Windows* → *Services Bureau à distance* → *Hôte de la session Bureau à distance* → **Sécurité** :

| Paramètre | Valeur |
|---|---|
| **Modèle de certificat d'authentification serveur** | Activé → `AccesRDP-Certificat` : le **nom du modèle**, jamais son nom complet, sinon un nouveau certificat est demandé à chaque application de la GPO [S3] |
| **Nécessite l'utilisation d'une couche de sécurité spécifique pour les connexions distantes (RDP)** | Activé → **SSL** |
| *Exiger l'authentification utilisateur pour les connexions à distance à l'aide de l'authentification au niveau du réseau* | Activé (NLA) |

> **À noter** : l'option « **SSL** » signifie « **TLS** » ; elle ne force **pas** TLS 1.0 — la version négociée est la plus haute supportée par les deux côtés (TLS 1.2 sur un système à jour). Désactiver TLS 1.0/1.1 au niveau de Schannel.

Lier la GPO à l'OU des serveurs.

#### Vérifier

- **Avant** : cadenas RDP → « identité vérifiée en utilisant **Kerberos** ».
- **Après** (certificat émis, visible dans `certlm.msc` et dans *Certificats délivrés* de l'AC) : « identité vérifiée en utilisant **un certificat de serveur et Kerberos** ».

- Depuis une machine **hors domaine**, l'alerte persiste tant que la **racine** n'y est pas importée ([[Architecture_et_installation_AD_CS]]).

```powershell
# Empreinte du certificat utilisé par RDP
Get-CimInstance -Namespace root\cimv2\TerminalServices -ClassName Win32_TSGeneralSetting | Select-Object TerminalName, SSLCertificateSHA1Hash
```

### Authentification 802.1X des ordinateurs (EAP-TLS / NPS)

**Problème** : avec un certificat **utilisateur**, la connexion réseau (Wi-Fi / filaire 802.1X) n'est établie qu'**après** l'ouverture de session → scripts GPO de démarrage et prise en main à distance impossibles sur une session fermée.
**Solution** : un certificat **ordinateur** → la machine s'authentifie dès l'**écran de verrouillage**.

#### Modèle « Workstation_Auth_EAP-TLS »

1. Dupliquer **Authentification de station de travail** (*Workstation Authentication*).
2. **Compatibilité** : versions récentes ; **Général** : nom `Workstation_Auth_EAP-TLS` ; **Chiffrement** : taille de clé ≥ 3072.
3. **Sécurité** : **Ordinateurs du domaine** (ou un groupe dédié) → **Inscription + Inscription automatique** (ici, elle convient). Le certificat doit porter l'usage *Authentification du client* [S4].

4. Publier le modèle sur l'AC.

#### Stratégie réseau NPS (serveur RADIUS Microsoft)

Console **Serveur NPS** → *Stratégies* → *Stratégies réseau* → **Nouveau** :
1. Nom de la stratégie ; **Conditions** → *Ajouter* → **Groupes d'ordinateurs** → *Ordinateurs du domaine* (ou groupe dédié).
2. **Accès accordé**.
3. Méthode d'authentification : type EAP **Microsoft : Carte à puce ou autre certificat** → *Modifier* → choisir le **certificat du serveur NPS**. Son **sujet ne doit pas être vide**, sinon NPS ne le propose pas [S4].

4. Terminer. (Installation de NPS et configuration des points d'accès / commutateurs RADIUS : hors de ce guide.)

#### Déploiement des certificats

- **Manuel** : `certlm.msc` → *Personnel* → *Demander un nouveau certificat* → *Stratégie d'inscription à Active Directory* → `Workstation_Auth_EAP-TLS` → **Inscription**.
- **Automatique** : GPO d'inscription automatique ([[Modeles_et_inscription_automatique_AD_CS]]) sur les ordinateurs → `gpupdate`.
- **Côté client** : profil Wi-Fi / filaire (GPO *Stratégies de réseau sans fil / câblé*) en **EAP-TLS**, mode d'authentification **Authentification de l'ordinateur**, en **validant le certificat du serveur NPS** (sinon un faux point d'accès peut usurper le réseau).

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

## Risques et attaques
- **Client qui ne vérifie pas le serveur RADIUS** : un faux point d'accès peut se faire passer pour le réseau.
- **Habitude de cliquer sur l'alerte RDP** : l'homme du milieu passe inaperçu.
- **Modèle ouvert à tous les ordinateurs** sans nécessité.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer l'inscription automatique par GPO | Essentiel | Recommandation | [S1] |
| Valider le certificat du serveur RADIUS sur chaque client | Essentiel | Avis | — |
| Exiger l'authentification au niveau du réseau (NLA) pour RDP | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : domaine de test, un serveur et un poste, sans lien avec un réseau réel.

1. Appliquez la partie RDP à un seul serveur de test, puis comparez l'information de sécurité de la connexion avant et après.
2. Supprimez le certificat du serveur, lancez `gpupdate /force` : revient-il seul ? Qui l'a demandé ?
3. Pour 802.1X, importez une racine différente côté client : la connexion doit **échouer**.

**À VÉRIFIER** : procédure et exercice non exécutés (aucun Windows Server de test disponible). Le libellé français des écrans n'a pas pu être contrôlé.

## Fiches liées
- [[Modeles_et_inscription_automatique_AD_CS]]
- [[Wi_Fi_WPA2_WPA3_802_1X]]
- [[GPO_de_securite]]
- [[Cycle_de_vie_des_certificats]]

## Sources
- [S1] *Configure certificate auto-enrollment*, Microsoft, version page, 2025-05-30 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/configure-server-certificate-auto-enrollment
- [S2] *Certificate template concepts*, Microsoft, version page, 2024-02-18 — https://learn.microsoft.com/en-us/windows-server/identity/ad-cs/certificate-template-concepts
- [S3] *Remote Desktop Services enrolling for TLS certificate from an Enterprise CA*, Microsoft (Ask the Directory Services Team), version article, 2024-08-19 — https://techcommunity.microsoft.com/blog/askds/remote-desktop-services-enrolling-for-tls-certificate-from-an-enterprise-ca/4137437
- [S4] *Configure certificate templates for PEAP and EAP requirements (NPS)*, Microsoft, version page, 2025-01-16 — https://learn.microsoft.com/en-us/windows-server/networking/technologies/nps/nps-manage-cert-requirements
