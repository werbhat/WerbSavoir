<p align="center"><img src="assets/logo_werbhat.png" alt="WerbHat" width="120"></p>

# WerbSavoir

> Recueil de connaissances en cybersécurité : fondamentaux de l'informatique, techniques de mise en sécurité, niveaux d'exigence — Version **0.1.0** — Développé par **@WerbHat**

WerbSavoir est une base de connaissances **locale**, en Markdown, en français, compatible **Obsidian**. Chaque fiche traite un sujet : l'essentiel en trois lignes, le fonctionnement, les risques, les protections classées par niveau d'exigence (Essentiel, Renforcé, Élevé), un exercice en laboratoire isolé et des sources vérifiables.

Le recueil est **optionnel** : il s'utilise seul (Obsidian, éditeur de texte, lecteur `WerbSavoir.html`) ou depuis le portail **WerbSMSI** (🛠️ Outils › WerbSavoir), qui le lit et le modifie dans le dossier que vous choisissez. WerbSMSI fonctionne entièrement sans lui.

## Contenu

```text
WerbSavoir/
├── 00_Index/                       ← sommaire, niveaux et statuts, plan du recueil
├── 01_Reseaux/ … 18_Securite_physique/   ← fiches, par domaine et sous-dossier
├── outils/
│   ├── prompt_redaction.md         ← prompt de rédaction (IA avec accès au web)
│   ├── modele_fiche.md             ← modèle d'une fiche
│   └── controler.py                ← contrôle des fiches
├── WerbSavoir.html                 ← lecteur-éditeur autonome (Edge ou Chrome)
├── sources/                        ← sources du lecteur : savoir.js (composant commun), build.py
├── tests/test_lecteur.py
├── assets/logo_werbhat.png
├── savoir.json                     ← description du recueil (lu par le portail WerbSMSI)
├── LICENSE · CHANGELOG.md · README.md
```

## Installation

1. Téléchargez le dépôt (bouton **Code › Download ZIP** sur GitHub) ou clonez-le, dans le dossier de votre choix : disque local, partage réseau.
2. Ouvrez le dossier dans Obsidian (**Ouvrir un dossier comme coffre**), ou ouvrez `WerbSavoir.html` dans Microsoft Edge : **📂 Sélectionner l'emplacement**, puis parcourez, cherchez, lisez et (✏️ Modifier) corrigez les fiches.
3. Dans le portail WerbSMSI : **🛠️ Outils › WerbSavoir › 📂 Sélectionner l'emplacement**. Le choix est gardé dans votre navigateur ; rien n'est copié dans l'espace WerbSMSI.

## Fiabilité

- Sources prioritaires : ANSSI, NIST, IETF (RFC), OWASP, MITRE, CIS, éditeurs officiels ; chaque source avec son titre, son organisme, sa version, sa date et son URL.
- Tout point non confirmé est marqué **« À VÉRIFIER »** ; la fiche porte sa **date de vérification** et son **statut**.
- Les fiches distinguent norme, recommandation et avis. Elles résument et citent, sans recopier.
- Le dossier `07_Securite_offensive_lab` ne s'applique qu'en **laboratoire isolé**, avec une autorisation écrite (Code pénal, art. 323-1 et suivants).

Ces fiches sont un support d'apprentissage : elles ne remplacent ni les textes de référence, ni une analyse de risques.

## Lecteur

`python sources/build.py` assemble `WerbSavoir.html` ; `python tests/test_lecteur.py` le contrôle (Playwright pour Python et Microsoft Edge).

## Contrôle des fiches

```bash
python outils/controler.py
```

## Licence

- **Contenu** (fiches, index, images) : [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.fr) — attribution « WerbSavoir, @WerbHat ».
- **Code** (`outils/`, lecteur `WerbSavoir.html`) : MIT.

Voir [LICENSE](LICENSE).
