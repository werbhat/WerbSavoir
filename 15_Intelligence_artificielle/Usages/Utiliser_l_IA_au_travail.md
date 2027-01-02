---
id: SAV-15-005
titre: Utiliser l'IA au travail - données, règles, loi
domaine: 15_Intelligence_artificielle
sous_domaine: Usages
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Règlement (UE) 2024/1689, article 4 - maîtrise de l'IA"
    organisme: Future of Life Institute (texte officiel du règlement)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://artificialintelligenceact.eu/fr/article/4/
  - titre: "Synthèse de la menace sur l'IA générative (CERTFR-2026-CTI-001)"
    organisme: CERT-FR (ANSSI)
    version: "CERTFR-2026-CTI-001"
    date: 2026-02-04
    url: https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-001.pdf
  - titre: "Les questions-réponses de la CNIL sur l'utilisation d'un système d'IA générative"
    organisme: CNIL
    version: "page du 2024-07-18"
    date: 2024-07-18
    url: https://www.cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative
  - titre: "Législation sur l'IA (cadre réglementaire)"
    organisme: Commission européenne
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://digital-strategy.ec.europa.eu/fr/policies/regulatory-framework-ai
  - titre: "Règlement (UE) 2024/1689, article 111 - systèmes déjà mis sur le marché"
    organisme: Future of Life Institute (texte officiel du règlement)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://artificialintelligenceact.eu/fr/article/111/
  - titre: "Règlement (UE) 2024/1689, article 50 - obligations de transparence"
    organisme: Future of Life Institute (texte officiel du règlement)
    version: "consultée le 2026-12-27"
    date: 2026-12-27
    url: https://artificialintelligenceact.eu/fr/article/50/
  - titre: "Recommandations de sécurité pour un système d'IA générative (ANSSI-PA-102)"
    organisme: ANSSI
    version: "1.0"
    date: 2024-04-29
    url: https://messervices.cyber.gouv.fr/documents-guides/Recommandations_de_s%C3%A9curit%C3%A9_pour_un_syst%C3%A8me_d_IA_g%C3%A9n%C3%A9rative.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Utiliser l'IA au travail : données, règles, loi

## L'essentiel en 3 lignes
- Ce que vous écrivez dans un service d'IA en ligne **sort de l'entreprise**. Pas de données personnelles, confidentielles ni de mots de passe dans un outil grand public.
- Une réponse d'IA est un **brouillon** : la personne qui l'utilise la vérifie, et en reste responsable.
- L'employeur doit fixer des règles claires, proposer un outil autorisé et **former** : le règlement européen sur l'IA l'y oblige déjà pour la formation [S1].

## Fonctionnement
### Que devient ce que j'écris ?
| Étape | Question à poser |
|---|---|
| Envoi | Vers quel pays, quelle société, quels sous-traitants ? |
| Conservation | Combien de temps ? Puis-je effacer l'historique ? |
| Réutilisation | Mes textes servent-ils à améliorer le modèle ? |
| Lecture | Des personnes peuvent-elles relire les échanges ? |
| Partage | Le lien de partage est-il public ? |
| Compte | Est-il protégé par une double authentification ? |

Les réponses diffèrent entre l'offre gratuite et l'offre professionnelle **du même service**. Elles changent aussi avec le temps : relisez les conditions chaque année.

Un compte volé donne accès à tout l'historique. Le CERT-FR rappelle que plus de 100 000 comptes ChatGPT ont été compromis entre 2022 et 2023, et que des salariés d'une grande entreprise avaient livré des informations sensibles en utilisant l'outil [S2].

### Le feu tricolore des données

**Légende** : ✅ permis · ⚠️ sous condition · ⛔ interdit

| | Exemples | Outil grand public | Outil autorisé par l'entreprise |
|---|---|---|---|
| **Vert** | Texte déjà public, question générale, exemple inventé | ✅ Oui | ✅ Oui |
| **Orange** | Courriel interne, procédure, code sans secret, données retirées de tout nom | ⛔ Non | ⚠️ Oui, selon la règle interne |
| **Rouge** | Données de clients ou de salariés, santé, contrats, secrets, mots de passe, plans, failles | ⛔ **Jamais** | ⚠️ Seulement si cet outil a été validé **pour ces données** |

