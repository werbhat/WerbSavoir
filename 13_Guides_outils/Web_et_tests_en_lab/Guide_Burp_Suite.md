---
id: SAV-13-025
titre: "Burp Suite - guide et aide-mémoire"
domaine: 13_Guides_outils
sous_domaine: Web_et_tests_en_lab
niveau: Renforcé
public: technicien
statut: À vérifier
version: 0.9
date_verification: 2026-12-26
sources:
  - titre: "Burp Suite - Intercepting HTTP traffic with Burp Proxy"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/burp/documentation/desktop/getting-started/intercepting-http-traffic
  - titre: "Burp Suite tools"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/burp/documentation/desktop/tools
  - titre: "Burp Suite - Setting the target scope"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/burp/documentation/desktop/getting-started/setting-target-scope
  - titre: "Burp Suite - Installing Burp's CA certificate"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/burp/documentation/desktop/external-browser-config/certificate
  - titre: "Burp Suite - Burp Proxy"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-23
    url: https://portswigger.net/burp/documentation/desktop/tools/proxy
  - titre: "Burp Suite Release Notes"
    organisme: PortSwigger
    version: "2026.12.4"
    date: 2026-12-26
    url: https://portswigger.net/burp/releases
  - titre: "Web Security Academy"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/web-security
  - titre: "Burp Suite Community Edition - téléchargement"
    organisme: PortSwigger
    version: "page consultée"
    date: 2026-12-26
    url: https://portswigger.net/burp/communitydownload
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Burp Suite : guide et aide-mémoire

## L'essentiel en 3 lignes
- Burp Suite se place **entre le navigateur et le site** pour lire et modifier chaque requête web.
- L'édition *Community* est gratuite ; le balayage automatique est réservé à l'édition *Professional* [S2].
- À employer sur **votre** application, avec accord écrit, jamais en production au début.

## Fonctionnement
> **Cadre légal, à lire avant tout.** Cet outil s'emploie seulement en **laboratoire isolé**, ou sur un système pour lequel vous avez une **autorisation écrite** : périmètre, dates, contacts. Accéder ou se maintenir sans droit dans un système est puni par le Code pénal, articles 323-1 et suivants : voir [[Cadre_legal_et_autorisations]].


### Principe
```text
Navigateur ──► Burp Proxy (127.0.0.1:8080) ──► Application de test
                   │
                   ├─ HTTP history : tout ce qui est passé
                   ├─ Repeater : rejouer une requête, modifiée
                   └─ Decoder, Comparer : comprendre les données
```

### Éditions

**Légende** : ✅ oui · ⚠️ en partie ou sous condition · ❌ non

| Fonction [S2] [S8] | Community | Professional |
|---|---|---|
| *Proxy*, *Repeater*, *Decoder*, *Comparer*, *Sequencer*, *Logger* | ✅ Oui | ✅ Oui |
| *Scanner* : balayage automatique | ❌ Non | ✅ Oui |
| *Collaborator* | ❌ Non | ✅ Oui |
| *Intruder* | ⚠️ Démonstration [S8] | ✅ Complet |
| *Search* | ❌ Non [S8] | ✅ Oui |
| Fichiers de projet, pour enregistrer son travail | ❌ Non [S8] | ✅ Oui |

Dernière version vue : 2026.12.4 [S6]. Sans fichier de projet, tout est **perdu à la fermeture** : exporter ses notes.

### Les outils
| Outil [S2] | Usage défensif |
|---|---|
| *Proxy* | Voir ce que l'application envoie vraiment |
| *Repeater* | Rejouer une requête en changeant un champ |
| *Decoder* | Lire Base64, URL, jetons JWT |
| *Comparer* | Trouver la différence entre deux réponses |
| *Sequencer* | Mesurer le hasard des jetons de session |
| *Logger* | Trafic produit par Burp lui-même |

