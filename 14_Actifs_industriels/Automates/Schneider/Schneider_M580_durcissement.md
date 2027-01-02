---
id: SAV-14-046
titre: Durcir un Modicon M580, pas à pas
domaine: 14_Actifs_industriels
sous_domaine: Automates/Schneider
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-27
sources:
  - titre: "Modicon Controllers Platform, Cybersecurity User Guide (EIO0000001999.15)"
    organisme: Schneider Electric
    version: "07/2026"
    date: 2026-07-01
    url: https://media.distributordatasolutions.com/228/schneider_synd_us_xlsx/b7f0a3ca96226b90a988bc91fa935f71d36be0df.pdf
  - titre: "ICSA-24-331-03 - Schneider Electric Control Expert, Process Expert, and Modicon M340, M580 and M580 Safety PLCs (Update A)"
    organisme: CISA
    version: "Update A"
    date: 2026-05-07
    url: https://www.cisa.gov/news-events/ics-advisories/icsa-24-331-03
  - titre: "ICSA-25-114-01 - Schneider Electric Modicon Controllers (Update A)"
    organisme: CISA
    version: "Update A"
    date: 2026-04-23
    url: https://www.cisa.gov/news-events/ics-advisories/icsa-25-114-01
  - titre: "Modicon M580, Hardware Reference Manual (EIO0000001578.10)"
    organisme: Schneider Electric
    version: "10/2019"
    date: 2019-10-01
    url: https://www.mroelectric.com/static/app/product/pdfs/BMEXBP0602H.pdf
  - titre: "Modicon M580, BMENUA0100 OPC UA Embedded Module"
    organisme: Schneider Electric
    version: "page consultée"
    date: 2026-12-26
    url: https://www.elektrika.lv/att/documents/0/928/472.pdf
  - titre: "Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)"
    organisme: CISA, FBI, NSA et autres
    version: "mise à jour du 2026-07-22"
    date: 2026-04-07
    url: https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
  - titre: "CVE-2017-6034"
    organisme: icscert
    version: "enregistrement CVE"
    date: 2017-06-30
    url: https://cveawg.mitre.org/api/cve/CVE-2017-6034
  - titre: "CVE-2023-6408"
    organisme: schneider
    version: "enregistrement CVE"
    date: 2024-02-14
    url: https://cveawg.mitre.org/api/cve/CVE-2023-6408
  - titre: "La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)"
    organisme: ANSSI
    version: "2.0"
    date: 2025-11-27
    url: https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
  - titre: "Modicon M580, BMENUA0100 OPC UA Embedded Module, Installation and Configuration Guide (PHA83350.07)"
    organisme: Schneider Electric
    version: "07/2026"
    date: 2026-07-01
    url: https://download.se.com/files?p_Doc_Ref=PHA83350&p_enDocType=User+guide
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Durcir un Modicon M580, pas à pas

## L'essentiel en 3 lignes
- **13 étapes**, de la mise à jour à la sûreté, dans l'ordre où les faire.
- Chaque étape se termine par une **preuve** : un réglage non vérifié n'est pas un réglage fait.
- Travailler **hors production**, avec une sauvegarde essayée et un retour en arrière prévu.

## Fonctionnement
Fiche de l'automate : [[Schneider_Modicon_M580]].

### Avant de commencer
| Prérequis | Pourquoi |
|---|---|
| Fenêtre de maintenance | Le processeur **redémarre** |
| Projet source **et** projet lu dans l'automate, comparés | Découvrir une modification inconnue **avant** de l'effacer |
| Accès par **USB** | Une liste d'adresses fausse coupe l'accès réseau |
| Relevé des flux réels, une semaine | Construire la liste d'adresses sans oubli |
| Adresses de la supervision, des consoles, des passerelles | Idem |
| Accord de l'exploitation et de la sûreté | Repli des sorties connu |

Les **noms de menus** ci-dessous viennent d'une procédure de terrain. Ils changent avec la version de Control Expert : se fier au guide de cybersécurité du fabricant [S1] en cas d'écart.

### Étape 1. Mettre à jour le micrologiciel
Version : **SV4.20**, **SV4.21** pour la sûreté [S2], ou plus récente. Le Modbus sur TLS demande **4.60** [S1].

**Prérequis** : Control Expert compatible ; l'avis groupé demande **V16.0** ou plus [S3], et non V15.3 comme dans d'anciennes procédures ; fichier officiel `.ldx`, empreinte contrôlée ; sauvegarde du projet et des tables d'animation.

