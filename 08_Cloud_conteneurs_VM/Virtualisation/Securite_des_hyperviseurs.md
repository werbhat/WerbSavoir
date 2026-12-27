---
id: SAV-08-010
titre: Sécurité des hyperviseurs
domaine: 08_Cloud_conteneurs_VM
sous_domaine: Virtualisation
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "SP 800-125A Rev. 1 - Security Recommendations for Server-based Hypervisor Platforms"
    organisme: NIST
    version: "Rev. 1"
    date: 2018-06
    url: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-125Ar1.pdf
  - titre: "Guide d'hygiène informatique"
    organisme: ANSSI
    version: "2.0"
    date: 2017-09
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
  - titre: "Test driver"
    organisme: Projet libvirt
    version: "page consultée"
    date: 2026-12-26
    url: https://libvirt.org/drvtest.html
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Sécurité des hyperviseurs

## L'essentiel en 3 lignes
- L'**hyperviseur** porte toutes les machines virtuelles : le compromettre, c'est toutes les compromettre.
- Son administration se fait sur un **réseau dédié** [S1].
- Il se met à jour et se configure de façon centralisée [S1].

## Fonctionnement
L'hyperviseur partage processeur, mémoire, stockage et réseau virtuel entre des machines isolées les unes des autres [S1]. Il appartient au même niveau de sensibilité que ce qu'il héberge : un hyperviseur portant un contrôleur de domaine relève du Tier 0 (avis, cohérent avec [S3]).

**Trois plans à séparer** (avis) : l'administration de l'hyperviseur, le stockage et les migrations, le trafic des machines. Une machine virtuelle ne doit jamais pouvoir joindre les deux premiers.

## Risques et attaques
- Évasion d'une machine virtuelle vers l'hyperviseur [S1].
- Interface d'administration exposée (avis).
- Instantanés contenant des secrets, sauvegardes accessibles (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Gérer centralement la configuration des hyperviseurs (HY-SR-19) | Renforcé | Recommandation | [S1] |
| Dédier un segment réseau au trafic d'administration (HY-SR-20) | Renforcé | Recommandation | [S1] |
| Cloisonner le réseau d'administration (mesure 28) | Essentiel | Recommandation | [S2] |
| Mettre à jour l'hyperviseur dans les délais de la politique de correctifs | Essentiel | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Sans hyperviseur réel : `libvirt` fournit un pilote de **test** qui simule un hôte [S4]. Paquet : `libvirt-clients`. Les mêmes commandes servent sur un hôte KVM de test.

```bash
virsh -c test:///default <<'X'
list --all
net-list --all
pool-list --all
snapshot-create-as test avant-maj
snapshot-list test
dumpxml test
X
```

1. Combien de réseaux virtuels ? Sur un vrai hôte, l'administration a-t-elle le sien ?
2. Quels sont l'âge et l'utilité de chaque instantané ? Un instantané contient les secrets présents à sa date.
3. Dans `dumpxml`, quels périphériques sont inutiles et pourraient être retirés ?

Exercice exécuté le 2026-12-26 avec le pilote de test ; il ne montre pas l'isolation entre machines.

## Fiches liées
- [[Modele_d_administration_en_niveaux]]
- [[Docker_bonnes_pratiques]]
- [[Segmentation_et_zones]]

## Sources
- [S1] *SP 800-125A Rev. 1 - Security Recommendations for Server-based Hypervisor Platforms*, NIST, version Rev. 1, 2018-06 — https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-125Ar1.pdf
- [S2] *Guide d'hygiène informatique*, ANSSI, version 2.0, 2017-09 — https://messervices.cyber.gouv.fr/documents-guides/guide_hygiene_informatique_anssi.pdf
- [S3] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
- [S4] *Test driver*, Projet libvirt, version page consultée, 2026-12-26 — https://libvirt.org/drvtest.html
