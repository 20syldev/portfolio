---
name: Logger.ts
description: Module Node.js minimaliste pour générer et servir des logs structurés en JSON.
longDescription: "Module NPM minimaliste pour Node.js permettant de générer, formater et servir des logs structurés en JSON, avec des thèmes personnalisables, un système de groupes et une API HTTP intégrée."
tags: ["Node.js", "TypeScript", "Module"]
github: "https://github.com/20syldev/logger.ts"
npm: "https://www.npmjs.com/package/@20syldev/logger.ts"
docs: "packages/logger"
---

## À propos {#about}

Logger.ts est un module NPM minimaliste pour Node.js qui permet de générer, formater et servir des logs structurés au format JSON.
Il est publié sur NPM sous le nom [@20syldev/logger.ts](https://www.npmjs.com/package/@20syldev/logger.ts) et ne possède aucune dépendance externe.

## Fonctionnalités {#features}

Logger.ts est conçu pour être simple à utiliser tout en offrant une grande flexibilité.

**Capacités principales :**

- **Logs structurés** : chaque entrée est horodatée et stockée au format JSON
- **Serveur HTTP intégré** : servez vos logs via une API JSON avec filtrage et tri par paramètres
- **Thèmes console** : 4 thèmes intégrés (`minimal`, `colored`, `detailed`, `plain`) et support de thèmes personnalisés
- **Groupes** : organisez vos logs par namespace pour mieux les catégoriser
- **Événements** : écoutez les événements `log` et `clear` pour déclencher des actions
- **TTL automatique** : suppression automatique des anciennes entrées avec l'option `maxAge`
- **Compatible HTTP natif** : loguez directement depuis les objets `req`/`res` de Node.js
- **Niveaux** : `debug`, `info`, `warn` et `error`, avec un niveau minimum qui écarte les entrées moins importantes
- **Lecture filtrée** : `entries()` filtre par niveau, par date (`since`) et par nombre (`limit`), et `size` compte les entrées sans les copier
- **Masquage** : le hook `redact` modifie ou écarte une entrée avant qu'elle soit stockée, affichée ou émise
- **Horloge injectable** : l'option `now` fournit l'heure des entrées et du TTL, ce qui rend les tests indépendants du temps
- **Valeurs traitées comme des données** : les caractères de contrôle et les séquences ANSI sont échappés, les boucles sont gérées et la journalisation ne lève jamais d'exception

![Les quatre thèmes de console intégrés (minimal, colored, detailed, plain) appliqués aux mêmes cinq entrées de démonstration, du plus sobre au plus détaillé](/images/projects/logger/themes)

Le thème `detailed` ajoute le niveau de chaque entrée et fonctionne avec les groupes. L'option `level` écarte les entrées moins importantes, et un format personnalisé permet de composer sa propre ligne :

![Le thème detailed à travers les groupes auth et api, avec une couleur par niveau, puis la même série filtrée par level: "warn" et mise en forme avec un format personnalisé](/images/projects/logger/levels)

## Installation {#installation}

```console
npm install @20syldev/logger.ts
```

## Utilisation {#usage}

Créez un logger, ajoutez des entrées et servez-les en quelques lignes :

```js
import { createLogger } from "@20syldev/logger.ts";

const logger = createLogger({ theme: "detailed", maxEntries: 500 });

logger.log({ method: "GET", url: "/api/users", status: 200, duration: "45ms" });

logger.serve(3000);
// → http://127.0.0.1:3000 retourne les logs au format JSON
```

Le serveur intégré supporte le filtrage via des paramètres de requête (`?status=200&method=GET&limit=50`) et expose un endpoint `/health` pour le monitoring. Le paramètre `level` y est un niveau minimum, et une cible de requête qui n'est pas une URL reçoit une erreur 400.

Le serveur vit aussi dans sa propre entrée, `@20syldev/logger.ts/serve`, pour que le module ne charge jamais `node:http` : `serve(logger, 3000)` fait la même chose que `logger.serve(3000)`.

![Le serveur intégré renvoie les logs en JSON, ici filtrés avec level=warn (avertissements et erreurs seulement), et expose un point /health pour le monitoring](/images/projects/logger/serve)