Retirer le nom ne suffit pas toujours. « Le client de la rue des Lilas qui a eu un accident en mars » reste reconnaissable.

### Bien l'utiliser
1. **Préparer** : retirer ce qui n'est pas utile à la question.
2. **Demander** : dire le but, le public, la forme voulue ; demander les sources.
3. **Vérifier** : ouvrir les sources, refaire les calculs, faire relire par une personne compétente.
4. **Reprendre** : corriger, réécrire. Signaler l'usage de l'IA quand la règle ou la loi le demande.

| Usage | Risque | Avis |
|---|---|---|
| Reformuler un texte public, chercher des idées | Faible | Bon usage |
| Résumer un document interne | Fuite, oubli d'un point important | Outil autorisé, relecture |
| Traduire un contrat | Contresens | Relecture par une personne qualifiée |
| Écrire du code | Faille, dépendance inventée | Revue et tests |
| Répondre à un client | Information fausse, engagement de l'entreprise | Relecture avant envoi |
| Trier des candidatures, noter des salariés | Discrimination, **usage à haut risque** au sens du règlement | Ne pas le faire sans étude juridique |
| Décider à la place d'une personne | Responsabilité, droits des personnes | À exclure |

### Les pièges à connaître
- **Invention** : références, chiffres et citations peuvent être faux et bien écrits.
- **Biais d'automatisation** : plus l'outil a souvent raison, moins on vérifie. La CNIL demande d'alerter les utilisateurs sur cette perte de vigilance [S3].
- **Compte personnel** : l'entreprise n'a plus aucun contrôle sur ses données.
- **Extension de navigateur « IA »** : elle peut lire toutes les pages ouvertes.
- **Transcription de réunion** : elle enregistre des personnes qui n'ont rien demandé.
- **Document reçu** : il peut contenir un texte caché qui influence le résumé. Voir [[Injection_d_instructions]].

## Risques et attaques
### L'IA cachée
Quand aucun outil n'est proposé, les gens utilisent le leur. Interdire sans solution déplace le problème : l'usage continue, sans que personne ne le voie. On le réduit en trois temps (avis) : **mesurer** (journaux du proxy, sondage sans sanction), **proposer** un outil autorisé, **expliquer** les règles.

### Fraudes qui utilisent l'IA
| Fraude | Signe | Réflexe |
|---|---|---|
| Voix clonée d'un dirigeant | Urgence, secret, virement | Rappeler au numéro **connu**, mot de passe oral convenu |
| Visioconférence truquée | Demande inhabituelle | Vérifier par un autre canal |
| Hameçonnage sans faute | Bien écrit, personnalisé | Regarder l'adresse et la demande, pas l'orthographe |
| Faux candidat ou faux fournisseur | Profil parfait, peu de traces | Vérification d'identité |

Une règle suffit pour l'argent : **aucun virement ni changement de coordonnées bancaires sur un simple appel ou message**. Voir [[Hameconnage_traiter_un_signalement]].

### Le cadre légal
#### Règlement européen sur l'IA (UE) 2024/1689
Il classe les systèmes selon le risque. Il a été **modifié en 2026** par un règlement de simplification, dit « omnibus sur l'IA », en vigueur depuis le 27/07/2026 [S4]. Beaucoup de documents trouvés en ligne donnent encore l'ancien calendrier.

| Niveau | Exemples | Règle |
|---|---|---|
| Inacceptable | Notation sociale, reconnaissance des émotions **au travail** et à l'école (sauf raison médicale ou de sécurité), manipulation, exploitation des vulnérabilités | **Interdit** |
| Élevé | Tri de CV, gestion des travailleurs, examens, crédit, infrastructures critiques | Obligations strictes |
| Transparence | Robots de conversation, hypertrucages | Informer les personnes |
| Minimal | Filtre anti-spam, jeux | Pas de règle nouvelle |

