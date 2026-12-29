---
id: SAV-13-050
titre: "Lynis - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Vulnerabilites_et_audit
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Lynis - Documentation"
    organisme: CISOfy
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://cisofy.com/documentation/lynis/
  - titre: "Lynis - Get started"
    organisme: CISOfy
    version: "documentation en ligne"
    date: 2026-12-27
    url: https://cisofy.com/documentation/lynis/get-started/
  - titre: "lynis(8)"
    organisme: Debian
    version: "Debian 13 (3.1.4)"
    date: 2026-12-27
    url: https://manpages.debian.org/trixie/lynis/lynis.8.en.html
  - titre: "Lynis - README"
    organisme: CISOfy
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/CISOfy/lynis/master/README.md
  - titre: "Lynis - default.prf"
    organisme: CISOfy
    version: "branche master"
    date: 2026-12-27
    url: https://raw.githubusercontent.com/CISOfy/lynis/master/default.prf
  - titre: "Lynis - Latest release"
    organisme: CISOfy
    version: "3.1.7"
    date: 2026-12-27
    url: https://api.github.com/repos/CISOfy/lynis/releases/latest
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Lynis : guide et aide-mémoire

## L'essentiel en 3 lignes
- Lynis examine **de l'intérieur** la configuration d'un Linux, d'un macOS ou d'un BSD, et propose des améliorations.
- Commande à connaître : `lynis audit system --quick`.
- Il **ne corrige rien**, et son indice sur 100 n'est pas une note de sécurité : il sert à se comparer à soi-même.

## Fonctionnement
### Ce qu'il fait
```text
lynis audit system ──> repère ce qui est installé ──> lance les essais utiles ──> écran + journal + rapport
```
C'est un ensemble de scripts shell : rien à installer d'autre, aucune modification du système. Il s'adapte à ce qu'il trouve : pas de service SSH **en marche**, pas d'essai SSH.

| Outil | Regarde | Exemple de constat |
|---|---|---|
| **Lynis** | La configuration, de l'intérieur | « `MaxAuthTries` vaut 6 » |
| [[Guide_OpenVAS_Greenbone]], [[Guide_Nessus]] | Les services, par le réseau, avec leurs CVE | « Cette version d'OpenSSH est vulnérable » |
| [[Guide_Trivy]] | Paquets et fichiers de configuration, dont conteneurs | « Cette bibliothèque a une CVE » |

### Ce qu'il écrit
| Fichier | Contenu |
|---|---|
| Écran | Résumé en couleurs |
| `/var/log/lynis.log` | **Chaque essai, et pourquoi** il a donné ce résultat |
| `/var/log/lynis-report.dat` | Données `clé=valeur`, pour un script |

Les deux fichiers décrivent les faiblesses de la machine : les garder lisibles par `root` seulement.

### Lire un résultat
| Mot | Sens |
|---|---|
| **Warning** (avertissement) | À regarder tout de suite |
| **Suggestion** | Amélioration possible, à juger selon le rôle de la machine |
| `SSH-7408` | Identifiant de l'essai ; sert à retrouver le détail |
| **Hardening index** | Part des points obtenus sur les essais **effectués** |

### Versions
La **3.1.7** (25/06/2026) est la dernière relevée [S6]. Debian 13 fournit la **3.1.4**, celle de l'essai ; Lynis signale lui-même qu'elle a plus de quatre mois.

## Aide-mémoire
### Installer
| Moyen | Commande |
|---|---|
| Debian, Ubuntu | `apt install lynis` |
| Famille Red Hat | `dnf install lynis` (dépôt EPEL) |
| Dernière version | `git clone https://github.com/CISOfy/lynis && cd lynis && ./lynis audit system` |

### Options [S3]
| Option | Effet |
|---|---|
| `--quick` (`-Q`) | Sans pause entre les sections |
| `--quiet` (`-q`) | Presque rien à l'écran |
| `--warnings-only` | Avertissements seulement |
| `--cronjob` | Pour une tâche planifiée : ni couleur, ni question |
| `--no-colors` | Texte brut |
| `--pentest` | Sans droits `root` : moins d'essais |
| `--tests "SSH-7408 AUTH-9286"` | Quelques essais |
| `--tests-from-group ssh` | Un groupe |
| `--tests-from-category security` | Une catégorie |
| `--profile fichier` | Un autre profil |
| `--auditor "Équipe sécurité"` | Nom dans le rapport |
| `--forensics --rootdir /mnt/disque` | Un système monté, éteint |
| `--report-file`, `--logfile` | Autres emplacements |

