---
id: SAV-09-034
titre: Renouveler une autorité de certification
domaine: 09_Cryptographie_PKI
sous_domaine: PKI
niveau: Élevé
public: expert
statut: À vérifier
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "Prepare the CAPolicy.inf file"
    organisme: Microsoft
    version: "page"
    date: 2023-01-11
    url: https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/prepare-the-capolicy-inf-file
  - titre: "RFC 5280 - Internet X.509 PKI Certificate and CRL Profile"
    organisme: IETF
    version: "Standards Track"
    date: 2008-05
    url: https://www.rfc-editor.org/rfc/rfc5280.txt
  - titre: "certutil"
    organisme: Microsoft
    version: "page consultée"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Renouveler une autorité de certification

## L'essentiel en 3 lignes
- Une autorité ne peut pas émettre au-delà de **sa propre date de fin** : on la renouvelle bien avant.
- Préférez une **nouvelle clé** ; l'ancienne continue de signer sa liste de révocation.
- Une nouvelle racine se **distribue avant** de servir.

## Fonctionnement
Prérequis : [[Monter_une_PKI_avec_OpenSSL]] et [[Architecture_et_installation_AD_CS]].

### Renouveler une autorité de certification

#### La règle de durée

> Une AC **ne peut pas émettre de certificat valable au-delà de sa propre date d'expiration** (AD CS tronque automatiquement la validité).
> ➡️ Renouveler une AC **au plus tard** lorsque sa durée de vie restante devient **inférieure à la durée maximale des certificats qu'elle émet**. Exemple : CA d'émission de 10 ans émettant des certificats de 2 ans → renouveler au plus tard à **8 ans**, idéalement à la moitié de sa vie (5 ans).

| AC | Validité | Renouvellement conseillé (avis) |
|---|---|---|
| Racine | 20 ans | À 10 ans (mi-vie), avec nouvelle clé |
| Intermédiaire / émission | 10 ans (émet des certificats ≤ 2 ans) | À 5 ans, nouvelle clé |

#### Même clé ou nouvelle clé ?

| | Même clé (*ReuseKeys*) | Nouvelle clé (recommandé) |
|---|---|---|
| Chaînes existantes | Restent valides sans rien faire | Restent valides (l'ancien certificat d'AC est conservé) |
| CRL | Un seul fichier CRL | **Un fichier CRL par clé** : `%8` ajoute `(1)`, `(2)`… |
| Sécurité | Prolonge l'exposition de la clé | Limite l'exposition, permet de changer d'algorithme (ex. RSA → ECDSA) |
| Cas d'usage | Clé en HSM récente, contrainte de compatibilité | Cas général |

#### Renouveler une CA d'émission AD CS
Syntaxe de `-renewCert`, `-installCert`, `-resubmit` et `-dsPublish` : [S4].

```powershell
# Sur la CA d'émission
certutil -renewCert                # nouvelle clé  → génère une requête .req (CA arrêtée)
# certutil -renewCert ReuseKeys    # même clé
```
Ou `certsrv.msc` → clic droit sur la CA → *Toutes les tâches* → *Renouveler le certificat d'AC*.

```powershell
# Sur la racine (démarrée pour l'occasion)
certreq -submit -config "ROOTSRV\Exemple Root CA G1" C:\Transfert\issuing-renew.req
certutil -resubmit <RequestId>
certreq -retrieve -config "ROOTSRV\Exemple Root CA G1" <RequestId> C:\Transfert\issuing-2031.crt

# Retour sur la CA d'émission
certutil -installcert C:\Transfert\issuing-2031.crt
Start-Service certsvc
certutil -crl
certutil -ca.cert issuing-current.crt     # exporter le nouveau certificat d'AC
```
**Après** : copier le nouveau `.crt` et les CRL (anciennes **et** nouvelles clés) vers le serveur HTTP ; vérifier avec `pkiview.msc`. L'**ancienne clé continue de signer sa propre CRL** jusqu'à l'expiration du dernier certificat qu'elle a émis : ne rien supprimer.

#### Renouveler la racine

1. Préparer un **CAPolicy.inf** ([[Exploitation_et_sauvegarde_AD_CS]]) avec la nouvelle taille ou le nouvel algorithme de clé.
2. Sur la racine : `certutil -renewCert` (nouvelle clé) → la racine s'auto-signe un nouveau certificat.
3. **Distribuer la nouvelle racine bien avant de s'en servir** :