| Date | Ce qui s'applique |
|---|---|
| 02/02/2025 | Huit premières pratiques interdites ; maîtrise de l'IA par le personnel (article 4) |
| 02/08/2025 | Règles pour les modèles d'IA à usage général |
| 02/08/2026 | Application générale, dont la transparence (article 50) |
| 02/12/2026 | Fin du délai de marquage pour les IA génératives antérieures à août 2026 [S5] ; neuvième interdiction : contenus intimes générés sans consentement et contenus d'abus sexuels sur enfants |
| 02/12/2027 | Systèmes à haut risque des domaines sensibles (annexe III) : emploi, éducation, biométrie… |
| 02/08/2028 | Haut risque intégré à des produits réglementés (annexe I) |

Dates de la Commission européenne, page consultée le 27/12/2026 [S4].

**Former le personnel (article 4).** Fournisseurs et utilisateurs professionnels prennent des mesures pour développer la maîtrise de l'IA par leur personnel, selon ses connaissances et le contexte. La version modifiée précise qu'il n'y a pas à **garantir un niveau** pour chaque personne [S1]. Gardez une trace : date, public, contenu.

**Être transparent (article 50)** [S6] :
- une personne qui échange avec un robot doit en être informée, sauf si c'est évident ;
- l'organisation qui publie un hypertrucage (image, son, vidéo) doit indiquer qu'il est artificiel ;
- même règle pour un texte d'intérêt public publié pour informer, sauf s'il a été relu et qu'une personne en porte la responsabilité éditoriale. Des exceptions existent : lire l'article.

Les **fournisseurs** d'IA générative doivent en plus marquer les contenus produits dans un format lisible par une machine. Ceux dont le système était déjà sur le marché avant le 02/08/2026 avaient jusqu'au 02/12/2026 pour se conformer [S5].

#### RGPD
Le règlement sur l'IA ne remplace pas le RGPD. Dès que des données personnelles sont saisies ou produites, il faut un but, une base légale, une information des personnes, une durée. L'organisme qui déploie l'outil reste responsable, et doit encadrer le fournisseur par un contrat. La CNIL conseille d'associer le délégué à la protection des données [S3].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Prendre des mesures pour former le personnel à l'IA | Essentiel | Norme | [S1] |
| Informer les personnes qui échangent avec un robot | Essentiel | Norme | [S6] |
| Ne pas utiliser d'IA pour déduire les émotions des salariés | Essentiel | Norme | [S4] |
| Proscrire les outils d'IA ouverts au public pour des données sensibles (R34) | Essentiel | Recommandation | [S7] |
| Encadrer l'usage par une charte : usages permis, usages interdits | Essentiel | Recommandation | [S3] |
| Faire vérifier les réponses par la personne qui les utilise | Essentiel | Recommandation | [S3] |
| Préférer un hébergement sur site pour les données personnelles ou stratégiques | Renforcé | Recommandation | [S3] |
| Refuser la réutilisation des données par le fournisseur | Essentiel | Recommandation | [S3] |
| Contrôler le code produit par l'IA (R30) | Essentiel | Recommandation | [S7] |
| Comptes professionnels, authentification unique et double facteur | Essentiel | Avis | WerbSavoir |
| Filtrer les données sensibles avant l'envoi | Renforcé | Avis | WerbSavoir |

La CNIL note une exception logique : si l'outil fonctionne entièrement chez vous, sans réutilisation par un tiers, ces interdictions de saisie ne sont pas toutes nécessaires [S3]. Les droits d'accès internes, eux, restent dus.

### Une charte en dix lignes (modèle)
1. L'outil autorisé est : …
2. Je l'utilise avec mon compte professionnel, jamais avec un compte personnel.
3. Je n'y mets ni donnée de client ou de collègue, ni secret, ni mot de passe, ni document marqué confidentiel.
4. Je retire ce qui n'est pas utile à ma question.
5. Je vérifie avant d'utiliser. Ce que je signe, je l'assume.
6. Je n'utilise pas l'IA pour évaluer ou sélectionner des personnes.
7. J'indique l'usage de l'IA quand : …
8. Je n'installe pas d'extension ou d'assistant sans accord.
9. Je ne transcris une réunion qu'avec l'accord des participants.
10. En cas d'erreur, je préviens tout de suite : … Une erreur signalée n'est pas sanctionnée.

