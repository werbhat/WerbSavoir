---
id: SAV-02-005
titre: SSH sécurisé
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.1
date_verification: 2026-12-30
sources:
  - titre: "Recommandations pour un usage sécurisé d'(Open)SSH (DAT-NT-007)"
    organisme: ANSSI
    version: "1.3"
    date: 2015-08-17
    url: https://messervices.cyber.gouv.fr/documents-guides/NT_OpenSSH.pdf
  - titre: "Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)"
    organisme: ANSSI (via Internet Archive)
    version: "avis du 2026-12-18"
    date: 2026-12-18
    url: https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# SSH sécurisé

## L'essentiel en 3 lignes
- SSH version 2 uniquement, avec **authentification par clé** [S1].
- Un **compte par personne**, pas de `root` direct [S1].
- Vérifier l'identité du serveur à la première connexion [S1].

## Fonctionnement
Le client vérifie la clé du serveur, puis l'utilisateur s'authentifie, de préférence avec une paire de clés dont la partie privée est protégée par une phrase de passe [S1].

> 🔒 **On transmet uniquement le fichier `.pub`.** L'administrateur du serveur n'a jamais besoin de la clé privée ; s'il la demande ou la fournit lui-même, la procédure est mauvaise. Voir [[Guide_OpenSSH]], « Que partager, et avec qui ? ».

## Risques et attaques
- Essais de mots de passe sur un serveur exposé (avis).
- Clé privée sans protection ou copiée [S1].
- Redirections de flux utilisées pour contourner le filtrage [S1].
- Acceptation aveugle d'une clé serveur inconnue [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| N'autoriser que SSH version 2 (R1) | Essentiel | Recommandation | [S1] |
| Authentifier le serveur avant de poursuivre (R6) | Essentiel | Recommandation | [S1] |
| Éviter DSA ; RSA 2048 et ECDSA 256 bits au minimum selon la note de 2015 (R7 à R9) | Essentiel | Recommandation | [S1] |
| Nouvelles clés : RSA 3072 bits ou courbe de 384 bits au moins (avis du 18/12/2026) | Renforcé | Recommandation | [S2] |
| Un compte unique par utilisateur (R21) | Essentiel | Recommandation | [S1] |
| Désactiver les redirections de flux et X11 sauf besoin justifié (R27, R28) | Renforcé | Recommandation | [S1] |
| Révoquer rapidement une clé qui n'est plus sûre (R30) | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

La note date de 2015 : ses tailles de clés sont dépassées par l'avis du 18/12/2026 [S2]. Ed25519, très courant, repose sur une courbe de 256 bits : il est sous ce seuil (déduction de l'auteur). Voir [[Tailles_de_cles_et_algorithmes]].

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssh-server`, `openssh-client`.

```bash
ssh-keygen -t ecdsa -b 384 -f /tmp/k            # choisissez une phrase de passe
printf 'PermitRootLogin no\nPasswordAuthentication no\nAllowGroups ssh-users\nX11Forwarding no\nAllowTcpForwarding no\n' \
  > /etc/ssh/sshd_config.d/10-durci.conf
sshd -t && sshd -T | grep -E "^(permitrootlogin|passwordauthentication|x11forwarding|allowtcpforwarding|allowgroups)"
```

1. Avant de redémarrer le service sur un vrai serveur, que faut-il vérifier pour ne pas se bloquer dehors ?
2. Nettoyage : supprimez le fichier `10-durci.conf`.

## Fiches liées
- [[Bastion_d_administration]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Tailles_de_cles_et_algorithmes]]
- [[Guide_PuTTY]]
- [[Bash_sed]]

## Sources
- [S1] *Recommandations pour un usage sécurisé d'(Open)SSH (DAT-NT-007)*, ANSSI, version 1.3, 2015-08-17 — https://messervices.cyber.gouv.fr/documents-guides/NT_OpenSSH.pdf
- [S2] *Courbes elliptiques et transition post-quantique (avis, copie archivée le 2026-12-19)*, ANSSI (via Internet Archive), version avis du 2026-12-18, 2026-12-18 — https://web.archive.org/web/20261219141946/https://cyber.gouv.fr/actualites/courbes-elliptiques-et-transition-post-quantique/
