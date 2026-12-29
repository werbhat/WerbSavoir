---
id: SAV-06-003
titre: EDR et antivirus
domaine: 06_Defense_detection_forensique
sous_domaine: Detection
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Attaques par rançongiciels, tous concernés"
    organisme: ANSSI
    version: "1.0"
    date: 2020
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
  - titre: "Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)"
    organisme: ANSSI
    version: "1.0"
    date: 2022-07-18
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
  - titre: "Anti Malware Testfile"
    organisme: EICAR
    version: "page consultée"
    date: 2026-12-26
    url: https://www.eicar.org/download-anti-malware-testfile/
---
<!-- WerbSavoir – Développé par @WerbHat -->
# EDR et antivirus

## L'essentiel en 3 lignes
- L'**antivirus** bloque surtout les programmes malveillants connus.
- L'**EDR** observe le comportement du poste et aide à enquêter et isoler.
- Ni l'un ni l'autre ne remplace les mises à jour, le cloisonnement et les sauvegardes [S1].

## Fonctionnement
Un antivirus compare fichiers et comportements à des signatures et heuristiques. Un EDR enregistre l'activité (processus, connexions, fichiers), alerte sur des enchaînements suspects et permet d'agir à distance (avis de synthèse).

**Ce qui fait la différence** (avis) : la couverture (un poste sans agent est invisible), quelqu'un pour lire les alertes, y compris la nuit, et une protection de la console, qui permet d'agir sur tout le parc.

## Risques et attaques
- **Logiciel malveillant inconnu** que l'antivirus ne détecte pas [S1].
- **Agent désactivé** par un attaquant déjà administrateur (avis).
- **Poste sans agent** : angle mort (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Maintenir un antivirus sur les ressources exposées | Essentiel | Recommandation | [S1] |
| Déployer un EDR sur les systèmes sensibles et surveiller ses alertes | Renforcé | Avis | — |
| Vérifier la couverture : chaque machine a son agent à jour | Essentiel | Avis | — |
| Envisager Sysmon sur les systèmes Windows exposés à un risque accru (R7) | Élevé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sur une machine de **test**. Le fichier EICAR est inoffensif ; il existe pour vérifier qu'un antivirus réagit [S3].

Avec ClamAV, dans un conteneur jetable disposant de signatures à jour (`clamav`, `freshclam`) :

```bash
cd "$(mktemp -d)"
curl -sS -o eicar.com https://secure.eicar.org/eicar.com
echo bonjour > sain.txt
clamscan --no-summary eicar.com sain.txt
```

1. Quel nom de menace est annoncé ? Le fichier sain est-il signalé ?
2. Refaites l'essai sur un poste de test protégé par votre produit : délai, action prise, personne prévenue ?
3. Ce test prouve que la **chaîne d'alerte** fonctionne. Pourquoi ne dit-il rien de la capacité à détecter une vraie attaque ?

Partie ClamAV exécutée le 2026-12-26 ; aucun EDR n'a été testé.

## Fiches liées
- [[Journalisation_et_centralisation]]
- [[Premiers_reflexes_rancongiciel]]
- [[Durcissement_d_un_poste_Windows]]
- [[Guide_YARA]]

## Sources
- [S1] *Attaques par rançongiciels, tous concernés*, ANSSI, version 1.0, 2020 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-attaques_par_rancongiciels_tous_concernes-v1.0.pdf
- [S2] *Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)*, ANSSI, version 1.0, 2022-07-18 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
- [S3] *Anti Malware Testfile*, EICAR, version page consultée, 2026-12-26 — https://www.eicar.org/download-anti-malware-testfile/
