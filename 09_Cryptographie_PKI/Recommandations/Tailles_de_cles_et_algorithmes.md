---
id: SAV-09-004
titre: Tailles de clés et algorithmes recommandés
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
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
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
  - titre: "SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management"
    organisme: NIST
    version: "Rev. 5"
    date: 2020-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Tailles de clés et algorithmes recommandés

## L'essentiel en 3 lignes
- Depuis l'avis de l'ANSSI du 18/12/2026 : **RSA 3072 bits au moins, courbes elliptiques 384 bits au moins** [S2].
- C'est une mesure **transitoire** : la priorité reste la migration post-quantique [S2].
- Le guide de référence PG-083 v3.00 (mars 2026) est antérieur à cet avis ; l'ANSSI annonce sa mise à jour [S1] [S2].

## Fonctionnement
| Usage | Guide PG-083 v3.00, mars 2026 [S1] | Avis du 18/12/2026 [S2] |
|---|---|---|
| Clé symétrique | 128 bits minimum ; 192 ou plus conseillés en post-quantique | non traité |
| Empreinte de hachage | 256 bits minimum ; 384 ou plus conseillés en post-quantique | non traité |
| Module RSA | 2048 bits minimum jusqu'à fin 2030, 3072 ensuite ; 3072 conseillés dès maintenant | 3072 bits au moins, le plus grand possible |
| Courbes elliptiques | voir le guide | 384 bits au moins, la plus grande taille possible |

**Pourquoi ce relèvement ?** L'avis invoque les progrès rapides de la cryptanalyse assistée par intelligence artificielle et une confiance réinterrogée dans le logarithme discret sur courbes elliptiques. Il parle d'une précaution [S2].

**Comment lire les deux textes ensemble ?** Le guide fixe des règles, l'avis recommande d'aller plus loin sans attendre. Un RSA 2048 reste donc admis par le guide jusqu'à fin 2030, mais il est sous la recommandation la plus récente.

