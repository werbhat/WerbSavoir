---
id: SAV-02-004
titre: Durcissement d'un serveur Linux
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Linux
niveau: Essentiel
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
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcissement d'un serveur Linux

## L'essentiel en 3 lignes
- **Minimiser** : n'installer et n'activer que le nécessaire [S1].
- Mettre à jour régulièrement et encadrer `sudo` [S1].
- Le guide ANSSI gradue ses recommandations en quatre niveaux [S1].

## Fonctionnement
Le guide ANSSI-BP-028 couvre le démarrage, le partitionnement, les comptes, les services, le contrôle d'accès (AppArmor, SELinux) et la journalisation [S1]. Ses niveaux (minimal, intermédiaire, renforcé, élevé) diffèrent des trois niveaux de WerbSavoir.

## Risques et attaques
- Services inutiles exposés [S1].
- Règles `sudo` trop larges [S1].
- Programmes SUID exploitables [S1].
- Système non mis à jour [S1].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Effectuer des mises à jour régulières (R61) | Essentiel | Recommandation | [S1] |
| Désactiver les services non nécessaires (R62) | Essentiel | Recommandation | [S1] |
| Encadrer sudo : groupe dédié, commandes et arguments précis (R38, R43) | Renforcé | Recommandation | [S1] |
| Limiter les exécutables SUID et SGID (R57) | Renforcé | Recommandation | [S1] |
| Activer les profils AppArmor en mode `enforce` (R45) | Renforcé | Recommandation | [S1] |
| Activer SELinux en mode `enforcing`, politique `targeted` (R46) | Élevé | Recommandation | [S1] |
| Protéger le chargeur de démarrage par mot de passe (R5) | Renforcé | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : outils système.

```bash
ss -tulnp                                        # services à l'écoute
find / -xdev -perm -4000 -type f 2>/dev/null     # programmes SUID
apt list --upgradable 2>/dev/null                # Debian : mises à jour en attente
```

1. Pour chaque écoute : est-elle justifiée ?
2. Rédigez la liste des trois premiers écarts à corriger.

## Fiches liées
- [[SSH_securise]]
- [[Journalisation_Linux]]
- [[Gestion_des_correctifs]]
- [[Systemd_durcissement_des_services]]
- [[SELinux]]
- [[AppArmor]]
- [[LUKS_chiffrement_de_disque]]
- [[Guide_Ansible]]
- [[Guide_Lynis]]
- [[Bash_find_et_xargs]]

## Sources
- [S1] *Recommandations de configuration d'un système GNU/Linux (ANSSI-BP-028)*, ANSSI, version 2.0, 2022-10-03 — https://messervices.cyber.gouv.fr/documents-guides/fr_np_linux_configuration-v2.0.pdf
