---
id: SAV-09-004
titre: Tailles de clés et algorithmes recommandés
domaine: 09_Cryptographie_PKI
sous_domaine: Recommandations
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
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

## Fiches liées
- [[Cryptographie_post_quantique]]
- [[Cycle_de_vie_des_certificats]]
- [[TLS_configuration_et_versions]]
- [[SSH_securise]]
- [[Algorithmes_obsoletes_et_audit_cryptographique]]

## Sources
- [S1] *Règles et recommandations concernant le choix et le dimensionnement des mécanismes cryptographiques (ANSSI-PG-083)*, ANSSI, version 3.00, 2026-03-20 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-mecanismes-crypto-3.00.pdf
- [S2] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
