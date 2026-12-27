---
id: SAV-01-014
titre: VPN IPsec
domaine: 01_Reseaux
sous_domaine: Acces_distant
niveau: Renforcé
public: technicien
statut: Vérifiée
version: 1.0
date_verification: 2026-12-26
sources:
  - titre: "Recommandations de sécurité relatives à IPsec (DAT-NT-003)"
    organisme: ANSSI
    version: "1.1"
    date: 2015-08-03
    url: https://messervices.cyber.gouv.fr/documents-guides/NT_IPsec.pdf
  - titre: "RFC 4301 - Security Architecture for the Internet Protocol"
    organisme: IETF
    version: "Standards Track"
    date: 2005-12
    url: https://www.rfc-editor.org/rfc/rfc4301.txt
  - titre: "RFC 7296 - Internet Key Exchange Protocol Version 2"
    organisme: IETF
    version: "STD 79"
    date: 2014-10
    url: https://www.rfc-editor.org/rfc/rfc7296.txt
  - titre: "Recommandations sur le nomadisme numérique (ANSSI-PA-054)"
    organisme: ANSSI
    version: "2.0"
    date: 2023-11-13
    url: https://messervices.cyber.gouv.fr/documents-guides/guide_nomadisme_anssi_pa_054_v2.pdf
  - titre: "Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)"
    organisme: ANSSI
    version: "3.0"
    date: 2021-05-11
    url: https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
---
<!-- WerbSavoir – Développé par @WerbHat -->
# VPN IPsec

## L'essentiel en 3 lignes
- **IPsec** protège les paquets IP : authentification, intégrité et chiffrement [S2].
- Les clés se négocient avec **IKEv2** [S3].
- L'ANSSI le préfère à TLS quand les besoins de sécurité sont importants [S4].

## Fonctionnement
- **ESP** transporte les données protégées ; **AH** n'apporte pas de chiffrement et son emploi est déconseillé [S1].
- **Mode tunnel** : le paquet entier est encapsulé (liaison entre sites) ; **mode transport** : entre deux machines [S2].
- **IKEv2** authentifie les extrémités et établit les associations de sécurité [S3].

## Risques et attaques
- **Clé pré-partagée faible ou partagée** par de nombreux postes [S1].
- **Chiffrement sans contrôle d'intégrité** [S1].
- **Concentrateur VPN exposé** et non mis à jour : porte d'entrée directe (avis).

## Protections et exigences
| Mesure | Niveau | Nature | Source |
|---|---|---|---|
| Employer ESP et éviter AH (R3) | Renforcé | Recommandation | [S1] |
| Ne jamais chiffrer sans contrôle d'intégrité (R4) | Essentiel | Recommandation | [S1] |
| Éviter les clés pré-partagées et les clés manuelles (R9) | Renforcé | Recommandation | [S1] |
| Activer la confidentialité persistante (PFS) en phase 2 quand l'équipement le permet (R12) | Renforcé | Recommandation | [S1] |
| Pour le nomadisme à besoins importants, préférer IPsec à TLS (R17+) | Renforcé | Recommandation | [S4] |
| Administrer à distance à travers un tunnel IPsec (R49) | Renforcé | Recommandation | [S5] |

*Nature : norme (exigence), recommandation (guide officiel) ou avis (opinion de l'auteur). Les niveaux sont attribués par WerbSavoir, sauf pour les mesures du guide d'hygiène de l'ANSSI.*

La note IPsec de l'ANSSI date de 2015. Les algorithmes et tailles de clés qu'elle cite sont à comparer avec les recommandations actuelles (voir [[Tailles_de_cles_et_algorithmes]]).

## Exercice pratique en lab isolé
> Lab isolé uniquement, sur une machine Linux de test (droits root), sans lien avec un réseau réel. Paquets : `iproute2`, `openssl`, `tcpdump`. Les clés **manuelles** servent ici à observer ESP ; elles sont à éviter en production (R9).

```bash
ip netns add a; ip netns add b
ip link add eth0 netns a type veth peer name eth0 netns b
ip -n a addr add 10.9.0.1/24 dev eth0; ip -n b addr add 10.9.0.2/24 dev eth0
ip -n a link set eth0 up; ip -n b link set eth0 up
K1=0x$(openssl rand -hex 36); K2=0x$(openssl rand -hex 36)
for n in a b; do
  ip -n $n xfrm state add src 10.9.0.1 dst 10.9.0.2 proto esp spi 0x100 mode transport aead 'rfc4106(gcm(aes))' $K1 128
  ip -n $n xfrm state add src 10.9.0.2 dst 10.9.0.1 proto esp spi 0x200 mode transport aead 'rfc4106(gcm(aes))' $K2 128
done
ip -n a xfrm policy add src 10.9.0.1 dst 10.9.0.2 dir out tmpl proto esp mode transport
ip -n a xfrm policy add src 10.9.0.2 dst 10.9.0.1 dir in tmpl proto esp mode transport
ip -n b xfrm policy add src 10.9.0.2 dst 10.9.0.1 dir out tmpl proto esp mode transport
ip -n b xfrm policy add src 10.9.0.1 dst 10.9.0.2 dir in tmpl proto esp mode transport
ip netns exec b timeout 4 tcpdump -ni eth0 -c 2 ip &
sleep 1
ip netns exec a ping -c1 10.9.0.2
```

1. Que voit-on dans la capture : ICMP ou ESP ?
2. Que reste-t-il visible pour un observateur ?
3. Nettoyage : `ip netns del a; ip netns del b`

## Fiches liées
- [[VPN_TLS]]
- [[Bastion_d_administration]]
- [[Tailles_de_cles_et_algorithmes]]

## Sources
- [S1] *Recommandations de sécurité relatives à IPsec (DAT-NT-003)*, ANSSI, version 1.1, 2015-08-03 — https://messervices.cyber.gouv.fr/documents-guides/NT_IPsec.pdf
- [S2] *RFC 4301 - Security Architecture for the Internet Protocol*, IETF, version Standards Track, 2005-12 — https://www.rfc-editor.org/rfc/rfc4301.txt
- [S3] *RFC 7296 - Internet Key Exchange Protocol Version 2*, IETF, version STD 79, 2014-10 — https://www.rfc-editor.org/rfc/rfc7296.txt
- [S4] *Recommandations sur le nomadisme numérique (ANSSI-PA-054)*, ANSSI, version 2.0, 2023-11-13 — https://messervices.cyber.gouv.fr/documents-guides/guide_nomadisme_anssi_pa_054_v2.pdf
- [S5] *Recommandations relatives à l'administration sécurisée des SI (ANSSI-PA-022)*, ANSSI, version 3.0, 2021-05-11 — https://messervices.cyber.gouv.fr/documents-guides/anssi-guide-admin_securisee_si_v3-0.pdf