### Commandes `show`
| Commande | Effet |
|---|---|
| `lynis show details SSH-7408` | Le raisonnement complet d'un essai |
| `lynis show groups` | Groupes d'essais |
| `lynis show profiles` | Profils lus |
| `lynis show settings` | Réglages actifs |
| `lynis show options` | Toutes les options |

### Exploiter le rapport
```bash
R=/var/log/lynis-report.dat
grep '^hardening_index' $R
grep '^warning\[' $R | cut -d'|' -f1,2
grep '^suggestion\[' $R | cut -d'|' -f1,2,3 | sort
```

### Codes de sortie
| Code | Sens |
|---|---|
| 0 | Terminé |
| 1 | Erreur fatale |
| 64, 65, 66 | Paramètre, données ou fichier incorrects |
| 78 | Avertissements trouvés, si `error-on-warnings=yes` |

**D'origine, Lynis renvoie 0 même avec des avertissements** : une chaîne automatique qui ne regarde que le code ne verrait rien.

### Écrire un profil
Ne pas modifier `/etc/lynis/default.prf`. Créer `custom.prf` à côté :
```ini
# /etc/lynis/custom.prf : chaque ligne a une raison et un ticket
error-on-warnings=yes
# port 22 gardé, accès filtré au pare-feu (ticket 1234)
skip-test=SSH-7408:Port
# serveur sans support USB (ticket 1240)
skip-test=USB-1000
```

## Cas d'usage commentés
### Par où commencer ?
Un serveur neuf donne facilement 40 suggestions. Les traiter dans cet ordre :
1. les **avertissements** ;
2. ce qui est joignable du réseau : SSH, web, messagerie ;
3. les comptes et mots de passe ;
4. les journaux et l'heure ;
5. le noyau (`sysctl`), avec des essais.

Laisser le reste, ou l'écarter dans le profil **avec sa raison**. Partitions séparées, bannières ou comptabilité des processus ne valent pas pour toutes les machines.

### Un suivi chaque semaine
```bash
# /etc/cron.weekly/lynis
#!/bin/sh
lynis audit system --cronjob > /dev/null
cp /var/log/lynis-report.dat "/var/log/lynis/$(date +%F).dat"
```
Comparer deux dates montre ce qui a **changé** : un service ajouté, un réglage défait. C'est plus utile que l'indice.

### Avant et après un durcissement
Lancer Lynis avant, appliquer [[Durcissement_d_un_serveur_Linux]] ou un playbook [[Guide_Ansible]], relancer. L'exercice montre cette méthode.

## Erreurs fréquentes
| Symptôme | Cause | Remède |
|---|---|---|
| Aucun constat sur SSH | Le service n'est pas en marche | Le démarrer avant l'audit |
| L'indice monte sans rien corriger | Des essais ont été écartés du profil | Comparer aussi le **nombre d'essais** |
| La bannière en français est refusée | Lynis cherche des mots **anglais** (`authori`, `access`, `private`, `monitor`…) | Bannière dans les deux langues |
| Audit lent, pauses de quelques secondes | Résolution DNS en échec, ou exceptions | Lire `/var/log/lynis.log` |
| Essais ignorés | Lancé sans `root` | `sudo lynis audit system` |
| Suggestions absurdes dans un conteneur | Lynis pense voir une machine complète | Auditer l'hôte ; pour l'image, [[Guide_Trivy]] |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| **Viser 100** | Réglages inutiles, service cassé | Traiter selon le risque |
| Appliquer sans essayer | Accès SSH perdu, noyau instable | Machine de test, une mesure à la fois |
| Rapport lisible par tous | Liste des faiblesses offerte | Droits `600`, envoi chiffré |
| Version téléchargée ailleurs | Script exécuté en `root` | Dépôt officiel, paquet signé |
| Fausse assurance | Lynis ne voit ni les failles d'une application, ni les droits métier | Le compléter |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Audit de chaque serveur à sa mise en service | Essentiel | Avis | [S2] |
| Avertissements traités ou justifiés | Essentiel | Avis | — |
| Rapport et journal réservés à `root` | Essentiel | Avis | — |
| Exceptions écrites dans `custom.prf`, avec leur raison | Essentiel | Avis | [S5] |
| Audit planifié et comparaison | Renforcé | Avis | [S3] |
| Version à jour | Renforcé | Recommandation | [S4] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : un conteneur sans réseau.

