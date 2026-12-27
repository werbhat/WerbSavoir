---
id: SAV-07-007
titre: Élévation de privilèges en lab
domaine: 07_Securite_offensive_lab
sous_domaine: Exercices
niveau: Élevé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée"
    organisme: Légifrance (via Internet Archive)
    version: "en vigueur au 2025-12-08"
    date: 2025-12-08
    url: https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
  - titre: "GTFOBins : find"
    organisme: Projet GTFOBins
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://gtfobins.org/gtfobins/find/
  - titre: "Abuse Elevation Control Mechanism (T1548)"
    organisme: MITRE ATT&CK
    version: "Enterprise, consultée le 2026-12-26"
    date: 2026-05-12
    url: https://attack.mitre.org/techniques/T1548/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Élévation de privilèges en lab

## L'essentiel en 3 lignes
- > **Cadre** : les techniques décrites ne doivent être mises en œuvre qu'en laboratoire isolé, sur des systèmes vous appartenant ou couverts par une autorisation écrite explicite. Accéder ou se maintenir sans droit dans un système de traitement automatisé de données est puni par le Code pénal [S1].
- Un binaire SUID mal choisi permet à un utilisateur standard d'exécuter du code avec les droits du propriétaire du fichier.
- La technique est référencée par MITRE ATT&CK sous « Abuse Elevation Control Mechanism » (T1548) [S3].

## Fonctionnement
Sous Linux, le bit SUID sur un exécutable fait que ce dernier s'exécute avec les privilèges de son propriétaire (souvent `root`), quel que soit l'utilisateur qui le lance. Certains programmes usuels (`find`, `vim`, `python`, etc.) permettent, via une option ou un détournement documenté, de lancer un interpréteur de commandes qui hérite de ces privilèges élevés — c'est le principe recensé par le projet communautaire GTFOBins pour de nombreux binaires [S2]. MITRE ATT&CK regroupe ces détournements de mécanismes de contrôle des privilèges sous la technique T1548, qui couvre aussi le contournement de l'UAC Windows et d'autres mécanismes d'élévation [S3].
La contre-mesure ne consiste pas seulement à retirer le bit SUID des binaires non indispensables, mais aussi, pour les conteneurs, à retirer toutes les capacités Linux inutiles et à interdire l'acquisition de nouveaux privilèges.

## Risques et attaques
- Bit SUID laissé sur un binaire générique (ex. `find`), qui permet de lancer un shell privilégié (norme : technique GTFOBins documentée).
- Conteneur exécuté avec l'utilisateur `root` par défaut et toutes les capacités Linux (recommandation).
- Confiance dans le simple retrait des droits après l'incident sans vérifier l'absence d'autres binaires SUID (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Retirer le bit SUID des binaires non strictement nécessaires | Essentiel | Recommandation | [S2] |
| Exécuter les conteneurs avec un utilisateur non privilégié, `--cap-drop ALL`, `--security-opt no-new-privileges` | Essentiel | Recommandation | — |
| Revue périodique des binaires SUID présents sur les serveurs | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : debian:stable-slim (conteneur jetable, --network none).

```bash
# 1) Démonstration de l'élévation par un binaire SUID mal choisi :
docker run --rm -i --network none debian:stable-slim sh -c '
useradd -m eleve
chmod u+s /usr/bin/find
echo "-- avant correction --"
su eleve -c "find . -exec /bin/sh -p -c id \; -quit"
chmod u-s /usr/bin/find
echo "-- après retrait du bit SUID --"
su eleve -c "find . -exec /bin/sh -p -c id \; -quit" || true
'
# 2) Contre-mesure : conteneur durci (utilisateur non privilégié, capacités retirées) :
docker run --rm --user 65534:65534 --cap-drop ALL --security-opt no-new-privileges --read-only --network none debian:stable-slim sh -c 'id; grep -E "CapEff|NoNewPrivs" /proc/self/status'
```

Vérifié en conteneur jetable : avec le bit SUID sur `find`, le shell lancé affiche `euid=0(root)` bien que l'utilisateur soit `eleve` ; après retrait du bit, la même commande n'affiche plus que l'identité `eleve`, sans `euid=0`. Le conteneur durci montre `CapEff: 0000000000000000` (aucune capacité) et `NoNewPrivs: 1`. Question : pourquoi `--security-opt no-new-privileges` complète-t-il `--cap-drop ALL` plutôt que de faire doublon ?

## Fiches liées
- [[Exploitation_d_une_vulnerabilite_connue_en_lab]]
- [[Moindre_privilege_et_separation_des_taches]]
- [[Securite_des_hyperviseurs]]

## Sources
- [S1] *Code pénal, chapitre III : Des atteintes aux systèmes de traitement automatisé de données (art. 323-1 à 323-8), copie archivée*, Légifrance (via Internet Archive), version en vigueur au 2025-12-08, 2025-12-08 — https://web.archive.org/web/20251208221425/https://www.legifrance.gouv.fr/codes/id/LEGISCTA000006149839/
- [S2] *GTFOBins : find*, Projet GTFOBins, version consultée le 2026-12-26, 2026-12-26 — https://gtfobins.org/gtfobins/find/
- [S3] *Abuse Elevation Control Mechanism (T1548)*, MITRE ATT&CK, version Enterprise, consultée le 2026-12-26, 2026-05-12 — https://attack.mitre.org/techniques/T1548/
