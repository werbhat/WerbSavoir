---
id: SAV-06-006
titre: Préservation des preuves
domaine: 06_Defense_detection_forensique
sous_domaine: Forensique
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 3227 - Guidelines for Evidence Collection and Archiving"
    organisme: IETF
    version: "BCP 55"
    date: 2002-02
    url: https://www.rfc-editor.org/rfc/rfc3227.txt
  - titre: "SP 800-86 - Guide to Integrating Forensic Techniques into Incident Response"
    organisme: NIST
    version: "1.0"
    date: 2006-08
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-86.pdf
  - titre: "Attaques par rançongiciels, tous concernés"
    organisme: ANSSI
    version: "1.0"
    date: 2020
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Préservation des preuves

## L'essentiel en 3 lignes
- Collecter **du plus volatil au moins volatil** [S1].
- Ne pas faire confiance aux programmes du système examiné [S1].
- Prouver que les données n'ont pas changé : empreintes et traçabilité.

## Fonctionnement
Ordre de volatilité proposé par la RFC 3227 : registres et caches ; tables de routage, ARP, processus et mémoire ; fichiers temporaires ; disque ; journaux distants ; configuration physique et topologie ; archives [S1]. Le NIST décrit quatre phases : collecte, examen, analyse, rapport [S2].

## Risques et attaques
- **Éteindre trop tôt** fait perdre des preuves [S1].
- Lancer des programmes qui modifient les dates d'accès [S1].
- Chaîne de conservation non tracée : preuve contestable (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Ne pas arrêter la machine avant la fin de la collecte, sauf nécessité de confinement | Renforcé | Recommandation | [S1] |
| Utiliser des outils provenant d'un support protégé | Renforcé | Recommandation | [S1] |
| Calculer des empreintes et noter qui détient chaque élément, quand et pourquoi | Renforcé | Recommandation | [S1] |
| Arbitrer entre préservation et confinement selon le risque : pour un rançongiciel, l'isolement passe d'abord | Essentiel | Avis | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Une enquête judiciaire a ses propres règles : faire appel à un spécialiste.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `coreutils`.

```bash
dd if=/dev/zero of=disque.img bs=1M count=4 status=none
printf 'SECRET-DE-TEST supprime' | dd of=disque.img bs=1 seek=100000 conv=notrunc status=none
sha256sum disque.img > disque.sha256
cp disque.img copie.img          # on travaille toujours sur la copie
sha256sum copie.img; cat disque.sha256
```

1. Les empreintes sont-elles identiques ?
2. Rédigez la ligne de suivi : élément, empreinte, date, personne.

## Fiches liées
- [[Repondre_a_un_rancongiciel]]
- [[Analyse_de_la_memoire_et_du_disque]]
- [[Gestion_d_un_incident]]
- [[Guide_KAPE]]
- [[Guide_Velociraptor]]

## Sources
- [S1] *RFC 3227 - Guidelines for Evidence Collection and Archiving*, IETF, version BCP 55, 2002-02 — https://www.rfc-editor.org/rfc/rfc3227.txt
- [S2] *SP 800-86 - Guide to Integrating Forensic Techniques into Incident Response*, NIST, version 1.0, 2006-08 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-86.pdf
- [S3] *Attaques par rançongiciels, tous concernés*, ANSSI, version 1.0, 2020 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
