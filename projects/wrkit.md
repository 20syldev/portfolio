---
name: WrkIT
description: "Bot Discord utilitaire à héberger soi-même : mots de passe, QR codes, conversions, hashes, cron et plus encore."
longDescription: "Bot Discord utilitaire à héberger soi-même : il génère un mot de passe ou un QR code, convertit une unité, calcule un hash ou donne la prochaine exécution d'une expression cron, à une commande slash près. Développé en TypeScript avec Discord.js, il s'appuie sur Moxon et n'a besoin d'aucun service externe."
tags: ["Node.js", "Discord.js", "TypeScript"]
github: "https://github.com/20syldev/WrkIT"
demo: "https://wrkit.sylvain.sh"
npm: "https://www.npmjs.com/package/wrkit"
---

## À propos {#about}

WrkIT est un bot Discord utilitaire que l'on héberge soi-même. Il génère un mot de passe ou un QR code, convertit une unité, calcule un hash ou dit quand une expression cron s'exécute ensuite.
Il ne gère pas le serveur : il se contente de répondre aux commandes.

Né pour la classe de BTS SIO, il a été entièrement repensé en version 3.0 : les utilitaires viennent de [Moxon](/projet/moxon) et s'exécutent dans le bot lui-même, sans service externe ni clé d'API.
Il suffit de sa propre application Discord, et le bot peut s'utiliser tel quel ou servir de base à un autre.

## Fonctionnalités {#features}

WrkIT regroupe treize commandes, toutes à une commande slash près :

- `/avatar` : un avatar unique généré à partir d'un texte (identicon ou pixel)
- `/calcul` : le résultat d'une expression mathématique
- `/couleur` : une couleur en HEX, RGB, HSL, HSV, HWB et CMYK, au hasard sans argument
- `/convertir` : la conversion d'une valeur entre températures, longueurs, poids, données et vitesses
- `/cron` : l'explication d'une expression cron et la liste de ses prochaines exécutions
- `/dé` : un lancer de dés avec la notation `NdX+M`
- `/embed` : la création d'un embed personnalisé
- `/encoder` : l'encodage et le décodage en Base64, URL, Morse, binaire, ROT13 ou César
- `/hash` : le hash d'un texte (SHA-256, SHA-512, MD5, SHA3, BLAKE2b...)
- `/mot-de-passe` : un mot de passe ou une phrase de passe, visible de vous seul
- `/ping` : la latence du bot
- `/qrcode` : un QR code à partir d'un texte ou d'un lien
- `/uuid` : un ou plusieurs UUID v4

Le bot suit la langue de Discord : avec Discord en français, les commandes portent ces noms et les réponses sont en français, toute autre langue recevant l'anglais, avec par exemple `/color` au lieu de `/couleur`.
Les commandes globales peuvent aussi s'installer sur un compte utilisateur, pour s'en servir en messages privés et sur n'importe quel serveur.

## Création {#creation}

Chaque commande tient dans un seul fichier de `src/commands/`, avec sa définition en anglais, ses traductions françaises à côté et une réponse construite à partir d'un utilitaire de Moxon : ajouter la sienne revient à ajouter un fichier.

Le bot est développé en **TypeScript** avec **Node.js** 22.12 ou plus, et utilise la bibliothèque **Discord.js** pour communiquer avec l'API de Discord.
Il expose un point `/health` qui répond 503 quand la connexion à Discord est perdue depuis plus d'une minute, et il s'arrête quand Discord le refuse pour de bon, ce qui permet de le lancer avec une politique de redémarrage.

Une image Docker est publiée à chaque changement de `master`, et le bot se lance aussi depuis un clone :

```bash
docker run -d --name wrkit --restart unless-stopped --env-file .env -p 127.0.0.1:4000:4000 ghcr.io/20syldev/wrkit:master

git clone https://github.com/20syldev/WrkIT.git
cp .env.example .env    # puis le remplir (CLIENT_ID et TOKEN au minimum)
npm install
npm run build:start     # compile puis lance le bot
```
