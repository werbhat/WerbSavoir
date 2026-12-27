---
id: SAV-10-008
titre: Sensibilisation des utilisateurs
domaine: 10_Gouvernance_risques
sous_domaine: Pratiques
niveau: Essentiel
public: débutant
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Building a Cybersecurity and Privacy Learning Program (SP 800-50 Rev. 1)"
    organisme: NIST
    version: "Revision 1"
    date: 2024-09
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-50r1.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sensibilisation des utilisateurs

## L'essentiel en 3 lignes
- Chaque utilisateur doit être sensibilisé dès son arrivée aux enjeux et bonnes pratiques de sécurité [S1].
- La sensibilisation doit être régulière, adaptée au public visé, et peut prendre plusieurs formes (messages, affichage, formation) [S1].
- Un programme structuré (cycle de vie complet) est plus efficace qu'une campagne isolée [S2].

## Fonctionnement
Le guide d'hygiène de l'ANSSI recommande que chaque utilisateur soit informé, dès son arrivée, des enjeux de sécurité, des informations sensibles, des réglementations applicables et des règles de sécurité concrètes (verrouillage de session, non-divulgation de mots de passe, signalement d'événements suspects), par des actions régulières et variées (messages, affichage, réunions, espace intranet) ; au niveau renforcé, une charte des moyens informatiques signée par les utilisateurs peut compléter ce dispositif [S1]. Le guide NIST SP 800-50 Rev. 1 structure cette démarche en un véritable « programme d'apprentissage cybersécurité et vie privée » (CPLP), avec un cycle de vie complet (stratégie, analyse et conception, développement et mise en œuvre, évaluation et amélioration) et des formations différenciées selon les rôles (role-based training) [S2].

## Risques et attaques
- Sensibilisation réduite à une session unique lors de l'arrivée, jamais répétée (avis, à partir de [S1][S2]).
- Message générique identique pour tous les rôles, alors que les équipes opérationnelles ont des besoins spécifiques (administrateurs, développeurs, RSSI) [S1].
- Absence de mesure de l'efficacité du programme de sensibilisation (pas d'évaluation, pas d'amélioration) [S2].

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Sensibiliser chaque utilisateur dès son arrivée puis régulièrement ensuite | Essentiel | Recommandation | [S1] |
| Adapter le contenu au rôle (utilisateur, développeur, administrateur, RSSI) | Renforcé | Recommandation | [S1][S2] |
| Faire signer une charte des moyens informatiques aux utilisateurs | Renforcé | Recommandation | [S1] |
| Mesurer et améliorer le programme de sensibilisation dans la durée | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : aucun (démarche organisationnelle, pas d'exercice technique).

```bash
# Pas de commande : exercice de conception — rédiger trois messages de
# sensibilisation courts (une phrase chacun) destinés respectivement à un
# utilisateur courant, un développeur et un administrateur système.
```

Question : pourquoi le guide NIST SP 800-50 distingue-t-il un « programme » de sensibilisation d'une simple campagne ponctuelle ?

## Fiches liées
- [[Guide_d_hygiene_ANSSI]]
- [[Politique_de_securite_PSSI]]
- [[Utiliser_l_IA_au_travail]]
- [[Telephone_perdu_vole_ou_espionne]]
- [[Telephone_personnel_au_travail]]
- [[Zones_et_controle_d_acces]]
- [[Supports_amovibles_et_mise_au_rebut]]

## Sources
- [S1] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S2] *Building a Cybersecurity and Privacy Learning Program (SP 800-50 Rev. 1)*, NIST, version Revision 1, 2024-09 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-50r1.pdf
