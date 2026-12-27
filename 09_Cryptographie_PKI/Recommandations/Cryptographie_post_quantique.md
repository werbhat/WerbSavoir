---
id: SAV-09-005
titre: Cryptographie post-quantique : où en est-on
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.2
date_verification: 2026-12-26
sources:
  - titre: "FIPS 203 - Module-Lattice-Based Key-Encapsulation Mechanism Standard"
    organisme: NIST
    version: "FIPS 203"
    date: 2024-08-13
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf
  - titre: "FIPS 204 - Module-Lattice-Based Digital Signature Standard"
    organisme: NIST
    version: "FIPS 204"
    date: 2024-08-13
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf
  - titre: "FIPS 205 - Stateless Hash-Based Digital Signature Standard"
    organisme: NIST
    version: "FIPS 205"
    date: 2024-08-13
    url: https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf
  - titre: "Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)"
    organisme: ANSSI
    version: "3.00"
    date: 2026-03-20
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "RFC 10024 - Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3"
    organisme: IETF
    version: "Standards Track"
    date: 2026-08
    url: https://www.rfc-editor.org/rfc/rfc10024.txt
  - titre: "RFC 10042 - Post-Quantum/Traditional Hybrid Key Exchange with ML-KEM for Use in SSH"
    organisme: IETF
    version: "Informational"
    date: 2026-08
    url: https://www.rfc-editor.org/rfc/rfc10042.txt
  - titre: "RFC 10073 - Composite ML-DSA for Use in X.509 Public Key Infrastructure"
    organisme: IETF
    version: "Standards Track"
    date: 2026-11
    url: https://www.rfc-editor.org/rfc/rfc10073.txt
  - titre: "Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer"
    organisme: P. W. Shor
    version: "arXiv quant-ph/9508027"
    date: 1995-08
    url: https://arxiv.org/abs/quant-ph/9508027
  - titre: "A fast quantum mechanical algorithm for database search"
    organisme: L. K. Grover
    version: "arXiv quant-ph/9605043"
    date: 1996-05
    url: https://arxiv.org/abs/quant-ph/9605043
  - titre: "Cybersecurity in an era with quantum computers: will we be ready? (ePrint 2015/1075)"
    organisme: M. Mosca
    version: "ePrint"
    date: 2015
    url: https://eprint.iacr.org/2015/1075
  - titre: "Post-Quantum Cryptography (page du projet)"
    organisme: NIST
    version: "page consultée"
    date: 2026-12-26
    url: https://csrc.nist.gov/projects/post-quantum-cryptography
  - titre: "Falcon"
    organisme: Équipe Falcon
    version: "page consultée"
    date: 2026-12-26
    url: https://falcon-sign.info/
  - titre: "NIST Selects HQC as Fifth Algorithm for Post-Quantum Encryption"
    organisme: NIST
    version: "annonce"
    date: 2025-03-11
    url: https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption
  - titre: "Firefox 132.0 Release Notes"
    organisme: Mozilla
    version: "132.0"
    date: 2024-10
    url: https://www.mozilla.org/en-US/firefox/132.0/releasenotes/
  - titre: "A new path for Kyber on the web"
    organisme: Google
    version: "page consultée"
    date: 2024-09
    url: https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html
  - titre: "Post-quantum cryptography"
    organisme: Cloudflare
    version: "page consultée"
    date: 2026-12-26
    url: https://developers.cloudflare.com/ssl/post-quantum-cryptography/
  - titre: "OpenSSH Release Notes"
    organisme: OpenBSD
    version: "page consultée"
    date: 2026-12-26
    url: https://www.openssh.com/releasenotes.html
  - titre: "The PQXDH Key Agreement Protocol"
    organisme: Signal
    version: "page consultée"
    date: 2026-12-26
    url: https://signal.org/docs/specifications/pqxdh/
  - titre: "IR 8547 (projet) - Transition to Post-Quantum Cryptography Standards"
    organisme: NIST
    version: "projet public initial"
    date: 2024-11
    url: https://nvlpubs.nist.gov/nistpubs/ir/2024/NIST.IR.8547.ipd.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Cryptographie post-quantique : où en est-on

