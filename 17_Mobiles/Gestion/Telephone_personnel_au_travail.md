---
id: SAV-17-004
titre: Téléphone personnel au travail (BYOD)
domaine: 17_Mobiles
sous_domaine: Gestion
niveau: Essentiel
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "BYOD - quelles sont les bonnes pratiques ?"
    organisme: CNIL
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://www.cnil.fr/fr/byod-quelles-sont-les-bonnes-pratiques
  - titre: "Mobile Devices Threat Landscape since 2015"
    organisme: ANSSI / CERT-FR
    version: "CERTFR-2025-CTI-013"
    date: 2025-11-26
    url: https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
  - titre: "Guide de la sécurité des données personnelles, fiche 7"
    organisme: CNIL
    version: "édition 2024"
    date: 2024-03
    url: https://www.cnil.fr/sites/default/files/2024-03/cnil_guide_securite_personnelle_2024.pdf
  - titre: "SP 800-124 Rev. 2 - Guidelines for Managing the Security of Mobile Devices in the Enterprise"
    organisme: NIST
    version: "Rev. 2"
    date: 2023-05
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-124r2.pdf
  - titre: "SP 1800-22 - Mobile Device Security - Bring Your Own Device (BYOD)"
    organisme: NIST
    version: "version finale"
    date: 2023-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.1800-22.pdf
  - titre: "App protection policies overview"
    organisme: Microsoft
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://learn.microsoft.com/en-us/mem/intune/apps/app-protection-policy
  - titre: "What is an Android Work Profile?"
    organisme: Google
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://support.google.com/work/android/answer/6191949?hl=en
  - titre: "User Enrollment and device management"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/user-enrollment-and-mdm-dep23db2037d/web
  - titre: "About Apple device supervision"
    organisme: Apple
    version: "page du 2026-09-17"
    date: 2026-09-17
    url: https://support.apple.com/guide/deployment/about-device-supervision-dep1d89f0bff/web
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Téléphone personnel au travail (BYOD)

## L'essentiel en 3 lignes
- Utiliser son téléphone personnel pour le travail (**BYOD**) mêle deux droits : l'employeur doit protéger **ses** données, et ne peut pas regarder **celles** du salarié.
- La solution tient en un mot : **cloisonner**. Un profil ou des applications professionnels, gérés et effaçables, à côté d'un espace privé intouchable.
- L'employeur n'a pas à l'imposer sans alternative, et l'ANSSI déconseille ce mélange. Pour des données sensibles, fournir un téléphone.

## Fonctionnement
### Pourquoi la question est délicate
| Côté employeur | Côté salarié |
|---|---|
| Reste **responsable** des données professionnelles, même sur un appareil qui n'est pas à lui [S1] | A droit au respect de sa vie privée, même au travail |
| Ne maîtrise ni le modèle, ni les mises à jour, ni les applications | Ne veut pas que l'entreprise voie ses photos ou ses messages |
| Doit pouvoir retirer ses données au départ | Ne veut pas perdre les siennes |

### Les sources ne disent pas toutes la même chose
| Source | Position |
|---|---|
| **CERT-FR (ANSSI)**, 2025 | Ne pas utiliser son téléphone personnel pour le travail [S2] |
| **CNIL** | C'est un choix de l'employeur ; s'il l'autorise, l'encadrer [S1] et limiter les données accessibles selon leur sensibilité [S3] |
| **NIST** | Un modèle de déploiement parmi d'autres, avec ses faiblesses propres [S4], et un guide de mise en œuvre complet [S5] |

Les deux premières se concilient : l'avis de l'ANSSI vise les personnes et données sensibles, où il faut le suivre à la lettre. Pour consulter un agenda, un accès cloisonné reste défendable. **Ne rien décider** est la pire option : les salariés configurent alors leur courrier sans aucune protection.

### Trois façons de cloisonner
| Solution | Principe | L'entreprise voit | Convient à |
|---|---|---|---|
| **Navigateur seul** | Rien d'installé, session web | Les connexions à ses services | Usage rare |
| **Applications gérées (MAM)** | Règles dans les applications professionnelles, sans inscrire l'appareil [S6] | L'activité dans ces applications | Courrier, agenda, documents |
| **Profil séparé** | Deuxième espace, chiffré et géré | Le contenu de ce profil | Usage quotidien, applications internes |

