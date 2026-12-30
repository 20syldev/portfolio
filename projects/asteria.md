---
name: asteria
description: "La console de mon serveur à la maison : état en direct, carte du réseau, filtrage DNS, fichiers et échéances."
longDescription: "Une console privée développée pour mon Home Lab : une phrase qui dit si tout fonctionne, une carte du réseau, un journal, le filtrage DNS, un Drive, des sites statiques, des échéances et un chat sans modèle de langue qui répond aux questions sur le serveur, par écrit ou à la voix. Interface Next.js, API Fastify sans base de données, le tout joignable uniquement par le VPN."
tags: ["Supervision", "TypeScript", "Fastify", "MCP"]
---

## À propos {#about}

**asteria** est la console que j'ai développée pour mon [Home Lab](/projet/homelab/). Elle répond d'abord à une question : est-ce que tout fonctionne ?
Elle n'est accessible que par le VPN et son dépôt est privé : les captures de cette page montrent des données inventées.

![La vue d'ensemble d'asteria : une phrase qui dit que tout fonctionne, les incidents des 30 derniers jours et les mesures du moment (données fictives)](/images/projects/asteria/overview)

## Voir l'état du serveur {#status}

- **Vue d'ensemble** : une phrase dit si tout fonctionne et ce qu'il faut regarder, avec les incidents des 30 derniers jours
- **Fiches** : chaque élément du réseau a sa page, avec son état, ses mesures sur 24 heures et 30 jours et ses événements
- **Carte** : trois vues, pour voir si tout va bien, quel chemin suit une adresse et où il casse, ou ce qui ne répond plus si un élément tombe
- **Journal** : l'historique daté du serveur, à filtrer par jour, par élément et par importance
- **Mesures honnêtes** : les changements arrivent en direct, une mesure absente s'affiche comme absente, jamais comme zéro, et une donnée ancienne est annoncée comme telle

![La page du serveur dans asteria : temps en ligne, disponibilité sur 30 jours, processeur, mémoire et réseau (données fictives)](/images/projects/asteria/server)

![La carte d'asteria : l'accès public par le tunnel Cloudflare, les appareils reliés par le VPN WireGuard au filtrage DNS et à HAProxy, et les adresses publiques et privées (données fictives)](/images/projects/homelab/map)

## Demander {#ask}

Un chat permet de poser ses questions en toutes lettres. Il n'y a **pas de modèle de langue** derrière : il reconnaît des mots connus, fautes comprises, et répond en français avec les chiffres que la console lit déjà, des dessins de la carte, des comparaisons et des classements.

- **À la voix** : la conversation peut être parlée, la reconnaissance se fait sur le serveur et le son n'est ni envoyé à un service extérieur, ni conservé
- **Recherche** : un fichier du Drive, une ligne du journal ou un nom dans le filtre ; il sait aussi résumer la page ouverte
- **Lecture seule** : le chat refuse les ordres
- **Partagé** : les conversations sont gardées sur le serveur et se retrouvent sur le téléphone comme sur l'ordinateur

![Le chat d'asteria qui répond à la question « Qui est connecté au VPN ? » avec la liste des appareils et leur présence dans la journée (données fictives)](/images/projects/asteria/chat)

## Filtrage DNS {#filtering}

La page de filtrage montre ce que fait **Blocky** : la part des requêtes bloquées, l'état des listes et le détail par appareil.
Un nom peut être bloqué directement depuis la console, et chaque règle est vérifiée une fois posée, puis annulée si la vérification échoue.

![La page de filtrage d'asteria : la part des requêtes bloquées sur 24 heures, les listes, les règles et les domaines les plus bloqués (données fictives)](/images/projects/asteria/filtering)

## Fichiers, sites et échéances {#tools}

- **Drive** : passer un fichier du téléphone au PC pour 1, 7 ou 30 jours, ou le garder plus longtemps avec une clé de sécurité physique ; un envoi coupé reprend où il en était
- **Explorateur** : parcourir des fichiers en lecture seule, avec les valeurs secrètes masquées
- **Sites** : créer de petits sites statiques sur le réseau privé, les modifier dans un éditeur de code ou envoyer une archive zip, prévisualiser, revenir à une version précédente
- **Échéances** : les dates à ne pas manquer, au mois ou en planning, avec leurs rappels sur le téléphone, des calendriers externes en lecture seule et l'expiration des certificats et des jetons

![Les échéances d'asteria au mois de janvier, avec les prochaines dates et les agendas (données fictives)](/images/projects/asteria/deadlines)

La console s'installe comme une application, a sa propre mise en page sur téléphone et une palette de recherche au clavier.
Un **serveur MCP** en lecture seule permet aussi à un assistant IA de lire son état, sans jamais voir les noms consultés par les appareils.

## Sous le capot {#stack}

- **Interface** : **Next.js 16** et **React 19** en TypeScript strict, Tailwind CSS 4 et shadcn/ui, exportée en statique
- **API** : **Fastify 5** et **zod**, sans base de données, avec des types partagés avec l'interface et les changements poussés en Server-Sent Events
- **Droits** : l'API ne lance aucune commande, les tâches sensibles passent par de petits programmes séparés sur le serveur
- **Historique** : les courbes viennent de **Prometheus**
- **Voix** : un moteur en Python autour de sherpa-onnx, avec le modèle Parakeet TDT 0.6b Ultra (Moondream et NVIDIA, CC-BY-4.0) et le détecteur de voix Silero VAD (MIT)
- **Livraison** : **GitHub Actions** publie les images Docker de l'API et du moteur vocal, que le serveur met à jour seul ; l'interface est envoyée par un script de déploiement