## L'essentiel en 3 lignes
- Un ordinateur quantique suffisant casserait RSA et les courbes elliptiques ; trois normes NIST prennent le relais : **ML-KEM**, **ML-DSA**, **SLH-DSA** [S1] [S2] [S3].
- L'ANSSI demande d'**accélérer** la transition et maintient l'**hybridation** [S5].
- L'échange de clés hybride est normalisé et à adopter dès que possible ; les **certificats** post-quantiques ne sont pas encore jugés mûrs [S5].

## Fonctionnement
| Norme | Rôle |
|---|---|
| FIPS 203 (ML-KEM) | Établissement de clé, fondé sur les réseaux euclidiens [S1] |
| FIPS 204 (ML-DSA) | Signature, fondée sur les réseaux euclidiens [S2] |
| FIPS 205 (SLH-DSA) | Signature fondée sur le hachage [S3] |

L'**hybridation** combine un mécanisme classique et un mécanisme post-quantique : la protection doit tenir tant que l'un des deux résiste. Le guide de l'ANSSI en décrit des modes conformes et demande d'examiner la résistance post-quantique au-delà du 1er janvier 2030 [S4].

**Où en sont les protocoles ?**

| Protocole | Texte | Mécanismes |
|---|---|---|
| TLS 1.3 | RFC 10024, août 2026 [S6] | X25519MLKEM768, SecP256r1MLKEM768, SecP384r1MLKEM1024 |
| SSH | RFC 10042, août 2026 (informatif) [S7] | mlkem768x25519-sha256, mlkem768nistp256-sha256, mlkem1024nistp384-sha384 |
| Certificats X.509 | RFC 10073, novembre 2026 [S8] | ML-DSA composé avec RSA, ECDSA, Ed25519 ou Ed448 |

**Ordre de marche.** D'abord l'échange de clés, car il protège contre l'interception d'aujourd'hui. Pour les signatures et certificats, l'ANSSI conseille en attendant RSA 3072 ou des courbes de 384 bits au moins [S5] (voir [[Tailles_de_cles_et_algorithmes]]).

**Crypto-agilité** : pouvoir changer vite, et de façon sûre, une taille de clé ou un algorithme entier, y compris un algorithme inconnu au moment du déploiement [S5].

### La cryptographie post-quantique

#### La menace

Un ordinateur quantique **suffisamment grand** (CRQC, *Cryptographically Relevant Quantum Computer*) exécuterait :

| Algorithme quantique | Effet | Conséquence |
|---|---|---|
| **Shor** [S9] | Factorise et résout le logarithme discret en temps polynomial | **RSA, DH, ECDH, ECDSA, EdDSA : cassés** |
| **Grover** [S10] | Accélère la recherche exhaustive (racine carrée) | AES-128 → ≈ 64 bits *théoriques* ; **AES-256 reste sûr**. Hachage : préférer SHA-384/512 pour les marges longues. |

**Pourquoi agir maintenant ?**
- **Harvest now, decrypt later** : du trafic chiffré enregistré aujourd'hui pourra être déchiffré plus tard → urgent pour les données à **longue durée de confidentialité** (santé, défense, secrets industriels, données OT de conception).
- **Inégalité de Mosca** [S11] : si `durée de confidentialité + durée de migration > délai avant un CRQC`, vous êtes déjà en retard.
- Signatures : les équipements à **longue durée de vie** (automates, véhicules, satellites, cartes) doivent embarquer **dès maintenant** des mécanismes de mise à jour de firmware vérifiés par des signatures post-quantiques.

#### Les standards NIST (publiés en août 2024)