1. Ouvrir Control Expert, explorateur de projet.
2. Clic droit sur le processeur **BMEP58…**, *Update Firmware*. Selon la version, un outil séparé du fabricant remplace ce menu.
3. Choisir le fichier.
4. Lancer, **ne pas couper l'alimentation**.
5. Redémarrer.
6. **Dans le projet**, changer la version du processeur, reconstruire, recharger.

**Preuve** : version lue dans *Diagnostics*, aucune erreur d'entrées-sorties ni de sûreté.

Pourquoi l'étape 6 ? Sans projet à niveau, l'automate garde l'ancien comportement du protocole.

### Étape 2. Fermer FTP
1. *Device Editor*, sélectionner le processeur, *Services*.
2. Onglet *FTP Server*, *Enable FTP* : **NO**. Dans les versions récentes : onglet **Security**.
3. Recharger la configuration.

**Preuve** : `nmap -sT -p 21 <IP>` répond `closed` ou `filtered`.

### Étape 3. Fermer TFTP
1. Processeur, *Services*, onglet *TFTP* : **NO**.
2. Recharger.

**Exception** : TFTP sert au remplacement automatique d'équipements (FDR). S'il est nécessaire, le limiter au réseau d'équipements par la liste d'adresses.

### Étape 4. Régler la liste d'adresses
1. Processeur, onglet *Security*, *Access Control*.
2. Ajouter les adresses autorisées, **service par service**.
3. Mode : seules les adresses de la liste sont admises (*Allow Listed Only*).
4. Recharger.

**Légende** : ✅ autorisé · ⛔ interdit

| Ligne | Adresse | FTP | TFTP | HTTPS | 502 | EtherNet/IP | SNMP |
|---|---|---|---|---|---|---|---|
| 1 | Console d'ingénierie | ⛔ Non | ⛔ Non | ✅ Oui | ✅ **Oui** | ⛔ Non | ⛔ Non |
| 2 | Supervision | ⛔ Non | ⛔ Non | ⛔ Non | ✅ **Oui** | ⛔ Non | ⛔ Non |
| 3 | Historisation | ⛔ Non | ⛔ Non | ⛔ Non | ✅ **Oui** | ⛔ Non | ⛔ Non |
| 4 | Passerelle industrielle | ⛔ Non | ⛔ Non | ⛔ Non | ✅ **Oui** | ⛔ Non | ⛔ Non |
| 5 | Serveur de surveillance | ⛔ Non | ⛔ Non | ⛔ Non | ⛔ Non | ⛔ Non | ✅ **Oui** |

**Piège** : la **première ligne qui correspond** décide [S1]. Une adresse précise se place donc **au-dessus** de son sous-réseau.

**Preuve** : un essai Modbus depuis une adresse **non** autorisée échoue ; la supervision fonctionne toujours.

**Limite** : une adresse se falsifie, et une adresse autorisée a **tous** les pouvoirs du port 502. L'étape 10 complète.

### Étape 5. Mot de passe d'application
1. *Project*, *Protection* (ou propriétés du projet), activer *Application Password*.
2. Mot de passe **long**, différent de celui du fichier.
3. Le ranger **hors ligne**, dans un coffre, avec deux personnes qui savent où.
4. Recharger.
5. Activer aussi le **chiffrement du fichier** de projet.

**Preuve** : une connexion sans mot de passe est refusée.

### Étape 6. Protéger la mémoire
Des procédures parlent d'un « interrupteur RUN/STOP/LOCK » sur le processeur. Le manuel décrit autre chose : une **entrée logique**, choisie dans le projet, qui interdit le chargement quand elle est active [S4].

1. Choisir une entrée libre ; la déclarer comme entrée de protection dans la configuration du processeur.
2. Y câbler un **contact à clé**, dans l'armoire.
3. Recharger.
4. Même principe pour l'entrée *Run/Stop*, si elle est utilisée.

**Preuve** : clé sur « protégé », un chargement est **refusé**.

### Étape 7. Module BMENUA0100
1. Mettre le **commutateur rotatif** sur ***Advanced*** (nommée *Secured* avant la révision RL 6), avant l'insertion ; c'est la position d'usine [S5].
2. Installer dans le châssis Ethernet ; l'ajouter au projet.
3. Première connexion en **HTTPS** : changer le compte initial.
4. **OPC UA** : politique *Basic256Sha256* ou mieux, **signature et chiffrement**, liste de certificats clients, pas d'accès anonyme.
5. **IPsec** : un canal par pair (8 au plus), clé partagée longue et unique.
6. **Syslog** vers le serveur de journaux.

**Preuve** : aucune réponse en HTTP ; certificats valides ; un client OPC UA **sans** certificat approuvé est refusé.

**Limite** : IPsec du module ne protège que ce qui passe **par lui**.

### Étape 8. HTTPS seul
1. Processeur, *Security* ou *Web Server* : HTTPS **oui**, HTTP **non**.
2. Certificat : celui de l'autorité interne si le produit l'accepte ; sinon, certificat auto-signé dont l'**empreinte est notée** et contrôlée au premier accès.
3. Recharger.

**Preuve** : `nmap -sT -p 80,443 <IP>` : 80 fermé, 443 ouvert.

Si personne n'utilise le web, le fermer.

### Étape 9. SNMP
Pour le module BMENUA0100 en mode *Advanced*, SNMPv3 propose authentification **SHA** et chiffrement **AES** [S5]. Des procédures demandent « SHA-256 et AES-256 » : le manuel de juillet 2026 écrit seulement « SHA » et « AES », **sans taille** [S10]. Ne pas inscrire ces tailles comme acquises : les demander au constructeur.

| Point du manuel [S10] | Conséquence |
|---|---|
| Mode *Standard*, micrologiciel 2 ou plus | SNMPv3 fonctionne **sans authentification ni chiffrement** (*NoAuthNoPriv*) |
| Mode *Standard*, micrologiciel plus ancien | Le module repasse en **SNMPv1**, même si v3 est choisi |
| Mode *Advanced* ou *Secured* | Choisir *AuthPriv* ; même version de SNMP dans Control Expert et dans la page web, sinon le service ne démarre pas |
| Mot de passe d'authentification | 8 à 12 caractères ; celui du chiffrement en compte 8. Les prendre aléatoires et différents |

1. Activer SNMPv3, créer un compte avec authentification **et** chiffrement.
2. Fermer v1 et v2c.
3. Limiter au serveur de surveillance (étape 4).

Pour le processeur lui-même : le laisser **fermé** si SNMPv3 n'est pas proposé.

**Preuve** : une lecture avec la communauté `public` échoue.

### Étape 10. Pare-feu industriel
Belden/Hirschmann EAGLE40, Tofino, Stormshield SNi40… Règle de base : **tout refuser, puis ouvrir au cas par cas**.

| De | Vers | Port | Décision |
|---|---|---|---|
| Supervision | M580 | 502, **fonctions de lecture et d'écriture de données** | Autoriser |
| Serveurs OPC UA | BMENUA0100 | 4840 | Autoriser |
| Console | M580 | 502, fonction **90** ; 443 | Autoriser **pendant l'intervention** |
| M580 | Serveur de journaux, NTP | 514 ou 6514, 123 | Autoriser |
| Tous | M580 | 20, 21, 69, 80, 161 | Refuser et journaliser |
| Réseau bureautique | Réseau industriel | Tous | Refuser |

Bloquer aussi les diffusions inutiles. **Preuve** : un relevé des règles **et** un essai de chaque refus.

### Étape 11. Surveiller
1. Miroir de port sur le commutateur, vers la sonde (Nozomi, Claroty, Dragos, ou solution libre : [[Guide_Suricata]]).
2. Déclarer les M580 dans la sonde.
3. Alertes à activer :

| Alerte | Ce qu'elle révèle |
|---|---|
| Fonction 90 hors de la console | Programmation non prévue |
| Balayage de codes de fonction | Reconnaissance |
| Changement de micrologiciel | Altération |
| Usurpation ARP | Interception |
| Anomalie OPC UA, certificat inconnu | Client non autorisé |

4. Revue **chaque semaine**, avec un responsable nommé.

**Preuve** : une lecture de test depuis un poste non autorisé déclenche l'alerte.

### Étape 12. Contrôler les certificats
| Point | Attendu |
|---|---|
| Validité | Pas expiré ; alerte à moins de **12 mois** |
| Clé | Des procédures acceptent RSA 2048 bits ; voir [[Tailles_de_cles_et_algorithmes]] pour les recommandations actuelles |
| Empreinte | SHA-256 au minimum |
| Chaîne | Autorité interne au réseau industriel |
| Horloge | À l'heure : sinon, tout certificat est refusé |

### Étape 13. M580 de sûreté
1. Processeur **BMEP58…S** ou **BMEH58…S**.
2. Projet créé avec la partie sûreté de Control Expert ; mots de passe **distincts**.
3. Rester en **mode sûreté**.
4. **Entrée de maintenance** câblée à un contact à clé.
5. Charger.

**Preuve** : signature du programme de sûreté notée ; verrouillage actif ; **essais périodiques** faits et datés ; alarme si le mode maintenance s'active.

### Récapitulatif

**Légende** : ✅ sans coupure · ⚠️ brève, ou au rechargement · ❌ coupure

| | Étape | Coupure | Preuve |
|---|---|---|---|
| 1 | Micrologiciel | ❌ **Oui** | Version lue |
| 2 et 3 | FTP, TFTP | ⚠️ Rechargement | Ports fermés |
| 4 | Liste d'adresses | ⚠️ Rechargement | Essai refusé |
| 5 | Mot de passe | ⚠️ Rechargement | Connexion refusée |
| 6 | Protection mémoire | ⚠️ Câblage | Chargement refusé |
| 7 | BMENUA0100 | ❌ **Oui** | Client inconnu refusé |
| 8 | HTTPS | ⚠️ Rechargement | 80 fermé |
| 9 | SNMP | ⚠️ Rechargement | `public` refusé |
| 10 | Pare-feu | ⚠️ Courte | Refus essayés |
| 11 | Sonde | ✅ Non | Alerte reçue |
| 12 | Certificats | ✅ Non | Dates notées |
| 13 | Sûreté | ❌ **Oui** | Signature notée |

Un rechargement peut demander un **arrêt** selon la modification : le prévoir.

## Risques et attaques
| Attaque | Étapes qui la gênent |
|---|---|
| Lecture ou chargement de projet [S6] | 4, 5, 6, 10 |
| Rejeu de commandes (CVE-2017-6034) [S7] | 1, 5, 10 |
| Interception (CVE-2023-6408) [S8] | 1, 7 |
| Écriture de variables Modbus | 4, 10, 11 |
| Fichier fabriqué envoyé par FTP | 2, 10 |
| Informations lues par TFTP ou SNMP | 3, 9 |
| Programme de sûreté modifié | 6, 13 |

| Erreur de mise en œuvre | Effet |
|---|---|
| Micrologiciel changé, projet ancien | Protection absente malgré la version |
| Sous-réseau placé avant l'adresse précise | Mauvais droits appliqués |
| Mot de passe perdu | Projet illisible : le coffre est obligatoire |
| Console laissée autorisée en permanence | Un seul poste infecté suffit |
| Réglage fait sur le processeur, pas sur les modules | Seconde entrée ouverte |

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Aucun accès depuis Internet (R123) | Essentiel | Recommandation | [S9] |
| Zone dédiée, refus par défaut entre zones (R101, R102) | Essentiel | Recommandation | [S9] |
| Console de programmation dédiée, sans Internet (R190) | Essentiel | Recommandation | [S9] |
| Mesures compensatoires autour des protocoles sans sécurité (R154) | Essentiel | Recommandation | [S9] |
| Comptes par défaut et services inutiles désactivés (R156) | Essentiel | Recommandation | [S9] |
| Intégrité des programmes vérifiée régulièrement (R166) | Renforcé | Recommandation | [S9] |
| Commutateur physique sur RUN, clé retirée | Essentiel | Recommandation | [S6] |
| Copies du programme hors ligne, vérifiées et essayées | Essentiel | Recommandation | [S6] |
| Micrologiciel SV4.20, SV4.21 ou plus | Essentiel | Recommandation | [S2] |
| Services inutiles fermés, liste d'adresses | Essentiel | Recommandation | [S1] |
| Projet mis à niveau, mot de passe d'application | Essentiel | Recommandation | [S3] |
| Codes de fonction Modbus filtrés (R154) | Renforcé | Recommandation | [S9] |
| Preuve écrite de chaque étape | Renforcé | Avis | — |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur **une** machine Linux de test, sans donnée réelle : utiliser une machine virtuelle ou un conteneur jetable.

Préparation, avec Internet, puis couper le réseau :
```bash
apt-get install -y python3
mkdir -p ~/lab && cd ~/lab
```

Garder la **preuve** : comparer le balayage d'avant et celui d'après, à l'état attendu.

**`avant.txt`**
```text
21/tcp open
80/tcp open
443/tcp closed
502/tcp open
```

**`apres.txt`**
```text
21/tcp closed
80/tcp closed
443/tcp open
502/tcp open
9867/tcp open
```

