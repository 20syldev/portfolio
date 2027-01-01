---
name: Home Lab
description: "Mon serveur à la maison : services publics, outils privés derrière un VPN et une console sur mesure."
longDescription: "Un mini-PC Beelink SER sous Debian qui héberge mes API, mon CDN et mes outils privés avec Docker Compose : publication par un tunnel Cloudflare, accès privé par WireGuard, HAProxy avec des certificats privés, filtrage DNS avec Blocky, sauvegardes chiffrées hors site, alertes sur le téléphone et une console développée pour l'occasion. La machine est décrite par des scripts versionnés qui servent à la reconstruire."
tags: ["Debian", "WireGuard", "HAProxy", "Auto-hébergement"]
---

## À propos {#about}

Le **Home Lab** est mon serveur personnel : un mini-PC à la maison qui fait tourner en permanence des services ouverts à tous et des outils réservés à mes appareils.
Sa configuration et sa console sont dans des dépôts privés : cette page présente les outils choisis et le rôle de chacun.

![La carte d'asteria : l'accès public par le tunnel Cloudflare, les appareils reliés par le VPN WireGuard au filtrage DNS et à HAProxy, et les adresses publiques et privées (données fictives)](/images/projects/homelab/map)

## Matériel et système {#hardware}

- **Machine** : un mini-PC **Beelink SER**, avec un processeur AMD Ryzen 7 6800U (8 cœurs, 16 fils), 24 Go de mémoire LPDDR5 et un SSD NVMe de 512 Go
- **Système** : **Debian 13** (trixie), avec les mises à jour de sécurité automatiques
- **Conteneurs** : les services tournent avec **Docker Compose**, chacun avec son propre fichier de configuration

## Réseau et accès {#network}

Deux chemins mènent au serveur, selon qu'un service est public ou privé.

- **Services publics** : ils passent par un **tunnel Cloudflare** (`cloudflared`), que le serveur ouvre lui-même vers Cloudflare, si bien que les visiteurs ne se connectent jamais directement à la maison
- **Services privés** : ils ne sont joignables que par le **VPN WireGuard**
- **Liaison** : le serveur est branché en câble, avec un Wi-Fi configuré en repli pour les services publics
- **Appareil perdu ou volé** : une commande lui coupe l'accès au VPN
- **Reverse proxy** : **HAProxy** dirige chaque nom privé vers son service, en HTTPS
- **Certificats** : une autorité de certification privée, limitée au domaine interne, émet les certificats et les renouvelle seule
- **DNS** : **Blocky** répond aux noms internes et, pour les appareils qui lui confient leurs requêtes par le VPN, bloque la publicité et les traqueurs avec les listes HaGeZi, puis transmet le reste en DNS chiffré

## Déploiements {#deploy}

La plupart de mes applications sont construites en images Docker par **GitHub Actions**.
Le serveur vérifie chaque minute s'il en existe une nouvelle, recrée le conteneur et contrôle son état : si la nouvelle version ne démarre pas correctement, la précédente est remise en place.
Les sites statiques, eux, se créent, se modifient et se mettent en ligne directement depuis la console, sur le réseau privé.

## Sauvegardes et restauration {#backups}

**restic** envoie chaque nuit les applications, leurs données et les réglages de la machine vers un stockage compatible S3, hors de la maison. Les fichiers du Drive, eux, ne sont pas sauvegardés.

- **Chiffrement** : tout est chiffré avant de partir, le stockage ne voit rien
- **Bases de données** : des copies cohérentes des bases SQLite et MariaDB sont faites avant l'envoi, car un fichier lu pendant qu'une application l'écrit peut être inutilisable
- **Rétention** : 7 jours, 4 semaines, 6 mois et 10 ans
- **Restauration** : les copies des bases SQLite ont été récupérées depuis le stockage distant le 12 décembre 2026, et l'intégrité de chacune a été contrôlée
- **Secrets** : mots de passe, jetons et clés ne sont jamais dans les dépôts
- **Miroir Git** : **Forgejo**, une forge réservée à mes appareils, garde un miroir de mes dépôts GitHub, mis à jour chaque jour et comparé à l'original

## Alertes et surveillance {#monitoring}

- **ntfy**, auto-hébergé, envoie les alertes sur mon téléphone : sauvegarde ou déploiement en échec, certificat qui ne se renouvelle pas, miroir Git en retard, câble réseau tombé
- **Prometheus** garde l'historique des mesures (disponibilité, processeur, mémoire, température, réseau), que la console affiche sur 24 heures et 30 jours
- **Un relevé de l'hôte**, écrit toutes les 15 secondes, donne à la console l'état des conteneurs et des services

## La console asteria {#console}

**[asteria](/projet/asteria/)** est la console que j'ai développée pour ce serveur, accessible uniquement par le VPN.
Elle dit d'un coup d'œil si tout fonctionne, montre la carte, le journal et le filtrage DNS, gère des fichiers, des sites statiques et des échéances, et répond aux questions par écrit ou à la voix. Sur le téléphone, elle peut être verrouillée par l'empreinte ou le code de l'écran. Elle a sa propre page.

## Reconstruire la machine {#rebuild}

Un dépôt privé, versionné depuis novembre 2026, contient la recette du serveur : plus de cinquante scripts shell numérotés, dans l'ordre où ils se lancent, avec les fichiers Compose et les configurations des services.

- Les scripts vérifient l'existant avant d'agir et sont pour la plupart relançables sans danger
- Les changements délicats gardent une copie de ce qu'ils remplacent et reviennent en arrière en cas d'échec
- Plusieurs installations sont d'abord répétées avec de faux `docker`, `curl` ou `systemctl`, avant de toucher la machine