| Standard | Nom d'origine | Type | Base mathématique | Tailles indicatives |
|---|---|---|---|---|
| **FIPS 203 — ML-KEM** | CRYSTALS-Kyber | Encapsulation de clé (KEM) | Réseaux euclidiens (Module-LWE) | ML-KEM-768 : clé publique 1 184 o, chiffré 1 088 o |
| **FIPS 204 — ML-DSA** | CRYSTALS-Dilithium | Signature | Réseaux (Module-LWE/SIS) | ML-DSA-65 : clé publique 1 952 o, signature 3 309 o |
| **FIPS 205 — SLH-DSA** | SPHINCS+ | Signature | **Fonctions de hachage uniquement** (très conservateur) | Signatures de 7 856 à 49 856 o |
| FN-DSA (normalisation en cours [S12]) | Falcon | Signature | Réseaux NTRU | Falcon-512 : signature de 666 o [S13] |
| HQC (retenu le 11/03/2025 [S14]) | — | KEM de secours | Codes correcteurs | Diversité mathématique |
| SP 800-208 | LMS / XMSS | Signature à état | Hachage | Firmware |

> Comparaison : une clé publique X25519 fait **32 octets**, une clé ML-KEM-768 **1 184 octets** → impact sur les protocoles contraints (radio, bus de terrain, cartes).

#### La stratégie hybride

L'ANSSI recommande de **combiner** [S5] un algorithme classique **et** un algorithme post-quantique : la session reste sûre si **l'un des deux** tient.
- TLS : **X25519MLKEM768**, présent dans Firefox depuis la version 132 [S15], dans Chrome [S16] et chez Cloudflare [S17].
- SSH : **mlkem768x25519-sha256**, choisi par défaut par les versions récentes d'OpenSSH [S18].
- Signal : **PQXDH** [S19].

#### Calendrier indicatif

- **NIST (IR 8547, projet de 2024)** [S20] : algorithmes à 112 bits de sécurité (RSA 2048…) dépréciés **après 2030** ; RSA, DH et courbes elliptiques interdits **après 2035**, quelle que soit la taille. C'est un projet, pas une norme.
- **ANSSI** : viser une sécurité post-quantique pour tout usage au-delà du 1er janvier 2030 [S4] et accélérer la transition [S5].

#### Plan d'action « PQ-ready »
1. **Inventorier** (CBOM) : où sont RSA / ECC ? Quelle durée de confidentialité ?
2. **Prioriser** : données à long terme, VPN inter-sites, PKI, firmware d'équipements à longue durée de vie.
3. **Crypto-agilité** : bibliothèques à jour (OpenSSL 3.5+, BoringSSL, liboqs), configurations paramétrables.
4. **Hybrider** les échanges de clés dès maintenant (faible coût).
5. **Préparer la PKI** (tailles de certificats, chaînes hybrides ou doubles).
6. **Exiger** une feuille de route post-quantique de la part des fournisseurs (clause contractuelle).

