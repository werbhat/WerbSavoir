---
id: SAV-02-014
titre: AppArmor : lire et écrire un profil
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "AppArmor, documentation du noyau Linux"
    organisme: Projet du noyau Linux
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://docs.kernel.org/admin-guide/LSM/apparmor.html
  - titre: "AppArmor/HowToUse (wiki)"
    organisme: Debian
    version: "page du 2025-02-28"
    date: 2025-02-28
    url: https://wiki.debian.org/AppArmor/HowToUse
  - titre: "apparmor.d(5), Ubuntu 24.04"
    organisme: Canonical (Ubuntu)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://manpages.ubuntu.com/manpages/noble/en/man5/apparmor.d.5.html
  - titre: "apparmor.d(5), Debian 13"
    organisme: Debian (pages de manuel)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/apparmor/apparmor.d.5.en.html
  - titre: "aa-complain(8), Debian 13"
    organisme: Debian (pages de manuel)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/apparmor-utils/aa-complain.8.en.html
  - titre: "systemd.exec(5)"
    organisme: systemd (projet)
    version: "263"
    date: 2026-12-27
    url: https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html
  - titre: "Ubuntu 24.04 LTS release notes"
    organisme: Canonical (Ubuntu)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://documentation.ubuntu.com/release-notes/24.04/
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-10-03
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# AppArmor : lire et écrire un profil

## L'essentiel en 3 lignes
- AppArmor confine un programme avec un **profil** : la liste des fichiers, capacités et accès réseau qui lui sont permis. Un programme sans profil n'est pas confiné [S1].
- Les règles portent sur des **chemins**, pas sur des étiquettes : c'est plus simple à lire que SELinux, mais un programme copié ailleurs échappe à son profil.
- On met au point en mode `complain`, on exploite en mode `enforce`, et on vérifie que les services **exposés au réseau** ont réellement un profil.

## Fonctionnement
### Place dans le système
AppArmor est un module de sécurité du noyau Linux. Il ajoute un contrôle d'accès obligatoire **après** les droits Unix : les deux doivent autoriser l'accès. Même `root` est limité s'il exécute un programme confiné.

| | AppArmor | SELinux |
|---|---|---|
| Critère | Chemin du fichier | Étiquette du fichier |
| Programme sans règle | Non confiné | Dépend de la politique : domaine non confiné ou domaine du parent |
| Mise au point | Outils interactifs, profil lisible | Étiquettes, booléens, modules |
| Fichier déplacé | La règle du nouveau chemin s'applique | L'étiquette suit le fichier |
| Distributions | Debian (par défaut depuis la version 10 [S2]), Ubuntu | Fedora, RHEL et dérivés |

Voir [[SELinux]] pour l'autre approche.

### Anatomie d'un profil
Les profils sont des fichiers texte de `/etc/apparmor.d/`. Par convention, le nom du fichier reprend le chemin du programme, avec des points : `usr.local.bin.rapport`.

```text
abi <abi/4.0>,
include <tunables/global>

profile rapport /usr/local/bin/rapport {
  include <abstractions/base>
  include <abstractions/bash>

  /usr/local/bin/rapport r,
  /usr/bin/bash ix,
  /usr/bin/cat ix,

  /srv/rapport/donnees.txt r,
  /srv/rapport/sortie.txt w,
}
```

| Élément | Sens |
|---|---|
| `abi` | Version des règles pour laquelle le profil a été écrit |
| `tunables/global` | Variables communes, comme `@{HOME}` |
| `profile rapport /usr/…` | Nom du profil, puis programme auquel il s'attache |
| `abstractions/…` | Blocs de règles prêts à l'emploi (bibliothèques, DNS, certificats) |
| `chemin droits,` | Une règle par ligne, terminée par une virgule |

### Droits sur les fichiers
| Lettre | Droit |
|---|---|
| `r` | Lire |
| `w` | Écrire, créer, supprimer |
| `a` | Ajouter à la fin seulement ; incompatible avec `w` |
| `k` | Verrouiller |
| `l` | Créer un lien |
| `m` | Projeter en mémoire exécutable |
| `x`, avec un préfixe | Exécuter, voir le tableau suivant |

Motifs : `*` couvre un nom dans un dossier, `**` descend dans les sous-dossiers. `/srv/** rw` est donc bien plus large que `/srv/* rw`.

### Exécuter un autre programme
C'est la partie la plus délicate du profil : que devient le confinement quand le programme en lance un autre [S3] ?

| Règle | Le programme lancé… | Prudence |
|---|---|---|
| `ix` | Garde le profil courant | Choix sûr par défaut |
| `Px` | Prend son propre profil, qui doit exister | Bon choix pour un outil déjà confiné |
| `Cx` | Prend un sous-profil défini dans le profil | Pour donner un droit à une seule étape |
| `Ux` | S'exécute **sans confinement** | Porte de sortie : à éviter |