**`Dockerfile`**
```dockerfile
FROM debian:13-slim
RUN apt-get update -qq && apt-get install -y -qq --no-install-recommends lynis openssh-server procps iproute2 kmod >/dev/null 2>&1
```
**`audit.sh`** : un audit, un durcissement, un second audit, un profil.
```bash
# audit.sh : un audit, un durcissement, un second audit, un profil
R=/var/log/lynis-report.dat; mkdir -p /run/sshd; /usr/sbin/sshd          # un service SSH à auditer
audit() { lynis audit system --quick --no-colors --no-plugins "$@" > /tmp/ecran.txt 2>&1; cp $R /tmp/rapport.$n; grep '^hardening_index' $R; echo "tests : $(grep -oP '^lynis_tests_done=\K.*' $R) | avertissements : $(grep -c '^warning\[' $R) | suggestions : $(grep -c '^suggestion\[' $R)"; }
ids() { grep -E '^(warning|suggestion)\[' $1 | cut -d= -f2 | cut -d'|' -f1,3 | sort -u; }
echo "== 1. premier audit"; n=1; audit
echo "== 2. ce qui concerne SSH"; grep '^suggestion.*SSH-7408' $R | cut -d'|' -f2,3 | head -12
echo "== 3. le détail d'un test"; lynis show details SSH-7408 | grep -vE '^$|====' | head -7
echo "== 4. durcir SSH et les droits par défaut"
cat > /etc/ssh/sshd_config.d/10-durcissement.conf <<'F'
AllowTcpForwarding no
AllowAgentForwarding no
X11Forwarding no
MaxAuthTries 3
MaxSessions 2
LogLevel VERBOSE
TCPKeepAlive no
ClientAliveCountMax 2
F
sshd -t && pkill -HUP -x sshd; sleep 1; ss -ltn | grep -c ":22 " >/dev/null && echo "configuration SSH valide"; echo "Private system: access is restricted to authorized users and monitored. / Accès réservé et surveillé." | tee /etc/issue > /etc/issue.net
n=2; audit; echo "corrigés :"; comm -23 <(ids /tmp/rapport.1) <(ids /tmp/rapport.2) 
echo "== 5. un profil : ce qui est accepté, et pourquoi"
printf '# /etc/lynis/custom.prf\n# conteneur : pas de chargeur de démarrage, noyau géré par l hôte (ticket 1234)\nskip-test=BOOT-5122\nskip-test=KRNL-6000\nskip-test=SSH-7408:Port\n' > /etc/lynis/custom.prf; lynis show profiles; n=3; audit
echo "== 6. un seul groupe"; lynis audit system --quick --no-colors --tests-from-group ssh 2>&1 | grep -E 'Hardening index|Tests performed'
```
```bash
docker build -t werbsavoir-lynis .
docker run --rm --hostname labo --network none --dns 127.0.0.1 -v "$PWD:/labo:ro" werbsavoir-lynis bash /labo/audit.sh
```
Compter deux à trois minutes.

