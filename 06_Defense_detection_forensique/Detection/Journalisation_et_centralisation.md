---
id: SAV-06-001
titre: Journalisation et centralisation des journaux
domaine: 06_Defense_detection_forensique
sous_domaine: Detection
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de sécurité pour l'architecture d'un système de journalisation (ANSSI-PA-012)"
    organisme: ANSSI
    version: "2.0"
    date: 2022-01-28
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_architecture_systeme_journalisation.pdf
  - titre: "Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)"
    organisme: ANSSI
    version: "1.0"
    date: 2022-07-18
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
  - titre: "imtcp - TCP Syslog Input Module"
    organisme: rsyslog
    version: "documentation"
    date: 2026-12-26
    url: https://www.rsyslog.com/doc/configuration/modules/imtcp.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Journalisation et centralisation des journaux

## L'essentiel en 3 lignes
- Les journaux permettent de **détecter** et de **reconstituer** ce qui s'est passé.
- Ils se **centralisent** sur des serveurs dédiés [S1].
- Ils doivent être **horodatés** de façon homogène [S1].

## Fonctionnement
Chaque équipement produit des événements ; une chaîne de collecte les transfère vers un ou plusieurs serveurs centraux, où ils sont conservés et exploités [S1]. La durée de conservation dépend aussi d'exigences réglementaires [S1].

**Par où commencer** (avis) : authentifications, actions d'administration, pare-feu et accès distants, sauvegardes, puis postes. Mieux vaut peu de sources bien exploitées. Toutes les horloges doivent être synchronisées ([[NTP_synchronisation_horaire]]).

## Risques et attaques
- **Journaux effacés** par l'attaquant quand ils ne restent que sur la machine (avis).
- **Trous de collecte** : un équipement ne remonte plus et personne ne le voit [S1].
- **Horloges divergentes** : chronologie impossible [S1].
- **Configuration par défaut insuffisante** sous Windows [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Activer l'horodatage et homogénéiser son paramétrage (R3, R4) | Essentiel | Recommandation | [S1] |
| Centraliser les journaux sur des serveurs dédiés (R9) | Renforcé | Recommandation | [S1] |
| Vérifier régulièrement la couverture de la collecte (R12) | Renforcé | Recommandation | [S1] |
| Assurer confidentialité, intégrité et authentification des transferts (R17) | Renforcé | Recommandation | [S1] |
| Cloisonner les serveurs de collecte dans un SI d'administration (R20) | Élevé | Recommandation | [S1] |
| Fixer des durées de conservation conformes à la réglementation (R25) | Essentiel | Recommandation | [S1] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé : deux conteneurs sur un réseau Docker sans accès extérieur. Le premier collecte, le second envoie.

```bash
docker build -t labo-log - <<'X'
FROM debian:stable-slim
RUN apt-get update && apt-get install -y --no-install-recommends rsyslog bsdutils && sed -i '/imklog/d' /etc/rsyslog.conf
X
docker network create --internal labo-log
docker run -d --rm --name collecteur --network labo-log labo-log bash -c 'cat > /etc/rsyslog.d/10-reception.conf <<X
module(load="imtcp")
input(type="imtcp" port="514")
template(name="parhote" type="string" string="/var/log/distant/%HOSTNAME%.log")
*.* action(type="omfile" dynaFile="parhote")
X
exec rsyslogd -n'
sleep 2
docker run --rm --hostname poste1 --network labo-log labo-log bash -c '
echo "*.* action(type=\"omfwd\" target=\"collecteur\" port=\"514\" protocol=\"tcp\")" > /etc/rsyslog.d/10-envoi.conf
rsyslogd; sleep 1; logger -t exercice "essai de journalisation"; sleep 1
rm -f /var/log/syslog; echo "journal local effacé"; sleep 1'
docker exec collecteur grep exercice /var/log/distant/poste1.log      # la trace est toujours là
docker stop -t 1 collecteur; docker network rm labo-log
```

1. L'attaquant a effacé le journal local : que sait-on encore ?
2. Ici, l'envoi se fait **en clair**, sans authentification : que faut-il ajouter en production ?
3. Que se passe-t-il si le collecteur est arrêté pendant l'envoi ?

Exercice exécuté le 2026-12-26.

## Fiches liées
- [[Regles_Sigma]]
- [[Journaux_du_cloud]]
- [[SIEM_et_cas_d_usage]]
- [[NTP_synchronisation_horaire]]
- [[Journaux_d_evenements_Windows]]
- [[Journalisation_Linux]]
- [[Guide_Graylog]]
- [[Guide_Prometheus]]

## Sources
- [S1] *Recommandations de sécurité pour l'architecture d'un système de journalisation (ANSSI-PA-012)*, ANSSI, version 2.0, 2022-01-28 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_architecture_systeme_journalisation.pdf
- [S2] *Journalisation des systèmes Microsoft Windows en environnement Active Directory (ANSSI-PB-090)*, ANSSI, version 1.0, 2022-07-18 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-recommandations_securite_journalisation_systemes_microsoft_windows_environnement_active_directory.pdf
- [S3] *imtcp: TCP Syslog Input Module*, rsyslog, version documentation, 2026-12-26 — https://www.rsyslog.com/doc/configuration/modules/imtcp.html