#### Le profil professionnel d'Android
```text
┌───────── téléphone du salarié ─────────┐
│  Espace personnel    │  Profil pro 💼  │
│  photos, banque,     │  courrier,      │
│  messages, jeux      │  documents      │
│  invisible pour      │  géré et        │
│  l'entreprise        │  effaçable      │
└──────────────────────┴─────────────────┘
```
Les applications professionnelles portent une mallette. Depuis Android 11, elles n'ont **pas accès aux SMS** de l'espace privé. Le salarié peut **mettre le profil en pause** le soir, et le **supprimer** lui-même : ses données privées restent [S7].

#### L'inscription par l'utilisateur chez Apple
Le salarié ajoute un compte professionnel ; l'appareil range alors ces données à part. L'entreprise ne gère que ses comptes, ses réglages et ses informations, **jamais** le compte personnel, et seul un nombre limité de restrictions lui est ouvert [S8].

À l'inverse, un iPhone **supervisé** l'affiche en haut des réglages : l'organisation « peut surveiller le trafic et localiser cet appareil » [S9]. Ce mode n'a rien à faire sur un téléphone personnel.

### Ce que l'employeur peut et ne peut pas faire

**Légende** : ✅ permis · ⚠️ sous condition · ⛔ interdit

| Action | Appareil personnel | Fondement |
|---|---|---|
| Exiger un code, le chiffrement, des mises à jour | ✅ Oui, comme **condition d'accès** | Mesures de sécurité élémentaires [S1] |
| Effacer à distance la partie professionnelle | ⚠️ Oui, si prévu et annoncé | CNIL [S1] |
| Effacer **tout** le téléphone | ⛔ **Non** | CNIL [S1] |
| Consulter photos, agenda, contacts, navigation | ⛔ **Non** | CNIL [S1] |
| Interdire d'installer des applications privées | ⛔ **Non** | Entrave à l'usage privé [S1] [S3] |
| Interdire l'accès si le système est modifié | ✅ Oui | L'accès est refusé, l'appareil reste libre |

La nuance est toujours la même : l'employeur règle **l'accès à ses données**, pas la vie de l'appareil.

La CNIL rappelle les textes : restrictions justifiées et proportionnées (Code du travail, **L.1121-1**), information préalable du salarié (**L.1222-4**), consultation du comité social et économique (**L.2312-38**) [S1].

## Risques et attaques
| Risque | Exemple | Parade |
|---|---|---|
| Appareil jamais mis à jour | Modèle de cinq ans, hors suivi | Âge maximal du correctif, sinon accès refusé |
| Application privée malveillante | Cheval de Troie qui lit l'écran | Profil séparé, contrôle d'intégrité |
| Téléphone partagé | Un enfant joue, un proche lit | Code propre au profil professionnel |
| Fuite ordinaire | Pièce jointe copiée dans une messagerie privée | Copie bloquée du professionnel vers le privé |
| Sauvegarde automatique | Documents envoyés dans un nuage personnel | Exclusion des données gérées |
| Départ conflictuel | Le salarié garde tout | Effacement sélectif, révocation des sessions |
| Perte non signalée | Le salarié craint pour ses photos | Procédure écrite : « nous n'effaçons que le professionnel » |

Le cloisonnement **ne résiste pas à tout**. Si le système lui-même est compromis, par un logiciel espion ou un appareil modifié, le profil l'est aussi. D'où le contrôle d'intégrité, et le refus du BYOD pour les fonctions sensibles.

Le CERT-FR relève d'ailleurs que les téléphones compromis qu'il a traités étaient surtout des appareils **personnels** de responsables [S2].

### Le groupe de messagerie privée
C'est le BYOD que personne n'a décidé : une équipe s'organise dans une messagerie grand public. Clients, plannings et photos de documents sortent alors du contrôle de l'entreprise, et y restent après chaque départ. L'interdire ne suffit pas : il faut proposer un outil aussi simple.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Décider : interdire, ou autoriser sous conditions écrites | Essentiel | Avis | WerbSavoir |
| Soumettre l'usage à une autorisation préalable | Essentiel | Recommandation | CNIL [S1] |
| Inscrire responsabilités et précautions dans la charte | Essentiel | Recommandation | CNIL, guide 2024 [S3] |
| Limiter les données accessibles selon leur criticité | Essentiel | Recommandation | CNIL, guide 2024 [S3] |
| Informer les salariés, consulter le comité social et économique | Essentiel | Norme | Code du travail, rappelé par la CNIL [S1] |
| Ne pas accéder aux éléments privés | Essentiel | Recommandation | CNIL, fondée sur le Code du travail [S1] |
| Cloisonner la partie professionnelle | Renforcé | Recommandation | CNIL [S1] |
| Authentification robuste et flux chiffrés | Renforcé | Recommandation | CNIL [S1] |
| Procédure de perte avec effacement du seul professionnel | Renforcé | Recommandation | CNIL [S1] |
| Proposer un téléphone professionnel à qui refuse | Renforcé | Avis | WerbSavoir |
| Pas de téléphone personnel pour les fonctions sensibles | Élevé | Recommandation | CERT-FR [S2] |

