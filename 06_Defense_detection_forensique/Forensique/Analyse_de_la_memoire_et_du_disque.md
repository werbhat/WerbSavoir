---
id: SAV-06-007
titre: Analyse de la mémoire et du disque : principes
domaine: 06_Defense_detection_forensique
sous_domaine: Forensique
niveau: Élevé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "SP 800-86 - Guide to Integrating Forensic Techniques into Incident Response"
    organisme: NIST
    version: "1.0"
    date: 2006-08
    url: https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-86.pdf
  - titre: "RFC 3227 - Guidelines for Evidence Collection and Archiving"
    organisme: IETF
    version: "BCP 55"
    date: 2002-02
    url: https://www.rfc-editor.org/rfc/rfc3227.txt
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Analyse de la mémoire et du disque : principes

## L'essentiel en 3 lignes
- La **mémoire** montre ce qui tournait ; le **disque** ce qui a été écrit.
- On analyse des **copies**, jamais l'original.
- Les quatre phases : collecte, examen, analyse, rapport [S1].

## Fonctionnement
- Mémoire : processus, connexions, clés et code non écrit sur disque ; elle disparaît à l'extinction [S2].
- Disque : fichiers, fichiers supprimés non encore écrasés, journaux, métadonnées [S1].

## Risques et attaques
- Conclusions hâtives à partir d'un seul indice (avis).
- Chiffrement du disque : image inexploitable sans la clé (avis).
- Données personnelles présentes dans les images : accès à limiter (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Acquérir la mémoire avant le disque | Renforcé | Recommandation | [S2] |
| Travailler sur des copies dont l'empreinte est vérifiée | Renforcé | Recommandation | [S1] |
| Documenter outils, versions et étapes pour que l'analyse soit reproductible | Renforcé | Recommandation | [S1] |
| Protéger les images comme des données sensibles | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

Le guide NIST SP 800-86 date de 2006 : les principes restent utiles, les outils ont changé.

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `coreutils`, `grep`.

```bash
dd if=/dev/zero of=disque.img bs=1M count=4 status=none
printf 'SECRET-DE-TEST supprime' | dd of=disque.img bs=1 seek=100000 conv=notrunc status=none
sha256sum disque.img > disque.sha256; cp disque.img copie.img
grep -abo "SECRET-DE-TEST" copie.img     # position de la trace dans l'image
sha256sum -c disque.sha256               # l'original n'a pas changé
```

1. Pourquoi retrouve-t-on une donnée qui n'appartient à aucun fichier ?
2. Qu'est-ce qui empêcherait de la retrouver ?

## Fiches liées
- [[Preservation_des_preuves]]
- [[EDR_et_antivirus]]

## Sources
- [S1] *SP 800-86 - Guide to Integrating Forensic Techniques into Incident Response*, NIST, version 1.0, 2006-08 — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-86.pdf
- [S2] *RFC 3227 - Guidelines for Evidence Collection and Archiving*, IETF, version BCP 55, 2002-02 — https://www.rfc-editor.org/rfc/rfc3227.txt