En majuscule, l'environnement est nettoyé au passage (variables comme `LD_PRELOAD`). En minuscule (`px`, `cx`, `ux`), il est transmis tel quel : préférez les majuscules.

Un profil qui contient `/usr/bin/bash Ux` ne confine presque rien : l'attaquant lance un interpréteur et sort.

### Autres règles
```text
capability net_bind_service,          # ouvrir un port inférieur à 1024
network inet stream,                  # TCP sur IPv4
deny /etc/shadow r,                   # interdit, même si une autre règle autorise
owner @{HOME}/.config/app/** rw,      # seulement les fichiers appartenant à l'utilisateur
signal (send) peer=rapport,           # signaux entre processus du même profil
```

`deny` l'emporte sur toutes les autorisations. Il a un second effet, moins connu : il **supprime la journalisation** du refus, sauf si l'on écrit `audit deny` [S4]. Pour garder une trace d'accès anormal, écrivez `audit deny`.

L'analyseur **ignore sans rien dire** les règles que le noyau ne sait pas appliquer [S2]. Un profil peut donc protéger moins que ce qu'il annonce. Pour le savoir :

```sh
apparmor_parser --warn=rules-not-enforced --warn=rule-downgraded -r /etc/apparmor.d/PROFIL
```

**Divergence constatée sur Debian 13** : la page de manuel indique que les règles réseau, D-Bus et de sockets Unix ne sont pas encore prises en charge sur Debian [S4]. Dans la machine de test (noyau 6.12), un profil sans règle `network` a pourtant bien **bloqué** l'ouverture d'une connexion TCP, et l'ajout de `network inet stream,` l'a autorisée. En revanche, l'analyseur a prévenu que la règle fine sur les sockets Unix était ramenée à une règle générale. D-Bus n'a pas été testé. Essayez le profil sur le noyau réellement utilisé.

### Modes
| Mode | Effet | Commande |
|---|---|---|
| `enforce` | Bloque et journalise (`DENIED`) | `aa-enforce profil` |
| `complain` | Laisse faire et journalise (`ALLOWED`) | `aa-complain profil` |
| désactivé | Profil non chargé, programme libre | `aa-disable profil` |

**Piège** : en mode `complain`, les règles `deny` restent appliquées [S5]. Un programme peut donc encore être bloqué alors qu'on pense seulement l'observer. L'exercice le montre.

`aa-disable` crée un lien dans `/etc/apparmor.d/disable/`. Tant qu'il existe, le profil n'est pas rechargé, même après un redémarrage.

### Commandes utiles
```sh
aa-status                                   # profils chargés, modes, processus confinés
aa-unconfined                               # programmes à l'écoute du réseau, confinés ou non
apparmor_parser -r /etc/apparmor.d/PROFIL   # recharger après modification
apparmor_parser -Q -K /etc/apparmor.d/PROFIL  # vérifier la syntaxe sans charger
aa-genprof /usr/local/bin/programme         # créer un profil en observant le programme
aa-logprof                                  # proposer des ajouts d'après le journal
ps -eZ | grep -v unconfined                 # profil de chaque processus
```

Le changement de profil ne s'applique pleinement qu'aux **nouveaux** processus : un service déjà lancé sans profil doit être redémarré.

### Lire un refus
```text
apparmor="DENIED" operation="open" class="file" profile="rapport"
  name="/etc/shadow" comm="cat" requested_mask="r" denied_mask="r" fsuid=0 ouid=0
```

| Champ | Sens |
|---|---|
| `apparmor` | `DENIED` : bloqué ; `ALLOWED` : aurait été bloqué (mode `complain`) |
| `profile` | Profil appliqué ; `rapport//sous-profil` pour un sous-profil |
| `name` | Objet visé |
| `requested_mask`, `denied_mask` | Droit demandé, droit refusé |
| `fsuid`, `ouid` | Utilisateur du processus, propriétaire du fichier |

Ces lignes se trouvent dans `/var/log/audit/audit.log` si `auditd` est installé, sinon dans le journal du noyau (`journalctl -k | grep apparmor`).

### Écrire un profil : la méthode
1. **Lister** ce que fait le programme : fichiers lus et écrits, programmes lancés, ports.
2. Partir d'un profil court avec `abstractions/base`, ou d'`aa-genprof`.
3. Passer en `complain` et **exercer toutes les fonctions**, y compris les rares : rotation des journaux, rechargement, erreurs, sauvegarde.
4. Relire chaque proposition d'`aa-logprof`. L'outil propose souvent un motif large ou `Ux` ; choisir le plus étroit.
5. Passer en `enforce`, surveiller les refus quelques semaines.
6. Garder le profil avec le code de l'application et le relire à chaque version.

Les ajouts propres au serveur se placent dans `/etc/apparmor.d/local/`, quand le profil fourni prévoit cette inclusion : une mise à jour du paquet ne les écrase pas.

Le paquet `apparmor-profiles` de Debian dépose d'autres profils dans `/usr/share/apparmor/extra-profiles/`. Debian prévient que beaucoup ne sont pas à jour et cassent des fonctions en mode `enforce` [S2] : copiez-les un par un, en `complain` d'abord.

### Avec systemd et les conteneurs
- **systemd** : `AppArmorProfile=nom` attache un profil à un service, quel que soit le chemin du programme. C'est une réponse directe à la faiblesse du contrôle par chemin [S6].
- **Docker, LXC, Incus** : un profil est appliqué par défaut à chaque conteneur sur un hôte où AppArmor est actif. `--security-opt apparmor=unconfined` le retire. Voir [[Docker_bonnes_pratiques]].
- **Ubuntu 24.04** : AppArmor restreint les espaces de noms utilisateur créés sans privilège, une surface d'attaque du noyau. Une application non confinée peut encore en créer, mais sans y obtenir de capacités ; les programmes qui en ont besoin reçoivent un profil qui l'autorise [S7]. Une application qui construit son propre bac à sable peut échouer pour cette raison : écrivez-lui un profil, ne désactivez pas la restriction.

## Risques et attaques
| Risque | Pourquoi | Parade |
|---|---|---|
| **Service exposé sans profil** | AppArmor actif ne veut pas dire que tout est confiné | `aa-unconfined`, puis écrire les profils manquants |
| Profil laissé en `complain` | Aucun blocage réel | Contrôle automatique du nombre de profils par mode |
| Programme copié ou renommé | Le chemin ne correspond plus au profil | `AppArmorProfile=` dans systemd ; dossiers non modifiables par le service |
| Règle `Ux` sur un interpréteur | Sortie du confinement | `ix`, `Px` ou `Cx` |
| Motif trop large (`/** rw`) | Le profil ne limite plus rien | Chemins précis |
| Écriture autorisée dans un dossier de programmes | Un binaire remplacé s'exécute plus tard, ailleurs | Séparer strictement ce qui s'écrit et ce qui s'exécute |
| Lien physique ou second montage d'un fichier | Un même contenu existe sous un autre chemin | Règles `l` limitées, montages maîtrisés |
| Exploitation du noyau | AppArmor en fait partie | Mises à jour, filtre d'appels système |

Ce qu'AppArmor n'empêche pas : l'abus d'un accès **autorisé**. Un serveur web qui a le droit de lire ses pages et sa configuration peut les divulguer.

Sur la Debian 13 de test, 127 profils étaient chargés, mais 7 seulement en mode `enforce`, et `aa-unconfined` montrait **SSH à l'écoute sans profil**. C'est la situation ordinaire d'une installation neuve : le mécanisme est actif, la couverture reste à construire.

### Signes à surveiller
- `aa-status` : baisse du nombre de profils en `enforce`.
- Fichiers dans `/etc/apparmor.d/disable/` ou profils modifiés hors d'une mise à jour.
- Paramètre `apparmor=0` sur la ligne de commande du noyau.
- `DENIED` nouveaux sur un service stable : version changée, ou tentative d'exploitation.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Utiliser un contrôle d'accès obligatoire (R37) | Renforcé | Recommandation | [S8] |
| Activer en mode `enforce` tous les profils présents sur le système (R45) | Renforcé | Recommandation | [S8] |
| Cloisonner les services (R65) | Renforcé | Recommandation | [S8] |
| Garder la restriction des espaces de noms sans privilège sur Ubuntu | Renforcé | Avis | WerbSavoir |
| Écrire un profil pour chaque service exposé sur Internet | Renforcé | Avis | WerbSavoir |
| Interdire `Ux` vers un interpréteur de commandes | Renforcé | Avis | WerbSavoir |
| Attacher le profil par systemd plutôt que par le seul chemin | Renforcé | Avis | WerbSavoir |
| Journaliser les refus et alerter sur un service stable | Renforcé | Avis | WerbSavoir |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Machine virtuelle Debian ou Ubuntu de test, sans donnée réelle, en `root`. Un conteneur ne suffit pas : AppArmor appartient au noyau de l'hôte.

### 1. État des lieux
```sh
apt-get install -y -qq apparmor-utils auditd >/dev/null 2>&1
aa-status | head -5
aa-unconfined | cut -c1-80
```