**Conséquence pratique** : les courbes de 256 bits très répandues (P-256, X25519, Ed25519) sont sous le seuil de 384 bits (déduction de l'auteur). Les certificats sont à migrer dès maintenant, et la transition des autorités de certification est à planifier sans attendre, car elle est longue [S2].

### Que veut dire « n bits de sécurité » ?

**Définition** : un mécanisme offre *n* bits de sécurité si la **meilleure attaque connue** demande environ 2ⁿ opérations [S3]. Ce n'est donc pas la longueur de la clé, mais le travail de l'attaquant.

- Chaque bit ajouté **double** le travail.
- 2¹²⁸ ≈ 3,4 × 10³⁸. À un milliard de milliards d'essais par seconde, il faudrait environ 10 000 milliards d'années.
- Le nombre peut **baisser** du jour au lendemain, si une meilleure attaque est publiée. La longueur, elle, ne change pas.

**Pourquoi 3 072 bits en RSA et 256 en courbe elliptique ?** Parce que les attaques diffèrent :

| Famille | Meilleure attaque connue | Conséquence |
|---|---|---|
| Symétrique (AES) | Essayer toutes les clés | Sécurité = longueur |
| Hachage, face aux collisions | Paradoxe des anniversaires | Sécurité = longueur ÷ 2 |
| Courbe elliptique | Attaque générique, en racine carrée | Sécurité = longueur ÷ 2 |
| RSA, Diffie-Hellman classique | Crible, bien plus rapide que l'essai de tous les facteurs | Il faut des nombres **énormes** |

**Les équivalences du NIST** [S3] :

| Sécurité | Symétrique | RSA, DH | Courbe elliptique | Hachage (collisions) |
|---|---|---|---|---|
| 112 bits | — | 2 048 | 224 à 255 | SHA-224 |
| **128 bits** | AES-128 | **3 072** | 256 à 383 | SHA-256 |
| **192 bits** | AES-192 | 7 680 | **384** à 511 | SHA-384 |
| 256 bits | AES-256 | 15 360 | 512 et plus | SHA-512 |

**Lecture** : passer de RSA 2 048 à 3 072 gagne 16 bits, soit 65 000 fois plus de travail. Passer à RSA 15 360 pour atteindre 256 bits serait impraticable : c'est la raison du succès des courbes.

**La règle du maillon** : une connexion vaut son élément le plus faible. AES-256 avec un échange RSA 2 048 offre 112 bits, pas 256.

### Et face à un ordinateur quantique ?

| Famille | Effet attendu | Agrandir suffit-il ? |
|---|---|---|
| Symétrique, hachage | Marge réduite | **Oui** : AES-256, SHA-384 |
| RSA, DH, courbes | Cassés, quelle que soit la taille raisonnable | **Non** : il faut changer de famille |

RSA 3 072 et P-384 sont donc une mesure pour **maintenant**, et non une préparation au quantique ([[Cryptographie_post_quantique]]).

### Choisir en trois questions

1. **Combien de temps le secret doit-il tenir ?** Une session authentifiée une minute et un dossier médical n'ont pas le même besoin.
2. **Peut-on changer facilement ?** Un certificat web se remplace en un jour ; une clé gravée dans un équipement restera quinze ans. Moins c'est remplaçable, plus on prend de marge.
3. **Que supporte le plus ancien des clients ?** S'il impose une taille faible, on l'**isole**, plutôt que d'affaiblir tout le monde.

## Risques et attaques
- Clés trop courtes pour la **durée** de protection nécessaire.
- « Collecter maintenant, déchiffrer plus tard » : voir [[Cryptographie_post_quantique]].
- Agrandir les clés et s'arrêter là : ces tailles ne protègent pas d'un futur ordinateur quantique.
- Oublier les usages cachés : VPN, SSH, signatures de code, équipements, prestataires (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| RSA 3072 bits au moins, pour les clés et les certificats | Renforcé | Recommandation | [S2] |
| Courbes elliptiques de 384 bits au moins | Renforcé | Recommandation | [S2] |
| Clés symétriques de 128 bits et empreintes de 256 bits au minimum | Essentiel | Recommandation | [S1] |
| Inventorier tous les usages cryptographiques du système d'information | Essentiel | Recommandation | [S2] |
| Traiter d'abord les données sensibles ou à longue durée de vie et les services exposés sur Internet | Renforcé | Recommandation | [S2] |
| Demander aux prestataires et fournisseurs d'intégrer ces seuils à leur feuille de route | Renforcé | Recommandation | [S2] |
| Planifier dès maintenant la transition des autorités de certification | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssl`.

```bash
cd "$(mktemp -d)"
# Trois certificats de test : deux conformes à l'avis, un sous le seuil
openssl req -x509 -newkey rsa:3072 -nodes -keyout a.key -out rsa3072.pem -days 30 -subj "/CN=rsa3072" 2>/dev/null
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-384 -nodes -keyout b.key -out ec384.pem -days 30 -subj "/CN=ec384" 2>/dev/null
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout c.key -out ec256.pem -days 30 -subj "/CN=ec256" 2>/dev/null
# Mini-inventaire : type et taille de chaque clé
for c in *.pem; do echo "$c : $(openssl x509 -in $c -noout -text | grep 'Public-Key')"; done
```

Vérifié en conteneur : l'inventaire affiche 3072, 384 et 256 bits.

1. Quel certificat faut-il remplacer selon l'avis du 18/12/2026 ?
2. Un certificat RSA 2048 expire en 2028. Que disent respectivement le guide et l'avis ?

### Exercice 2 : voir le travail grandir

```bash
python3 - <<'P'
import secrets, math, time
def premier(n):                                                  # test de Miller-Rabin
    d, r = n - 1, 0
    while d % 2 == 0: d //= 2; r += 1
    for _ in range(20):
        x = pow(secrets.randbelow(n - 3) + 2, d, n)
        if x in (1, n - 1): continue
        for _ in range(r - 1):
            x = x * x % n
            if x == n - 1: break
        else: return False
    return True
def tirer(b):
    while True:
        p = secrets.randbits(b) | 1 << (b - 1) | 1
        if premier(p): return p
def factoriser(n):                                               # méthode « rho » de Pollard
    while True:
        x = y = secrets.randbelow(n); c = secrets.randbelow(n - 1) + 1; pas = 0
        while True:
            x = (x * x + c) % n; y = (y * y + c) % n; y = (y * y + c) % n; pas += 1
            g = math.gcd(x - y, n)
            if g == n: break
            if g > 1: return pas
for bits in (32, 40, 48, 56, 64):
    t = time.time(); m = sum(factoriser(tirer(bits // 2) * tirer(bits // 2)) for _ in range(12)) // 12
    print(f"module de {bits} bits : {m:>7} étapes en moyenne, {time.time() - t:5.2f} s pour 12 clés")
P
cd "$(mktemp -d)"
for t in 2048 3072 7680; do s=$(date +%s%N); openssl genpkey -quiet -algorithm RSA -pkeyopt rsa_keygen_bits:$t -out k 2>/dev/null; echo "RSA $t : clé créée en $(( ($(date +%s%N) - s) / 1000000 )) ms, signature de $((t / 8)) octets"; done
```

3. De combien le travail est-il multiplié, en moyenne, quand le module gagne 8 bits ?
4. Pourquoi ne peut-on pas prolonger cette courbe jusqu'à 2 048 bits ? (indice : il existe une meilleure méthode pour les grands nombres)
5. Votre plus ancien client impose RSA 2 048 : l'isolez-vous, ou attendez-vous fin 2030 ?

Exercice exécuté le 2026-12-30 avec OpenSSL 3.5.5 et Python 3. Les temps varient d'une machine et d'un essai à l'autre.

## Fiches liées
- [[Cryptographie_post_quantique]]
- [[Cycle_de_vie_des_certificats]]
- [[TLS_configuration_et_versions]]
- [[SSH_securise]]
- [[Algorithmes_obsoletes_et_audit_cryptographique]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
- [S3] *SP 800-57 Part 1 Rev. 5 - Recommendation for Key Management*, NIST, version Rev. 5, 2020-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf
