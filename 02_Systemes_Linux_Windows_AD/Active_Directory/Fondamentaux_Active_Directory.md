---
id: SAV-02-007
titre: Fondamentaux d'Active Directory
domaine: 02_Systemes_Linux_Windows_AD
sous_domaine: Active_Directory
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Active Directory Domain Services overview"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Fondamentaux d'Active Directory

## L'essentiel en 3 lignes
- **AD DS** est l'annuaire qui centralise comptes, machines et authentification [S1].
- Les **contrôleurs de domaine** détiennent les secrets : ce sont les biens les plus sensibles [S2].
- Qui contrôle l'annuaire contrôle le système d'information.

## Fonctionnement
Objets (utilisateurs, ordinateurs, groupes) rangés dans des unités organisationnelles ; domaines regroupés en forêt ; relations d'approbation entre eux [S1]. L'authentification repose sur [[Kerberos_et_NTLM]]. La configuration des postes se pousse par [[GPO_de_securite]].

**Ordre de lecture d'un domaine inconnu** (avis) : combien de contrôleurs, quelles approbations, qui est administrateur, quelles unités portent les GPO, quels comptes de service existent.

## Risques et attaques
- Droits délégués mal maîtrisés créant des chemins vers l'administration du domaine [S2].
- Comptes anciens et groupes à privilèges trop peuplés (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Protéger en priorité le Tier 0 (R2) | Renforcé | Recommandation | [S2] |
| Garder les niveaux fonctionnels les plus élevés possibles (R15) | Renforcé | Recommandation | [S2] |
| Analyser les chemins de contrôle vers le Tier 0 (R27) | Élevé | Recommandation | [S2] |
| Ne déployer les contrôleurs de domaine que dans des locaux sûrs (R56) | Renforcé | Recommandation | [S2] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

## Exercice pratique en lab isolé
> Lab isolé uniquement. Un contrôleur de domaine **Samba** en conteneur jetable, sur un réseau Docker sans accès extérieur, remplace ici Windows Server.

```bash
docker build -t labo-ad - <<'X'
FROM debian:stable-slim
RUN apt-get update && apt-get install -y --no-install-recommends samba samba-ad-dc samba-ad-provision winbind krb5-user smbclient ldb-tools ldap-utils openssl python3-setproctitle && rm -f /etc/samba/smb.conf
X
docker network create --internal labo-ad
docker run --rm -it --hostname dc.labo.test --network labo-ad --cap-add SYS_ADMIN labo-ad bash
```

Dans le conteneur, **créez le domaine** :

```sh
P='Labo-2026-Test!'
samba-tool domain provision --realm=LABO.TEST --domain=LABO --adminpass="$P" --server-role=dc \
  --dns-backend=SAMBA_INTERNAL --option="posix:eadb=/var/lib/samba/private/eadb.tdb" >/dev/null 2>&1
sed -i '/dns forwarder/d' /etc/samba/smb.conf
cp /var/lib/samba/private/krb5.conf /etc/krb5.conf
echo "nameserver 127.0.0.1" > /etc/resolv.conf
```

Puis démarrez-le et **observez** :

```sh
samba -D; sleep 5
samba-tool ou add "OU=Bureaux"
samba-tool user add alice "Alice-2026-Test!" --userou="OU=Bureaux"
samba-tool group add Comptables && samba-tool group addmembers Comptables alice
for g in Comptables "Domain Admins" "Enterprise Admins"; do echo "- $g :"; samba-tool group listmembers "$g"; done
samba-tool domain level show
```

1. Qui est membre des deux groupes d'administration ? Combien de comptes devraient y rester en permanence ?
2. Dans quelle unité se trouve `alice` ? Pourquoi est-ce utile pour les GPO ?
3. Nettoyage, après `exit` : `docker network rm labo-ad`.

Exercice exécuté le 2026-12-26 avec Samba. Sous Windows, les équivalents sont `New-ADOrganizationalUnit`, `New-ADUser` et `Get-ADGroupMember` (non exécutés).

## Fiches liées
- [[Modele_d_administration_en_niveaux]]
- [[GPO_de_securite]]
- [[Attaques_courantes_Active_Directory]]
- [[Kerberos_et_NTLM]]
- [[Guide_RSAT]]

## Sources
- [S1] *Active Directory Domain Services overview*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/windows-server/identity/ad-ds/get-started/virtual-dc/active-directory-domain-services-overview
- [S2] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