```powershell
certutil -dspublish -f NewRoot.crt RootCA         # tous les membres du domaine (magasin Root)
certutil -dspublish -f NewRoot.crt NTAuthCA       # si utilisée pour l'authentification (cartes à puce, Kerberos PKINIT)
```

   + GPO / MDM pour les machines hors domaine, magasins Java, Linux (`update-ca-certificates`), Firefox, équipements réseau et **OT**.
4. Renouveler ensuite la ou les CA d'émission sous la nouvelle racine.
5. Conserver l'ancienne racine jusqu'à l'expiration du dernier certificat qui en dépend ; continuer à publier sa CRL.

> **Certificats croisés** : lors d'un changement de clé racine, AD CS émet des certificats « *Root CA cross* » (ancienne clé ↔ nouvelle clé) pour que les clients connaissant une seule des deux racines puissent construire la chaîne.

#### Renouveler une AC OpenSSL

```bash
# Racine : même clé, même sujet → les chaînes existantes restent valides
openssl req -config root/root.cnf -key root/private/root.key -new -x509 -days 7300 -sha384 \
  -extensions v3_root_ca -out root/certs/root-renewed.crt
openssl x509 -in root/certs/root-renewed.crt -noout -subject -dates -ext subjectKeyIdentifier

# Essayé le 2026-12-26 : la chaîne existante reste valide avec root-renewed.crt

# Nouvelle génération (G2) avec nouvelle clé : nouvelle hiérarchie + période de double confiance (G1 et G2 dans les trust stores)
```

*Tailles : les exemples suivent le seuil de l'ANSSI (courbes de 384 bits, RSA 3072) ; les tableaux gardent P-256, X25519 et RSA 2048 pour comprendre l'existant. Voir [[Tailles_de_cles_et_algorithmes]].*

**À VÉRIFIER** : les commandes propres à AD CS de cette fiche n'ont pas été exécutées (aucun Windows Server de test disponible). Leur syntaxe a été comparée à la documentation citée quand elle existe ; essayez-les d'abord en laboratoire.

## Risques et attaques
- **Renouvellement tardif** : les certificats émis deviennent de plus en plus courts, puis tout s'arrête.
- **Racine non distribuée partout** : équipements, Java ou machines hors domaine rejettent les nouveaux certificats.
- **Ancienne CRL abandonnée** : les certificats encore valides de l'ancienne clé ne sont plus vérifiables.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Planifier la transition des autorités vers RSA 3072 ou des courbes de 384 bits au moins | Essentiel | Recommandation | [S1] |
| Fixer longueur et durée de renouvellement dans `CAPolicy.inf` | Renforcé | Recommandation | [S2] |
| Publier la nouvelle racine avant de signer avec elle | Essentiel | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : conteneur `debian:stable-slim` jetable ou machine de test, sans clé ni donnée réelle. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"; X="-addext basicConstraints=critical,CA:TRUE -addext keyUsage=critical,keyCertSign,cRLSign"
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout ac.key -out ac1.crt -days 30 -subj "/CN=AC labo" 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout s.key -out s.csr -subj "/CN=srv.test" 2>/dev/null
openssl x509 -req -in s.csr -CA ac1.crt -CAkey ac.key -CAcreateserial -days 20 -out s.crt 2>/dev/null
openssl req -x509 -key ac.key -out ac2.crt -days 3650 -subj "/CN=AC labo"                    # même clé, même nom
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout g2.key -out g2.crt -days 3650 -subj "/CN=AC labo G2" 2>/dev/null
for a in ac1 ac2 g2; do echo "- racine $a"; openssl verify -CAfile $a.crt s.crt 2>&1 | tail -1; done
```

1. Pourquoi le certificat du serveur est-il accepté avec `ac2` mais pas avec `g2` ?
2. Quelle période de double confiance faut-il prévoir pour passer à G2 ?

Exercice exécuté dans un conteneur Debian le 2026-12-26.

## Fiches liées
- [[PKI_infrastructure_de_gestion_de_cles]]
- [[Cycle_de_vie_des_certificats]]
- [[Revocation_CRL_et_OCSP]]
- [[Exploitation_et_sauvegarde_AD_CS]]
- [[Protection_et_rotation_des_cles]]

## Sources
- [S1] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S2] *Prepare the CAPolicy.inf file*, Microsoft, version page, 2023-01-11 — https://learn.microsoft.com/en-us/windows-server/networking/core-network-guide/cncg/server-certs/prepare-the-capolicy-inf-file
- [S3] *RFC 5280 - Internet X.509 PKI Certificate and CRL Profile*, IETF, version Standards Track, 2008-05 — https://www.rfc-editor.org/rfc/rfc5280.txt
- [S4] *certutil*, Microsoft, version page consultée, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/certutil
