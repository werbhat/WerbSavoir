---
id: SAV-04-002
titre: Authentification multifacteur
domaine: 04_Identites_et_acces
sous_domaine: Authentification
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)"
    organisme: ANSSI
    version: "2.0"
    date: 2021-10-08
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
  - titre: "SP 800-63B-4 - Authentication and Authenticator Management"
    organisme: NIST
    version: "Rev. 4"
    date: 2025-07
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
  - titre: "RFC 6238 - TOTP - Time-Based One-Time Password Algorithm"
    organisme: IETF
    version: "Informational"
    date: 2011-05
    url: https://www.rfc-editor.org/rfc/rfc6238.txt
  - titre: "Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)"
    organisme: ANSSI
    version: "3.0"
    date: 2021-05-11
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Authentification multifacteur

## L'essentiel en 3 lignes
- Elle combine **au moins deux catégories** : ce que je sais, ce que je possède, ce que je suis [S1].
- Elle est recommandée de préférence à un facteur seul [S1].
- Tous les seconds facteurs ne se valent pas : les codes recopiés **ne résistent pas au hameçonnage** [S2].

## Fonctionnement
- **Code à usage unique (TOTP)** : calculé à partir d'un secret partagé et de l'heure [S3].
- **Clé de sécurité ou clé d'accès** : preuve cryptographique liée au site ; c'est la famille qui peut résister au hameçonnage [S2].
- **Biométrie** : à n'utiliser qu'associée à un facteur fort [S1].

## Risques et attaques
- **Hameçonnage en temps réel** des codes OTP et des validations hors bande [S2].
- **SMS** : canal déconseillé [S1].
- **Perte du second facteur** sans procédure de recouvrement [S1].
- **Sollicitations répétées** de validation jusqu'à l'accord de l'utilisateur (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Privilégier l'authentification multifacteur (R1) | Essentiel | Recommandation | [S1] |
| Privilégier des moyens forts reposant sur la cryptographie (R2) | Renforcé | Recommandation | [S1] |
| Ne pas recevoir un facteur par SMS (R8) | Renforcé | Recommandation | [S1] |
| Proposer une option résistante au hameçonnage | Renforcé | Recommandation | [S2] |
| Utiliser deux facteurs pour les actions d'administration (R36) | Essentiel | Recommandation | [S4] |
| Prévoir révocation et recouvrement (R18, R30) | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `python3`. Calcul d'un code TOTP avec le secret **de test** de la RFC 6238.

```bash
python3 - <<'P'
import hmac, hashlib, struct, time
def totp(secret, t, chiffres, pas=30):
    h = hmac.new(secret, struct.pack(">Q", t // pas), hashlib.sha1).digest()
    o = h[-1] & 0x0F
    n = struct.unpack(">I", h[o:o+4])[0] & 0x7FFFFFFF
    return str(n % 10**chiffres).zfill(chiffres)
print(totp(b"12345678901234567890", 59, 8))            # vecteur de test : 94287082
print(totp(b"12345678901234567890", int(time.time()), 6))
P
```

1. Relancez après 30 secondes : qu'est-ce qui change ?
2. Pourquoi un faux site peut-il réutiliser ce code s'il agit assez vite ?

## Fiches liées
- [[Compte_compromis]]
- [[Mots_de_passe_et_phrases_de_passe]]
- [[Gestionnaire_de_mots_de_passe]]
- [[Comptes_a_privileges]]
- [[Telephone_perdu_vole_ou_espionne]]
- [[Badges_et_lecteurs]]

## Sources
- [S1] *Recommandations relatives à l'authentification multifacteur et aux mots de passe (ANSSI-PG-078)*, ANSSI, version 2.0, 2021-10-08 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-authentification_multifacteur_et_mots_de_passe.pdf
- [S2] *SP 800-63B-4 - Authentication and Authenticator Management*, NIST, version Rev. 4, 2025-07 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-63B-4.pdf
- [S3] *RFC 6238 - TOTP: Time-Based One-Time Password Algorithm*, IETF, version Informational, 2011-05 — https://www.rfc-editor.org/rfc/rfc6238.txt
- [S4] *Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)*, ANSSI, version 3.0, 2021-05-11 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