### 2. Un petit programme et son profil
```sh
mkdir -p /srv/rapport; echo "ventes 42" > /srv/rapport/donnees.txt
cat > /usr/local/bin/rapport <<'X'
#!/usr/bin/bash
cat "${1:-/srv/rapport/donnees.txt}" > /srv/rapport/sortie.txt && echo "rapport écrit"
X
chmod 755 /usr/local/bin/rapport
cat > /etc/apparmor.d/usr.local.bin.rapport <<'X'
abi <abi/4.0>,
include <tunables/global>

profile rapport /usr/local/bin/rapport {
  include <abstractions/base>
  include <abstractions/bash>

  /usr/local/bin/rapport r,
  /usr/bin/bash ix,
  /usr/bin/cat ix,

  /srv/rapport/donnees.txt r,
  /srv/rapport/sortie.txt w,
}
X
rapport /etc/shadow                                   # sans profil chargé
apparmor_parser -r /etc/apparmor.d/usr.local.bin.rapport
rapport                                               # usage normal
rapport /etc/shadow                                   # usage détourné
```

```text
rapport écrit
rapport écrit
cat: /etc/shadow: Permission denied
```

Le programme tourne en `root` : les droits Unix l'autorisaient, le profil refuse.

### 3. Lire le journal, puis passer en observation
```sh
sleep 1; grep -h DENIED /var/log/audit/audit.log | grep shadow | tail -1
aa-complain /etc/apparmor.d/usr.local.bin.rapport
rapport /etc/hostname
sleep 1; grep -h ALLOWED /var/log/audit/audit.log | grep hostname | tail -1
```

### 4. `deny` en mode complain
```sh
sed -i 's|^  /srv/rapport/sortie.txt w,|&\n  deny /etc/shadow r,|' /etc/apparmor.d/usr.local.bin.rapport
apparmor_parser -r /etc/apparmor.d/usr.local.bin.rapport
rapport /etc/shadow
aa-enforce /etc/apparmor.d/usr.local.bin.rapport
```

```text
cat: /etc/shadow: Permission denied
Setting /etc/apparmor.d/usr.local.bin.rapport to enforce mode.
```

Le profil est encore en `complain`, et l'accès est pourtant bloqué.

### 5. La limite du contrôle par chemin, et sa parade
```sh
cp /usr/local/bin/rapport /tmp/copie
/tmp/copie /etc/shadow; rm /tmp/copie
systemd-run -q --wait --pipe -p AppArmorProfile=rapport /usr/bin/cat /etc/hostname
```

```text
rapport écrit
cat: /etc/hostname: Permission denied
```

La copie n'est plus confinée. Avec systemd, le profil suit le **service**, quel que soit le programme lancé.

### 6. Nettoyer
```sh
apparmor_parser -R /etc/apparmor.d/usr.local.bin.rapport
rm -rf /etc/apparmor.d/usr.local.bin.rapport /usr/local/bin/rapport /srv/rapport
```

**Questions**
1. Que se passerait-il si la règle de `cat` était `Ux` au lieu d'`ix` ?
2. Parmi les programmes listés par `aa-unconfined`, lequel confineriez-vous en premier ? Pourquoi ?
3. Comment garder dans le journal la trace des accès bloqués par la règle `deny` ?

Exercice exécuté le 2026-12-27 dans une machine virtuelle Debian 13 (AppArmor 4.1.0, noyau 6.12).

## Fiches liées
- [[SELinux]]
- [[Systemd_durcissement_des_services]]
- [[Durcissement_d_un_serveur_Linux]]
- [[Docker_bonnes_pratiques]]
- [[Niveaux_d_isolation]]
- [[Journalisation_Linux]]

## Sources
- [S1] *AppArmor, documentation du noyau Linux*, Projet du noyau Linux, version consultée le 2026-12-27, 2026-12-27 — https://docs.kernel.org/admin-guide/LSM/apparmor.html
- [S2] *AppArmor/HowToUse (wiki)*, Debian, version page du 2025-02-28, 2025-02-28 — https://wiki.debian.org/AppArmor/HowToUse
- [S3] *apparmor.d(5), Ubuntu 24.04*, Canonical (Ubuntu), version consultée le 2026-12-27, 2026-12-27 — https://manpages.ubuntu.com/manpages/noble/en/man5/apparmor.d.5.html
- [S4] *apparmor.d(5), Debian 13*, Debian (pages de manuel), version consultée le 2026-12-27, 2026-12-27 — https://manpages.debian.org/trixie/apparmor/apparmor.d.5.en.html
- [S5] *aa-complain(8), Debian 13*, Debian (pages de manuel), version consultée le 2026-12-27, 2026-12-27 — https://manpages.debian.org/trixie/apparmor-utils/aa-complain.8.en.html
- [S6] *systemd.exec(5)*, systemd (projet), version 263, 2026-12-27 — https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html
- [S7] *Ubuntu 24.04 LTS release notes*, Canonical (Ubuntu), version consultée le 2026-12-27, 2026-12-27 — https://documentation.ubuntu.com/release-notes/24.04/
- [S8] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
