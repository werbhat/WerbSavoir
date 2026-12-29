---
id: SAV-01-016
titre: Bastion d'administration
domaine: 01_Reseaux
sous_domaine: Acces_distant
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)"
    organisme: ANSSI
    version: "3.0"
    date: 2021-05-11
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Bastion d'administration

## L'essentiel en 3 lignes
- Un **bastion** est un équipement de rebond qui concentre les accès d'administration : authentification, traçabilité, renouvellement des secrets [S1].
- Il est **critique** : il concentre des secrets et des journaux [S1].
- Il se place **dans** le SI d'administration, jamais comme pont depuis la bureautique [S1].

## Fonctionnement
L'administrateur se connecte depuis un poste d'administration au bastion, qui ouvre la connexion vers la ressource et garde la trace des actions. Le bastion ne remplace ni le cloisonnement du SI d'administration ni la sécurisation du poste d'administration [S1].

## Risques et attaques
- **Bastion comme porte d'entrée depuis la bureautique** : un poste exposé à Internet peut l'attaquer [S1].
- **Compromission du bastion** : accès à de nombreuses ressources [S1].
- **Faux sentiment de sécurité** lié au nom du produit [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Déployer le bastion dans le SI d'administration, en zone d'infrastructures d'administration | Renforcé | Recommandation | [S1] |
| Ne pas utiliser le bastion pour relier la bureautique au SI d'administration | Essentiel | Recommandation | [S1] |
| Interdire tout accès à Internet depuis le poste d'administration (R10, mesure 27) | Essentiel | Recommandation | [S1] [S2] |
| Cloisonner le réseau d'administration (mesure 28) | Essentiel | Recommandation | [S2] |
| Centraliser les journaux d'administration (R47) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `openssh-server`, `openssh-client`. Deux serveurs SSH locaux simulent le bastion et la cible.

```bash
ssh-keygen -q -t ed25519 -N '' -f /tmp/id
mkdir -p /run/sshd /root/.ssh; cp /tmp/id.pub /root/.ssh/authorized_keys; chmod 700 /root/.ssh
ssh-keygen -A
/usr/sbin/sshd -o ListenAddress=127.0.0.1 -o Port=2201 -o PidFile=/tmp/b.pid -E /tmp/bastion.log -o LogLevel=VERBOSE
/usr/sbin/sshd -o ListenAddress=127.0.0.2 -o Port=2202 -o PidFile=/tmp/t.pid -E /tmp/cible.log
cat > /tmp/ssh.conf <<'C'
Host bastion
  HostName 127.0.0.1
  Port 2201
Host cible
  HostName 127.0.0.2
  Port 2202
  ProxyJump bastion
Host *
  User root
  IdentityFile /tmp/id
  StrictHostKeyChecking accept-new
  UserKnownHostsFile /tmp/known
C
ssh -F /tmp/ssh.conf cible 'echo depuis la cible'
cat /tmp/bastion.log
```

Ce montage est un simple rebond SSH : il n'apporte pas les fonctions d'un bastion complet (coffre de secrets, enregistrement des sessions).
1. Que sait le bastion de la session ?
2. Nettoyage : `kill $(cat /tmp/b.pid) $(cat /tmp/t.pid)` et supprimez la clé de `authorized_keys`.

## Fiches liées
- [[Segmentation_et_zones]]
- [[Comptes_a_privileges]]
- [[SSH_securise]]
- [[VPN_IPsec]]
- [[Guide_tmux]]

## Sources
- [S1] *Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)*, ANSSI, version 3.0, 2021-05-11 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