## Aide-mémoire
### Démarrer proprement
1. *Temporary project*, réglages par défaut.
2. *Proxy › Intercept › Open Browser* : navigateur intégré, **déjà configuré** [S1].
3. Visiter l'application de test.
4. *Target › Site map* : clic droit sur la cible, *Add to scope*, puis **Yes** pour exclure le reste [S3].
5. *HTTP history* : filtre *Show only in-scope items* [S3].

L'étape 4 est la plus importante : sans périmètre, on risque de toucher des **sites tiers** appelés par la page.

### Intercepter
| Action [S1] | Où |
|---|---|
| Arrêter chaque requête | *Intercept on* |
| Laisser partir | *Forward* |
| Abandonner | *Drop* |
| Laisser passer, en gardant l'historique | *Intercept off* |

Le site « ne répond plus » ? L'interception est restée active : neuf fois sur dix, c'est cela.

### Raccourcis
| Raccourci | Effet |
|---|---|
| `Ctrl+R` | Envoyer vers *Repeater* |
| `Ctrl+Maj+R` | Aller à *Repeater* |
| `Ctrl+Espace` | Envoyer la requête, dans *Repeater* |
| `Ctrl+U` | Encoder la sélection pour une URL |
| `Ctrl+Maj+B` | Décoder la sélection Base64 |

Ces raccourcis se règlent dans *Settings* : les contrôler dans votre version.

### Navigateur externe et certificat
Pour lire le HTTPS, Burp présente **son propre certificat**, signé par une autorité créée au premier lancement [S4]. Avec le navigateur intégré, rien à installer. Sinon : ouvrir `http://burpsuite`, récupérer le certificat, l'importer [S4].

**Danger** : qui possède la clé privée de cette autorité peut intercepter vos connexions HTTPS [S4]. Employer un **profil de navigateur réservé** aux tests et retirer le certificat à la fin. Ne jamais l'installer sur un poste d'usage courant.

### Contrôles à faire sur votre application
| Contrôle | Geste dans *Repeater* | Résultat attendu |
|---|---|---|
| Cloisonnement entre comptes | Demander l'objet du compte B avec la session du compte A | Refus 403 ou 404 |
| Page d'administration | Demander l'adresse avec un compte ordinaire | Refus |
| Page protégée sans session | Retirer le cookie | Renvoi vers la connexion |
| Session après déconnexion | Rejouer une ancienne requête | Refus |
| Contrôle côté serveur | Envoyer une valeur que le formulaire interdit | Erreur propre |
| Cookies | Lire `Set-Cookie` | `Secure`, `HttpOnly`, `SameSite` |
| En-têtes | Lire la réponse | CSP, `nosniff`, pas de version affichée |
| Messages d'erreur | Envoyer un champ vide | Aucun détail technique |

Les deux premières lignes touchent le **contrôle d'accès**, défaut que les outils automatiques voient mal, car ils ignorent qui a le droit de quoi. C'est là que Burp est le plus utile. Voir [[OWASP_Top_10]].

### Lire un jeton JWT
1. Copier le jeton dans *Decoder*, *Smart decode*.
2. Trois parties séparées par des points : en-tête, contenu, signature.
3. Vérifier l'algorithme, la date d'expiration `exp`, l'absence de donnée sensible : le contenu est **lisible par tous**.

### Consigner un constat
| Champ | Exemple |
|---|---|
| Titre | Un client lit la facture d'un autre |
| Requête et réponse | Copie, **jetons masqués** |
| Conséquence | Fuite de données personnelles |
| Correction | Vérifier le propriétaire côté serveur, à chaque requête |
| Test de non-régression | Ajouté à la suite automatique |

## Risques et attaques
| Risque | Effet | Parade |
|---|---|---|
| Cible hors autorisation | Infraction pénale | Périmètre écrit **et** réglé dans l'outil |
| Test en production | Données modifiées, arrêt | Environnement de test ; l'éditeur le conseille aussi [S5] |
| Autorité de certification laissée en place | Interception possible | Profil dédié, retrait |
| Captures partagées | Cookies et mots de passe dans les requêtes | Masquer, chiffrer |
| Extensions tierces | Code non contrôlé | Source connue, minimum nécessaire |

