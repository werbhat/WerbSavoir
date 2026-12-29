---
id: SAV-02-006
titre: Journalisation Linux (journald, auditd)
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-10-03
    url: https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
  - titre: "Recommandations de sécurité pour l'architecture d'un système de journalisation (ANSSI-PA-012)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-01-28
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_architecture_systeme_journalisation.pdf
  - titre: "journalctl(1)"
    organisme: systemd (page de manuel, man7.org)
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man1/journalctl.1.html
  - titre: "ausearch(8)"
    organisme: Projet audit (page de manuel, man7.org)
    version: "page consultée"
    date: 2026-12-26
    url: https://man7.org/linux/man-pages/man8/ausearch.8.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Journalisation Linux (journald, auditd)

## L'essentiel en 3 lignes
- **journald** et **syslog** recueillent les messages des services.
- **auditd** trace l'activité du système [S1].
- Les journaux se centralisent hors de la machine [S2].

## Fonctionnement
- `journalctl` consulte le journal de systemd ; un service syslog (rsyslog) peut écrire et transférer.
- auditd applique des règles : accès à des fichiers, appels système, commandes sensibles [S1].
- **`auid`** garde l'identité de connexion, même après `sudo` : c'est le champ qui répond à « qui ? » (constaté dans l'exercice).
- `journalctl --verify` contrôle la cohérence des fichiers du journal [S3] ; la vraie protection contre l'effacement reste l'envoi vers une autre machine ([[Journalisation_et_centralisation]]).

## Risques et attaques
- Journaux locaux effacés par un attaquant (avis).
- Disque plein : perte d'événements [S2].
- Règles d'audit trop larges : bruit et ralentissement (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Mettre en place un système de journalisation (R71) | Essentiel | Recommandation | [S1] |
| Journaliser l'activité système avec auditd (R73) | Renforcé | Recommandation | [S1] |
| Dédier une partition aux journaux (R21) | Renforcé | Recommandation | [S2] |
| Transférer vers un serveur central (R9) | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur une machine virtuelle Linux de test avec systemd et le paquet `auditd`.

```bash
logger -t exercice "essai"
journalctl -t exercice --since today --no-pager
sudo auditctl -w /etc/passwd -p wa -k comptes
sudo useradd testaudit; sleep 1
sudo ausearch --input-logs -k comptes -i | grep "type=SYSCALL" | tail -1
sudo journalctl --verify | tail -2; journalctl --disk-usage
```

1. Dans la dernière ligne d'audit, retrouvez : l'utilisateur **d'origine** (`auid`), l'identité utilisée (`uid`), le programme (`comm`).
2. `useradd` n'écrit pas dans `/etc/passwd` : il prépare un fichier, puis le **renomme** (`syscall=rename`). La surveillance le voit-elle ?
3. Nettoyage : `sudo userdel testaudit; sudo auditctl -W /etc/passwd -p wa -k comptes`

`--input-logs` est utile dans un script : sans lui, `ausearch` peut lire l'entrée standard au lieu des journaux. `auditctl` signale que cette forme de règle (`-w`) est ancienne et plus lente. Exercice exécuté le 2026-12-26 dans une machine virtuelle Debian 13.

## Fiches liées
- [[Journalisation_et_centralisation]]
- [[Durcissement_d_un_serveur_Linux]]
- [[SELinux]]
- [[AppArmor]]
- [[Systemd_durcissement_des_services]]
- [[Catalogue_Services_taches_journaux]]
- [[Bash_grep]]
- [[Bash_awk]]

## Sources
- [S1] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
- [S2] *Recommandations de sécurité pour l'architecture d'un système de journalisation (ANSSI-PA-012)*, ANSSI, version 2.0, 2022-01-28 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_architecture_systeme_journalisation.pdf
- [S3] *journalctl(1)*, systemd (page de manuel, man7.org), version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man1/journalctl.1.html
- [S4] *ausearch(8)*, Projet audit (page de manuel, man7.org), version page consultée, 2026-12-26 — https://man7.org/linux/man-pages/man8/ausearch.8.html