**Résultat obtenu lors de l'essai** (Lynis 3.1.4, Debian 13)
```text
== 1. premier audit
hardening_index=64
tests : 231 | avertissements : 1 | suggestions : 44
== 2. ce qui concerne SSH
Consider hardening SSH configuration|AllowTcpForwarding (set YES to NO)
Consider hardening SSH configuration|ClientAliveCountMax (set 3 to 2)
Consider hardening SSH configuration|LogLevel (set INFO to VERBOSE)
Consider hardening SSH configuration|MaxAuthTries (set 6 to 3)
Consider hardening SSH configuration|MaxSessions (set 10 to 2)
Consider hardening SSH configuration|Port (set 22 to )
Consider hardening SSH configuration|TCPKeepAlive (set YES to NO)
Consider hardening SSH configuration|X11Forwarding (set YES to NO)
Consider hardening SSH configuration|AllowAgentForwarding (set YES to NO)
== 3. le détail d'un test
2026-12-27 17:06:39 Performing test ID SSH-7408 (Check SSH specific defined options)
2026-12-27 17:06:39 Test: Checking specific defined options in /tmp/lynis.sethnJOnck
2026-12-27 17:06:39 Test: Checking AllowTcpForwarding in /tmp/lynis.sethnJOnck
2026-12-27 17:06:39 Result: Option AllowTcpForwarding found
2026-12-27 17:06:39 Result: Option AllowTcpForwarding value is YES
2026-12-27 17:06:39 Result: OpenSSH option AllowTcpForwarding is in a weak configuration state and should be fixed
2026-12-27 17:06:39 Suggestion: Consider hardening SSH configuration [test:SSH-7408] [details:AllowTcpForwarding (set YES to NO)] [solution:-]
== 4. durcir SSH et les droits par défaut
configuration SSH valide
hardening_index=72
tests : 231 | avertissements : 1 | suggestions : 34
corrigés :
BANN-7126|-
BANN-7130|-
SSH-7408|AllowAgentForwarding (set YES to NO)
SSH-7408|AllowTcpForwarding (set YES to NO)
SSH-7408|ClientAliveCountMax (set 3 to 2)
SSH-7408|LogLevel (set INFO to VERBOSE)
SSH-7408|MaxAuthTries (set 6 to 3)
SSH-7408|MaxSessions (set 10 to 2)
SSH-7408|TCPKeepAlive (set YES to NO)
SSH-7408|X11Forwarding (set YES to NO)
== 5. un profil : ce qui est accepté, et pourquoi
/etc/lynis/default.prf
/etc/lynis/custom.prf
hardening_index=75
tests : 230 | avertissements : 1 | suggestions : 32
== 6. un seul groupe
  Hardening index : 85 [#################   ]
  Tests performed : 12
```
**Questions**
1. Qu'est-ce qui a fait passer l'indice de 64 à 72 ?
2. Et de 72 à 75 ? La machine est-elle plus sûre ?
3. Pourquoi la suggestion `Port` reste-t-elle après l'étape 4 ?
4. `LogLevel VERBOSE` ne bloque aucune attaque. À quoi sert-il ?
5. L'étape 6 donne 85. Peut-on dire que ce serveur vaut 85 ?

*Réponses :* 1. Huit réglages SSH et deux bannières. 2. Seulement les essais écartés dans le profil : la machine n'a **pas** changé. 3. Lynis conseille de quitter le port 22 ; c'est un choix, non fait ici, puis justifié dans le profil. 4. Il enregistre l'empreinte de la clé utilisée : on sait **quelle** clé est entrée. 5. Non : l'indice ne porte que sur les 12 essais du groupe SSH. Deux indices ne se comparent que pour les mêmes essais.

## Fiches liées
- [[Durcissement_d_un_serveur_Linux]]
- [[Guide_OpenSSH]]
- [[Guide_Trivy]]
- [[Guide_OpenVAS_Greenbone]]
- [[Guide_Ansible]]

## Sources
- [S1] *Lynis - Documentation*, CISOfy, version documentation en ligne, 2026-12-27 — https://cisofy.com/documentation/lynis/
- [S2] *Lynis - Get started*, CISOfy, version documentation en ligne, 2026-12-27 — https://cisofy.com/documentation/lynis/get-started/
- [S3] *lynis(8)*, Debian, version Debian 13 (3.1.4), 2026-12-27 — https://manpages.debian.org/trixie/lynis/lynis.8.en.html
- [S4] *Lynis - README*, CISOfy, version branche master, 2026-12-27 — https://raw.githubusercontent.com/CISOfy/lynis/master/README.md
- [S5] *Lynis - default.prf*, CISOfy, version branche master, 2026-12-27 — https://raw.githubusercontent.com/CISOfy/lynis/master/default.prf
- [S6] *Lynis - Latest release*, CISOfy, version 3.1.7, 2026-12-27 — https://api.github.com/repos/CISOfy/lynis/releases/latest