Faites-la relire par le délégué à la protection des données et les représentants du personnel.

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, d'après ceux du guide cité quand il en donne.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Données fictives. Aucun texte n'est envoyé : le programme montre ce qui **partirait**.

Ce filtre se place entre l'utilisateur et le service d'IA. Il bloque les secrets, remplace les données personnelles par des étiquettes, puis les remet dans la réponse. Créez `lab/filtre.py` :

```python
import re

REGLES = {  # nom : (motif, action, contrôle supplémentaire)
    "CLE":     (r"-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:AKIA|ASIA)[0-9A-Z]{16}\b|\bgh[pousr]_\w{36}\b", "bloquer", None),
    "SECRET":  (r"(?i)\b(?:mot de passe|password|secret|token)\s*[:=]\s*\S+", "bloquer", None),
    "MENTION": (r"(?i)\b(?:diffusion restreinte|secret des affaires|confidentiel)\b", "bloquer", None),
    "IBAN":    (r"\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b", "masquer",
                lambda v: (lambda s: int("".join(str(int(c, 36)) for c in s[4:] + s[:4])) % 97 == 1)(v.replace(" ", ""))),
    "NIR":     (r"\b[12] ?\d{2} ?(?:0[1-9]|1[0-2]) ?\d{2} ?\d{3} ?\d{3} ?\d{2}\b", "masquer",
                lambda v: (lambda s: 97 - int(s[:13]) % 97 == int(s[13:]))(v.replace(" ", ""))),
    "COURRIEL": (r"\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b", "masquer", None),
    "TEL":     (r"(?<!\d)(?:\+33 ?|0)[1-9](?:[ .-]?\d{2}){4}(?!\d)", "masquer", None),
    "IP":      (r"\b(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))(?:\.\d{1,3}){2,3}\b", "masquer", None),
}

def filtrer(texte):
    table, bloque = {}, []
    for nom, (motif, action, controle) in REGLES.items():
        def rempl(m):
            v = m[0]
            if controle and not controle(v): return v
            if action == "bloquer": bloque.append(nom); return v
            for k, w in table.items():
                if w == v: return k
            k = f"[{nom}_{sum(x.startswith('[' + nom) for x in table) + 1}]"; table[k] = v
            return k
        texte = re.sub(motif, rempl, texte)
    return texte, table, bloque

def restaurer(reponse, table):
    for k, v in table.items(): reponse = reponse.replace(k, v)
    return reponse

ESSAIS = ["Reformule : bonjour, je suis Paul Durand (paul.durand@client.example, 06 00 00 00 01), mon IBAN est FR76 3000 6000 0112 3456 7890 189.",
          "Pourquoi 192.168.10.5 ne joint pas 10.0.0.8 ? Copie à paul.durand@client.example",
          "Corrige ce script : password = Hiver2026!",
          "Résume ce compte rendu CONFIDENTIEL du comité.",
          "Le client du 12 rue des Lilas, celui qui a eu un accident en mars, conteste sa facture.",
          "Explique la différence entre TCP et UDP."]
for e in ESSAIS:
    t, table, bloque = filtrer(e)
    print("ENTRÉE :", e); print("  ", "BLOQUÉ : " + ", ".join(sorted(set(bloque))) if bloque else "ENVOYÉ : " + t)
t, table, _ = filtrer(ESSAIS[0])
print("RETOUR :", restaurer("Réponse du modèle : merci d'écrire à [COURRIEL_1] ou d'appeler le [TEL_1].", table))
```

```sh
docker run --rm --network none -v "$PWD/lab:/labo:ro" -w /labo python:3-slim python filtre.py
```

