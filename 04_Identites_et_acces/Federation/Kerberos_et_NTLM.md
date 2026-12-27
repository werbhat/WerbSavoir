---
id: SAV-04-008
titre: Kerberos et NTLM
domaine: 04_Identites_et_acces
sous_domaine: Federation
niveau: Renforcé
public: expert
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "RFC 4120 - The Kerberos Network Authentication Service (V5)"
    organisme: IETF
    version: "Standards Track"
    date: 2005-07
    url: https://www.rfc-editor.org/rfc/rfc4120.txt
  - titre: "Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)"
    organisme: ANSSI
    version: "1.0"
    date: 2023-10-02
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
  - titre: "Deprecated features in the Windows client"
    organisme: Microsoft
    version: "consultée le 2026-12-26"
    date: 2026-12-26
    url: https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
  - titre: "klist"
    organisme: Microsoft
    version: "page"
    date: 2017-10-16
    url: https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/klist
---
<!-- WerbSavoir – Développé par @WerbHat -->
# Kerberos et NTLM

## L'essentiel en 3 lignes
- **Kerberos** authentifie avec des **tickets** délivrés par un centre de distribution de clés [S1].
- **NTLM** est déprécié par Microsoft ; NTLMv1 est retiré à partir de Windows 11 24H2 et Windows Server 2025 [S3].
- Les secrets des deux protocoles en mémoire sont réutilisables par un attaquant [S2].

## Fonctionnement
- Le client obtient d'abord un ticket initial (TGT), puis des tickets de service auprès du centre de distribution (KDC) [S1]. Dans Active Directory, le KDC est le contrôleur de domaine.
- La **pré-authentification** prouve la connaissance du secret avant la délivrance du ticket ; elle est activée par défaut dans AD [S2].
- **NTLM** fonctionne par défi et réponse ; Microsoft recommande de passer à *Negotiate*, qui essaie Kerberos d'abord [S3].

## Risques et attaques
- **Réutilisation de condensats NTLM ou de tickets** volés en mémoire [S2].
- **Pré-authentification désactivée** : permet d'attaquer le mot de passe hors ligne [S2].
- **Comptes de service au mot de passe faible** : leurs tickets peuvent être attaqués hors ligne (avis, connu sous le nom de *Kerberoasting*).
- **Compte krbtgt compromis** : forge de tickets (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Garder la pré-authentification Kerberos obligatoire (R66, R67) | Essentiel | Recommandation | [S2] |
| Renouveler chaque année le mot de passe du compte krbtgt (R41) | Renforcé | Recommandation | [S2] |
| Activer le blindage Kerberos sur le Tier 0 (R68) | Élevé | Recommandation | [S2] |
| Cloisonner les secrets d'administration entre niveaux | Renforcé | Recommandation | [S2] |
| Recenser puis réduire l'usage de NTLM | Renforcé | Recommandation | [S3] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*



## Exercice pratique en lab isolé
> Lab isolé uniquement. Dans le domaine de test de [[Fondamentaux_Active_Directory]], une fois `samba -D` lancé, l'unité `Bureaux` et le compte `alice` créés.

```sh
export KRB5CCNAME=/tmp/alice
echo 'Alice-2026-Test!' | kinit alice >/dev/null 2>&1
klist | tail -2                                   # le ticket initial (krbtgt)
S="--use-kerberos=required --use-krb5-ccache=$KRB5CCNAME"
smbclient -L dc.labo.test $S 2>/dev/null | head -4
klist -e | tail -5                                # un ticket de service est apparu
echo "- par adresse IP, Kerberos exigé"
smbclient -L "$(hostname -i)" $S 2>&1 | tail -1
echo "- par adresse IP, Kerberos interdit"
smbclient -L "$(hostname -i)" --use-kerberos=off -U 'alice%Alice-2026-Test!' 2>/dev/null | head -4
echo faux | kinit alice 2>&1 | tail -1
```

1. Quel ticket apparaît après l'accès au partage ? Quelle est sa durée de vie, son type de chiffrement ?
2. Pourquoi l'accès par **adresse IP** échoue-t-il avec Kerberos ? (Le nom de service demandé n'existe pas dans l'annuaire.)
3. Sans Kerberos, l'accès réussit : c'est **NTLM**. Quelle habitude simple évite ce repli ?

Sous Windows, `klist` affiche les mêmes tickets [S4]. Exercice exécuté le 2026-12-26 avec Samba, pas sur un poste Windows.

## Fiches liées
- [[SSO_SAML_OpenID_Connect]]
- [[Fondamentaux_Active_Directory]]
- [[Attaques_courantes_Active_Directory]]
- [[LDAPS_sur_Active_Directory]]

## Sources
- [S1] *RFC 4120 - The Kerberos Network Authentication Service (V5)*, IETF, version Standards Track, 2005-07 — https://www.rfc-editor.org/rfc/rfc4120.txt
- [S2] *Administration sécurisée des SI reposant sur Microsoft Active Directory (ANSSI-PA-099)*, ANSSI, version 1.0, 2023-10-02 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_ad_v1-0%20(3).pdf
- [S3] *Deprecated features in the Windows client*, Microsoft, version consultée le 2026-12-26, 2026-12-26 — https://learn.microsoft.com/en-us/windows/whats-new/deprecated-features
- [S4] *klist*, Microsoft, version page, 2017-10-16 — https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/klist