**`attendu.txt`**
```text
443/tcp open
502/tcp open
802/tcp open
```

**`preuve.py`**
```python
# preuve.py avant.txt apres.txt attendu.txt : preuve des étapes 2, 3, 4 et 8
import sys
from datetime import date
ouverts = lambda f: {l.split()[0] for l in open(f, encoding="utf-8") if l.split()[1:] == ["open"]}
avant, apres, voulu = map(ouverts, sys.argv[1:])
print("Fermés par l'intervention :", ", ".join(sorted(avant - apres)) or "aucun")
print("ENCORE OUVERTS, non prévus :", ", ".join(sorted(apres - voulu)) or "aucun")
print("Prévus mais ABSENTS :", ", ".join(sorted(voulu - apres)) or "aucun")
print("Conclusion :", "conforme" if apres == voulu else "à reprendre")
```

```bash
python3 preuve.py avant.txt apres.txt attendu.txt
```

Résultat obtenu :
```text
Fermés par l'intervention : 21/tcp, 80/tcp
ENCORE OUVERTS, non prévus : 9867/tcp
Prévus mais ABSENTS : 802/tcp
Conclusion : à reprendre
```

Données **fictives**.

Vérifier aussi l'absence du port 802 : que dit-elle du micrologiciel ?

**Questions**
1. À quoi sert 9867 ?
2. Pourquoi garder le fichier `avant.txt` ?

*Réponses :* 1. À la découverte (DPWS), ouverte à partir de 4.20 : la filtrer au pare-feu. L'absence de 802 indique une version avant 4.60. 2. Il prouve ce qui a changé, et aide si une application cesse de marcher.

## Fiches liées
- [[Schneider_Modicon_M580]]
- [[Durcir_un_automate]]
- [[Modbus_securite]]
- [[OPC_UA_securite]]
- [[Automates_de_securite_SIS]]

## Sources
- [S1] *Modicon Controllers Platform, Cybersecurity User Guide (EIO0000001999.15)*, Schneider Electric, version 07/2026, 2026-07-01 — https://media.distributordatasolutions.com/228/schneider_synd_us_xlsx/b7f0a3ca96226b90a988bc91fa935f71d36be0df.pdf
- [S2] *ICSA-24-331-03 - Schneider Electric Control Expert, Process Expert, and Modicon M340, M580 and M580 Safety PLCs (Update A)*, CISA, version Update A, 2026-05-07 — https://www.cisa.gov/news-events/ics-advisories/icsa-24-331-03
- [S3] *ICSA-25-114-01 - Schneider Electric Modicon Controllers (Update A)*, CISA, version Update A, 2026-04-23 — https://www.cisa.gov/news-events/ics-advisories/icsa-25-114-01
- [S4] *Modicon M580, Hardware Reference Manual (EIO0000001578.10)*, Schneider Electric, version 10/2019, 2019-10-01 — https://www.mroelectric.com/static/app/product/pdfs/BMEXBP0602H.pdf
- [S5] *Modicon M580, BMENUA0100 OPC UA Embedded Module*, Schneider Electric, version page consultée, 2026-12-26 — https://www.elektrika.lv/att/documents/0/928/472.pdf
- [S6] *Iranian-Affiliated Cyber Actors Exploit Programmable Logic Controllers Across US Critical Infrastructure (AA26-097A)*, CISA, FBI, NSA et autres, version mise à jour du 2026-07-22, 2026-04-07 — https://www.cisa.gov/news-events/cybersecurity-advisories/aa26-097a
- [S7] *CVE-2017-6034*, icscert, version enregistrement CVE, 2017-06-30 — https://cveawg.mitre.org/api/cve/CVE-2017-6034
- [S8] *CVE-2023-6408*, schneider, version enregistrement CVE, 2024-02-14 — https://cveawg.mitre.org/api/cve/CVE-2023-6408
- [S9] *La cybersécurité des systèmes industriels - Mesures détaillées (ANSSI-PA-108)*, ANSSI, version 2.0, 2025-11-27 — https://messervices.cyber.gouv.fr/documents-guides/Guide_Systemes_industriels__Mesures_detaillees_v2.pdf
- [S10] *Modicon M580, BMENUA0100 OPC UA Embedded Module, Installation and Configuration Guide (PHA83350.07)*, Schneider Electric, version 07/2026, 2026-07-01 — https://download.se.com/files?p_Doc_Ref=PHA83350&p_enDocType=User+guide