### Trame de charte
1. **Qui** est autorisé, pour quels services, et comment le demander.
2. **Conditions** : version minimale, code, mises à jour, pas de système modifié.
3. **Ce que l'entreprise voit** : modèle, version, état de conformité, applications **professionnelles**.
4. **Ce qu'elle ne voit pas** : messages, photos, navigation, applications privées, position.
5. **Ce qu'elle peut faire** : retirer la partie professionnelle. Dans quels cas, et qui décide.
6. **Ce que le salarié doit faire** : signaler une perte aussitôt, à quel numéro, même la nuit.
7. **Frais** : qui paie l'abonnement, la casse, le remplacement.
8. **Fin** : départ, retrait volontaire, délai.
9. **Droit à la déconnexion** : profil en pause hors du temps de travail.

Une charte n'a de valeur que si ses engagements sont **vrais dans l'outil**. Le point 4 se vérifie en regardant la console du MDM, idéalement avec un représentant du personnel. Faire relire le texte par un juriste.

### Côté salarié
Avant d'accepter : lire l'écran d'inscription, qui énumère ce que l'entreprise pourra faire. S'il annonce l'effacement complet ou la localisation, demander pourquoi. Après : vérifier que la mallette est là, et que le profil se met en pause.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement : politique fictive, conteneur sans réseau.

**But** : relire une politique BYOD sous trois angles à la fois : sécurité, vie privée, droit.

La première version ressemble à ce que l'on trouve quand on applique aux téléphones privés les réglages des téléphones de l'entreprise :
```json
{"usage": "téléphones personnels", "inscription": "gestion_complete",
 "effacement": "appareil", "inventaire_applications": "toutes", "geolocalisation": "permanente",
 "copier_coller_vers_perso": true, "sauvegarde_pro_vers_nuage_perso": true, "code_minimum": 6, "chiffrement_exige": true,
 "integrite_verifiee": true, "correctif_max_jours": 0, "charte_signee": false, "information_salaries": true, "avis_cse": false,
 "solution_de_rechange": false, "acces": ["messagerie", "agenda", "partage_fichiers_complet"]}
```
```python
# byod.py politique.json : relit une politique « téléphone personnel » côté sécurité ET côté vie privée
import json, sys
p = json.load(open(sys.argv[1], encoding="utf-8"))
REGLES = [ # (domaine, condition d'alerte, message)
 ("VIE PRIVÉE", p["effacement"] == "appareil", "effacement complet : interdit, se limiter à la partie professionnelle"),
 ("VIE PRIVÉE", p["inventaire_applications"] == "toutes", "liste des applications privées visible : la limiter au profil professionnel"),
 ("VIE PRIVÉE", p["geolocalisation"] != "aucune", "géolocalisation d'un appareil personnel : à supprimer"),
 ("VIE PRIVÉE", p["inscription"] == "gestion_complete", "gestion complète d'un appareil personnel : utiliser un profil séparé"),
 ("SÉCURITÉ", p["copier_coller_vers_perso"], "copie possible du professionnel vers le personnel"),
 ("SÉCURITÉ", p["sauvegarde_pro_vers_nuage_perso"], "données professionnelles sauvegardées dans un nuage privé"),
 ("SÉCURITÉ", p["code_minimum"] < 6, "code trop court"),
 ("SÉCURITÉ", not p["chiffrement_exige"], "chiffrement non exigé"),
 ("SÉCURITÉ", not p["integrite_verifiee"], "système modifié non détecté"),
 ("SÉCURITÉ", not 0 < p["correctif_max_jours"] <= 90, "aucun âge limite pour les correctifs"),
 ("SÉCURITÉ", "partage_fichiers_complet" in p["acces"], "accès à tous les partages : se limiter au nécessaire"),
 ("DROIT", not p["charte_signee"], "pas de charte ni d'autorisation préalable"),
 ("DROIT", not p["information_salaries"], "salariés non informés"),
 ("DROIT", not p["avis_cse"], "comité social et économique non consulté"),
 ("DROIT", not p["solution_de_rechange"], "aucun moyen professionnel proposé à celui qui refuse")]
t = [(d, m) for d, c, m in REGLES if c]
print(f"{len(t)} point(s) à revoir sur {len(REGLES)}"); print("\n".join(f"  {d:11} {m}" for d, m in t))
```
Lancement : `python byod.py politique.json`, puis la version corrigée `politique_v2.json`
```text
11 point(s) à revoir sur 15
  VIE PRIVÉE  effacement complet : interdit, se limiter à la partie professionnelle
  VIE PRIVÉE  liste des applications privées visible : la limiter au profil professionnel
  VIE PRIVÉE  géolocalisation d'un appareil personnel : à supprimer
  VIE PRIVÉE  gestion complète d'un appareil personnel : utiliser un profil séparé
  SÉCURITÉ    copie possible du professionnel vers le personnel
  SÉCURITÉ    données professionnelles sauvegardées dans un nuage privé
  SÉCURITÉ    aucun âge limite pour les correctifs
  SÉCURITÉ    accès à tous les partages : se limiter au nécessaire
  DROIT       pas de charte ni d'autorisation préalable
  DROIT       comité social et économique non consulté
  DROIT       aucun moyen professionnel proposé à celui qui refuse
0 point(s) à revoir sur 15
```
Version corrigée :
```json
{
 "usage": "téléphones personnels",
 "inscription": "profil_professionnel",
 "effacement": "profil",
 "inventaire_applications": "profil",
 "geolocalisation": "aucune",
 "copier_coller_vers_perso": false,
 "sauvegarde_pro_vers_nuage_perso": false,
 "code_minimum": 6,
 "chiffrement_exige": true,
 "integrite_verifiee": true,
 "correctif_max_jours": 60,
 "charte_signee": true,
 "information_salaries": true,
 "avis_cse": true,
 "solution_de_rechange": true,
 "acces": [
  "messagerie",
  "agenda"
 ]
}
```
**À retenir**
- La politique fautive est **à la fois** trop intrusive et peu sûre : elle localise en permanence, mais accepte un téléphone jamais mis à jour. Surveiller n'est pas protéger.
- Presque toutes les corrections de vie privée se résument à un choix : le **profil séparé**.
- « 0 point à revoir » veut dire que ces quinze questions ont une réponse, pas que le projet est conforme. Le script ne remplace ni l'avis d'un juriste ni celui du délégué à la protection des données.