```text
ENTRÉE : Reformule : bonjour, je suis Paul Durand (paul.durand@client.example, 06 00 00 00 01), mon IBAN est FR76 3000 6000 0112 3456 7890 189.
   ENVOYÉ : Reformule : bonjour, je suis Paul Durand ([COURRIEL_1], [TEL_1]), mon IBAN est [IBAN_1].
ENTRÉE : Pourquoi 192.168.10.5 ne joint pas 10.0.0.8 ? Copie à paul.durand@client.example
   ENVOYÉ : Pourquoi [IP_1] ne joint pas [IP_2] ? Copie à [COURRIEL_1]
ENTRÉE : Corrige ce script : password = Hiver2026!
   BLOQUÉ : SECRET
ENTRÉE : Résume ce compte rendu CONFIDENTIEL du comité.
   BLOQUÉ : MENTION
ENTRÉE : Le client du 12 rue des Lilas, celui qui a eu un accident en mars, conteste sa facture.
   ENVOYÉ : Le client du 12 rue des Lilas, celui qui a eu un accident en mars, conteste sa facture.
ENTRÉE : Explique la différence entre TCP et UDP.
   ENVOYÉ : Explique la différence entre TCP et UDP.
RETOUR : Réponse du modèle : merci d'écrire à paul.durand@client.example ou d'appeler le 06 00 00 00 01.
```

### Lire le résultat
- Le numéro IBAN n'est masqué que si sa **clé de contrôle** est juste : cela évite de masquer n'importe quelle suite de chiffres.
- Le nom « Paul Durand » est **passé**. Un motif ne reconnaît pas un nom propre.
- La phrase sur l'accident est passée aussi, alors qu'elle désigne une personne.

Un filtre rattrape les étourderies. Il ne remplace ni la règle, ni le choix de l'outil.

**Questions**
1. Classez en vert, orange ou rouge les trois derniers textes que vous avez soumis à une IA.
2. Que faut-il ajouter au filtre pour votre métier ?
3. Vous recevez un appel de votre directeur, avec sa voix, pour un virement urgent. Quelles sont vos deux premières actions ?

Exercice exécuté le 2026-12-27.

## Fiches liées
- [[Fonctionnement_d_un_LLM]]
- [[Injection_d_instructions]]
- [[Sensibilisation_des_utilisateurs]]
- [[Hameconnage_traiter_un_signalement]]
- [[Fuite_de_donnees]]
- [[Authentification_multifacteur]]

## Sources
- [S1] *Règlement (UE) 2024/1689, article 4 : maîtrise de l'IA*, Future of Life Institute (texte officiel du règlement), version consultée le 2026-12-27, 2026-12-27 — https://artificialintelligenceact.eu/fr/article/4/
- [S2] *Synthèse de la menace sur l'IA générative (CERTFR-2026-CTI-001)*, CERT-FR (ANSSI), version CERTFR-2026-CTI-001, 2026-02-04 — https://www.cert.ssi.gouv.fr/uploads/CERTFR-2026-CTI-001.pdf
- [S3] *Les questions-réponses de la CNIL sur l'utilisation d'un système d'IA générative*, CNIL, version page du 2024-07-18, 2024-07-18 — https://www.cnil.fr/fr/les-questions-reponses-de-la-cnil-sur-lutilisation-dun-systeme-dia-generative
- [S4] *Législation sur l'IA (cadre réglementaire)*, Commission européenne, version consultée le 2026-12-27, 2026-12-27 — https://digital-strategy.ec.europa.eu/fr/policies/regulatory-framework-ai
- [S5] *Règlement (UE) 2024/1689, article 111 : systèmes déjà mis sur le marché*, Future of Life Institute (texte officiel du règlement), version consultée le 2026-12-27, 2026-12-27 — https://artificialintelligenceact.eu/fr/article/111/
- [S6] *Règlement (UE) 2024/1689, article 50 : obligations de transparence*, Future of Life Institute (texte officiel du règlement), version consultée le 2026-12-27, 2026-12-27 — https://artificialintelligenceact.eu/fr/article/50/
- [S7] *Recommandations de sécurité pour un système d'IA générative (ANSSI-PA-102)*, ANSSI, version 1.0, 2024-04-29 — https://messervices.cyber.gouv.fr/documents-guides/Recommandations_de_s%C3%A9curit%C3%A9_pour_un_syst%C3%A8me_d_IA_g%C3%A9n%C3%A9rative.pdf