## Risques et attaques
- **Collecter maintenant, déchiffrer plus tard** : des données interceptées aujourd'hui seraient lues plus tard [S4].
- Migration tardive : protocoles, matériels et autorités de certification longs à remplacer.
- Implémentations jeunes : c'est une raison de garder l'hybridation (avis).
- Négociation qui retombe en silence sur un échange classique (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Inventorier les usages de la cryptographie, le plus complètement possible | Renforcé | Recommandation | [S5] |
| Activer l'échange de clés post-quantique hybride là où les protocoles le permettent | Renforcé | Recommandation | [S5] |
| Toujours combiner post-quantique et mécanisme traditionnel | Renforcé | Recommandation | [S5] |
| Prioriser données sensibles, données à longue durée de vie et services exposés | Renforcé | Recommandation | [S5] |
| Exiger la crypto-agilité dans les produits et les contrats | Élevé | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl` 3.5 ou plus récent.

```bash
cd "$(mktemp -d)"
openssl version
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout k.pem -out c.pem -days 1 -subj "/CN=labo" 2>/dev/null
openssl s_server -accept 4433 -key k.pem -cert c.pem -tls1_3 -groups SecP384r1MLKEM1024:X25519MLKEM768 -quiet & S=$!
sleep 1
# Client hybride : la négociation doit aboutir
for g in SecP384r1MLKEM1024 X25519MLKEM768; do
  echo "$g -> $(openssl s_client -connect localhost:4433 -groups $g </dev/null 2>/dev/null | grep -i 'group')"
done
# Client classique seul : le serveur doit refuser
openssl s_client -connect localhost:4433 -groups X25519 </dev/null 2>&1 | grep -i 'alert' | head -1
kill $S
```

Vérifié en conteneur : les deux groupes hybrides sont négociés, et le client purement classique est refusé.

1. Pourquoi un serveur public ne peut-il pas encore refuser tous les clients classiques ?
2. Listez trois systèmes dont les données doivent rester secrètes plus de dix ans.

## Fiches liées
- [[Tailles_de_cles_et_algorithmes]]
- [[VPN_IPsec]]
- [[TLS_configuration_et_versions]]
- [[SSH_securise]]

## Sources
- [S1] *FIPS 203 - Module-Lattice-Based Key-Encapsulation Mechanism Standard*, NIST, version FIPS 203, 2024-08-13 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf
- [S2] *FIPS 204 - Module-Lattice-Based Digital Signature Standard*, NIST, version FIPS 204, 2024-08-13 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf
- [S3] *FIPS 205 - Stateless Hash-Based Digital Signature Standard*, NIST, version FIPS 205, 2024-08-13 — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf
- [S4] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S5] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S6] *RFC 10024 - Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3*, IETF, version Standards Track, 2026-08 — https://www.rfc-editor.org/rfc/rfc10024.txt
- [S7] *RFC 10042 - Post-Quantum/Traditional Hybrid Key Exchange with ML-KEM for Use in SSH*, IETF, version Informational, 2026-08 — https://www.rfc-editor.org/rfc/rfc10042.txt
- [S8] *RFC 10073 - Composite ML-DSA for Use in X.509 Public Key Infrastructure*, IETF, version Standards Track, 2026-11 — https://www.rfc-editor.org/rfc/rfc10073.txt
- [S9] *Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer*, P. W. Shor, version arXiv quant-ph/9508027, 1995-08 — https://arxiv.org/abs/quant-ph/9508027
- [S10] *A fast quantum mechanical algorithm for database search*, L. K. Grover, version arXiv quant-ph/9605043, 1996-05 — https://arxiv.org/abs/quant-ph/9605043
- [S11] *Cybersecurity in an era with quantum computers: will we be ready? (ePrint 2015/1075)*, M. Mosca, version ePrint, 2015 — https://eprint.iacr.org/2015/1075
- [S12] *Post-Quantum Cryptography (page du projet)*, NIST, version page consultée, 2026-12-26 — https://csrc.nist.gov/projects/post-quantum-cryptography
- [S13] *Falcon*, Équipe Falcon, version page consultée, 2026-12-26 — https://falcon-sign.info/
- [S14] *NIST Selects HQC as Fifth Algorithm for Post-Quantum Encryption*, NIST, version annonce, 2025-03-11 — https://www.nist.gov/news-events/news/2025/03/nist-selects-hqc-fifth-algorithm-post-quantum-encryption
- [S15] *Firefox 132.0 Release Notes*, Mozilla, version 132.0, 2024-10 — https://www.mozilla.org/en-US/firefox/132.0/releasenotes/
- [S16] *A new path for Kyber on the web*, Google, version page consultée, 2024-09 — https://security.googleblog.com/2024/09/a-new-path-for-kyber-on-web.html
- [S17] *Post-quantum cryptography*, Cloudflare, version page consultée, 2026-12-26 — https://developers.cloudflare.com/ssl/post-quantum-cryptography/
- [S18] *OpenSSH Release Notes*, OpenBSD, version page consultée, 2026-12-26 — https://www.openssh.com/releasenotes.html
- [S19] *The PQXDH Key Agreement Protocol*, Signal, version page consultée, 2026-12-26 — https://signal.org/docs/specifications/pqxdh/
- [S20] *IR 8547 (projet) - Transition to Post-Quantum Cryptography Standards*, NIST, version projet public initial, 2024-11 — https://nvlpubs.nist.gov/nistpubs/ir/2024/NIST.IR.8547.ipd.pdf