**Limite** : aucun profil professionnel n'a été créé sur un vrai téléphone pour cette fiche.

## Fiches liées
- [[Gerer_une_flotte_MDM]]
- [[Telephone_perdu_vole_ou_espionne]]
- [[Securite_d_Android]]
- [[Securite_d_iOS_et_iPadOS]]
- [[Fuite_de_donnees]]

## Sources
- [S1] *BYOD : quelles sont les bonnes pratiques ?*, CNIL, version consultée le 2026-12-27, 2026-12-27 — https://www.cnil.fr/fr/byod-quelles-sont-les-bonnes-pratiques
- [S2] *Mobile Devices Threat Landscape since 2015*, ANSSI / CERT-FR, version CERTFR-2025-CTI-013, 2025-11-26 — https://www.cert.ssi.gouv.fr/uploads/CERTFR-2025-CTI-013.pdf
- [S3] *Guide de la sécurité des données personnelles, fiche 7*, CNIL, version édition 2024, 2024-03 — https://www.cnil.fr/sites/default/files/2024-03/cnil_guide_securite_personnelle_2024.pdf
- [S4] *SP 800-124 Rev. 2 - Guidelines for Managing the Security of Mobile Devices in the Enterprise*, NIST, version Rev. 2, 2023-05 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-124r2.pdf
- [S5] *SP 1800-22 - Mobile Device Security: Bring Your Own Device (BYOD)*, NIST, version version finale, 2023-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.1800-22.pdf
- [S6] *App protection policies overview*, Microsoft, version consultée le 2026-12-27, 2026-12-27 — https://learn.microsoft.com/en-us/mem/intune/apps/app-protection-policy
- [S7] *What is an Android Work Profile?*, Google, version consultée le 2026-12-27, 2026-12-27 — https://support.google.com/work/android/answer/6191949?hl=en
- [S8] *User Enrollment and device management*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/user-enrollment-and-mdm-dep23db2037d/web
- [S9] *About Apple device supervision*, Apple, version page du 2026-09-17, 2026-09-17 — https://support.apple.com/guide/deployment/about-device-supervision-dep1d89f0bff/web