**Côté défenseur** : l'interception par le client est **toujours possible**. Ni un champ caché, ni un contrôle JavaScript, ni HTTPS n'empêchent l'utilisateur de modifier sa propre requête. Toute règle se vérifie sur le serveur.

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Autorisation écrite et périmètre réglé dans l'outil avant tout test | Essentiel | Avis | — |
| Tests sur un environnement hors production | Essentiel | Recommandation | [S5] |
| Certificat de Burp limité à un profil dédié, puis retiré | Essentiel | Avis | [S4] |
| Contrôle d'accès vérifié à la main entre deux comptes, à chaque version importante | Renforcé | Avis | — |
| Captures chiffrées, jetons masqués dans les rapports | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir.*

## Exercice pratique en lab isolé
> **Cadre légal, à lire avant tout.** Cet outil s'emploie seulement en **laboratoire isolé**, ou sur un système pour lequel vous avez une **autorisation écrite** : périmètre, dates, contacts. Accéder ou se maintenir sans droit dans un système est puni par le Code pénal, articles 323-1 et suivants : voir [[Cadre_legal_et_autorisations]].

**À VÉRIFIER : exercice non exécuté** (conditions d'utilisation de l'éditeur à accepter soi-même). Il est écrit d'après la documentation citée.

Cible : le site de test `site.py` du [[Guide_OWASP_ZAP]], sur votre machine, à l'adresse `127.0.0.1:8000`.

1. Lancer `python3 site.py`, puis Burp et son navigateur intégré.
2. Ouvrir `http://127.0.0.1:8000`, ajouter la cible au périmètre.
3. Dans *HTTP history*, lire la réponse : version du serveur, cookie, en-têtes absents.
4. Envoyer la requête `GET /` vers *Repeater*, retirer le cookie, renvoyer.
5. Relancer le site avec `python3 site.py corrige` et comparer les deux réponses dans *Comparer*.

**Questions**
1. Quels en-têtes sont apparus à l'étape 5 ?
2. Pourquoi un contrôle fait seulement en JavaScript ne protège-t-il rien ?

*Réponses attendues :* 1. CSP, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, etc. 2. La requête se modifie après le navigateur.

Pour progresser légalement : la *Web Security Academy* de PortSwigger, gratuite, fournit des laboratoires prévus pour cela {BU7}.

## Fiches liées
- [[Cadre_legal_et_autorisations]]
- [[OWASP_Top_10]]
- [[OWASP_API_Security_Top_10]]
- [[Guide_OWASP_ZAP]]
- [[Catalogue_Pentest_web_et_vulnerabilites]]

## Sources
- [S1] *Burp Suite - Intercepting HTTP traffic with Burp Proxy*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/burp/documentation/desktop/getting-started/intercepting-http-traffic
- [S2] *Burp Suite tools*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/burp/documentation/desktop/tools
- [S3] *Burp Suite - Setting the target scope*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/burp/documentation/desktop/getting-started/setting-target-scope
- [S4] *Burp Suite - Installing Burp's CA certificate*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/burp/documentation/desktop/external-browser-config/certificate
- [S5] *Burp Suite - Burp Proxy*, PortSwigger, version page consultée, 2026-12-23 — https://portswigger.net/burp/documentation/desktop/tools/proxy
- [S6] *Burp Suite Release Notes*, PortSwigger, version 2026.12.4, 2026-12-26 — https://portswigger.net/burp/releases
- [S7] *Web Security Academy*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/web-security
- [S8] *Burp Suite Community Edition - téléchargement*, PortSwigger, version page consultée, 2026-12-26 — https://portswigger.net/burp/communitydownload
