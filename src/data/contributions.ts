// Contributions to open-source projects, including pull requests and issues.
import type { Phrase } from "@/i18n/phrase";

export interface Contribution {
    repo: string;
    title: string;
    number: string;
    url: string;
    description: Phrase;
    reason: Phrase;
    language: string;
    type: "pr" | "issue";
    status: "open" | "closed" | "merged" | "resolved";
}

export const contributions: Contribution[] = [
    {
        repo: "rsyslog/rsyslog",
        title: "add split() function",
        number: "6384",
        url: "https://github.com/rsyslog/rsyslog/pull/6384",
        description: {
            fr: "Fonction RainerScript pour parser des chaînes délimitées en tableaux JSON",
            en: "RainerScript function to parse delimited strings into JSON arrays",
        },
        reason: {
            fr: "Besoin interne Zenetys pour traiter des logs multi-valeurs dans un pipeline rsyslog",
            en: "Internal Zenetys need to process multi-value logs in an rsyslog pipeline",
        },
        language: "C",
        type: "pr",
        status: "merged",
    },
    {
        repo: "rsyslog/rsyslog",
        title: "add append_json() function",
        number: "6385",
        url: "https://github.com/rsyslog/rsyslog/pull/6385",
        description: {
            fr: "Fonction RainerScript pour construire dynamiquement des structures JSON",
            en: "RainerScript function to dynamically build JSON structures",
        },
        reason: {
            fr: "Besoin interne Zenetys pour enrichir des messages syslog avec des métadonnées JSON",
            en: "Internal Zenetys need to enrich syslog messages with JSON metadata",
        },
        language: "C",
        type: "pr",
        status: "merged",
    },
    {
        repo: "wazuh/wazuh",
        title: "Include source IP in wazuh-remoted log messages",
        number: "35358",
        url: "https://github.com/wazuh/wazuh/pull/35358",
        description: {
            fr: "Ajout de l'IP source dans les messages de warning de wazuh-remoted",
            en: "Added the source IP to the wazuh-remoted warning messages",
        },
        reason: {
            fr: "Faciliter l'investigation des problèmes de connexion en identifiant la source directement dans les logs",
            en: "Make connection issues easier to investigate by identifying the source directly in the logs",
        },
        language: "C",
        type: "pr",
        status: "merged",
    },
    {
        repo: "wazuh/wazuh-dashboard-plugins",
        title: "Remove toLowerCase on level to fix crash and key mismatch",
        number: "8287",
        url: "https://github.com/wazuh/wazuh-dashboard-plugins/pull/8287",
        description: {
            fr: "Suppression de .toLowerCase() sur errorLog.level dans ErrorOrchestratorBase.storeError()",
            en: "Removed .toLowerCase() on errorLog.level in ErrorOrchestratorBase.storeError()",
        },
        reason: {
            fr: ".toLowerCase() sur une valeur undefined causait un TypeError, et la conversion empêchait la correspondance avec les clés uppercase de winstonLevelDict",
            en: ".toLowerCase() on an undefined value caused a TypeError, and the conversion prevented matching the uppercase keys of winstonLevelDict",
        },
        language: "TypeScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "wazuh/wazuh-dashboard-plugins",
        title: "Show dash for epoch-zero registration date",
        number: "8288",
        url: "https://github.com/wazuh/wazuh-dashboard-plugins/pull/8288",
        description: {
            fr: "Affichage d'un tiret au lieu de la date epoch (1970-01-01) dans la colonne Registration date du tableau des agents",
            en: "Show a dash instead of the epoch date (1970-01-01) in the Registration date column of the agents table",
        },
        reason: {
            fr: "Les agents non enregistrés via authd ont dateAdd à l'epoch zéro, une valeur sentinelle affichée à tort comme une vraie date",
            en: "Agents not registered through authd have a dateAdd of epoch zero, a sentinel value wrongly displayed as a real date",
        },
        language: "TypeScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "ChromeDevTools/chrome-devtools-mcp",
        title: "fix: skip frozen/discarded targets in page enumeration",
        number: "1841",
        url: "https://github.com/ChromeDevTools/chrome-devtools-mcp/pull/1841",
        description: {
            fr: "Remplacement de browser.pages() par une itération par-target avec try/catch pour résister aux onglets gelés",
            en: "Replaced browser.pages() with a per-target iteration with try/catch to cope with frozen tabs",
        },
        reason: {
            fr: "Les onglets en arrière-plan frozen/discardés par Chrome ne répondent pas aux commandes CDP et faisaient planter l'énumération entière",
            en: "Background tabs frozen or discarded by Chrome do not answer CDP commands and made the whole enumeration crash",
        },
        language: "TypeScript",
        type: "pr",
        status: "closed",
    },
    {
        repo: "vercel/next.js",
        title: "Resolve ESM-only plugins passed as strings",
        number: "92576",
        url: "https://github.com/vercel/next.js/pull/92576",
        description: {
            fr: "Fallback vers import() quand require.resolve() échoue avec ERR_PACKAGE_PATH_NOT_EXPORTED dans @next/mdx",
            en: "Fall back to import() when require.resolve() fails with ERR_PACKAGE_PATH_NOT_EXPORTED in @next/mdx",
        },
        reason: {
            fr: 'Les packages ESM-only sans condition "require" dans leurs exports échouaient lors du chargement de plugins MDX passés en string',
            en: 'ESM-only packages without a "require" condition in their exports failed when loading MDX plugins passed as strings',
        },
        language: "JavaScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "vercel/next-devtools-mcp",
        title: "Close MCP transport gracefully on shutdown",
        number: "131",
        url: "https://github.com/vercel/next-devtools-mcp/pull/131",
        description: {
            fr: "Fermeture propre du transport MCP via await server.close() avant process.exit(), suppression des handlers SIGTERM dupliqués",
            en: "Graceful close of the MCP transport with await server.close() before process.exit(), and removal of the duplicate SIGTERM handlers",
        },
        reason: {
            fr: "L'arrêt abrupt du transport causait un faux message d'erreur dans l'hôte MCP à chaque fin de session",
            en: "The abrupt shutdown of the transport caused a false error message in the MCP host at the end of every session",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "antfu/nuxt-mcp-dev",
        title: "Use project directory name as MCP server name in monorepos",
        number: "43",
        url: "https://github.com/antfu/nuxt-mcp-dev/pull/43",
        description: {
            fr: "Dérivation du nom du serveur MCP depuis basename(rootDir) au lieu de la valeur hardcodée 'nuxt'",
            en: "Derive the MCP server name from basename(rootDir) instead of the hardcoded value 'nuxt'",
        },
        reason: {
            fr: 'Dans un monorepo, toutes les apps écrasaient la même clé "nuxt" dans les configs MCP, ne laissant qu\'un seul serveur enregistré',
            en: 'In a monorepo, all the apps overwrote the same "nuxt" key in the MCP configs, leaving only one registered server',
        },
        language: "TypeScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "drawdb-io/drawdb",
        title: "fix: correct typo 'realtionship' in meta description",
        number: "997",
        url: "https://github.com/drawdb-io/drawdb/pull/997",
        description: {
            fr: "Correction de la faute de frappe 'realtionship' dans la meta description",
            en: "Fixed the typo 'realtionship' in the meta description",
        },
        reason: {
            fr: "Typo dans le contenu SEO visible dans les aperçus de liens et résultats de recherche",
            en: "Typo in the SEO content, visible in link previews and search results",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "drawdb-io/drawdb",
        title: "fix: suppress redundant UNIQUE on primary key fields in SQL exports",
        number: "998",
        url: "https://github.com/drawdb-io/drawdb/pull/998",
        description: {
            fr: "Suppression des contraintes UNIQUE redondantes sur les champs clés primaires dans les exports SQL",
            en: "Removed the redundant UNIQUE constraints on primary key fields in SQL exports",
        },
        reason: {
            fr: "Une clé primaire est déjà unique par définition — les dupliquer dans le DDL généré causait des erreurs sur certains SGBD",
            en: "A primary key is already unique by definition: duplicating it in the generated DDL caused errors on some DBMS",
        },
        language: "TypeScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "drawdb-io/drawdb",
        title: "fix: offset new elements to prevent overlap at same position",
        number: "999",
        url: "https://github.com/drawdb-io/drawdb/pull/999",
        description: {
            fr: "Décalage automatique des nouveaux éléments ajoutés au même emplacement pour éviter les chevauchements",
            en: "Automatic offset of new elements added at the same position to avoid overlaps",
        },
        reason: {
            fr: "Créer plusieurs tables sans déplacer les précédentes les empilait exactement au même point, rendant les éléments inaccessibles",
            en: "Creating several tables without moving the previous ones stacked them at exactly the same point, making the elements unreachable",
        },
        language: "TypeScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "drawdb-io/drawdb",
        title: "fix: align Markdown export table columns with consistent padding",
        number: "1000",
        url: "https://github.com/drawdb-io/drawdb/pull/1000",
        description: {
            fr: "Alignement des colonnes dans les exports Markdown avec un padding uniforme",
            en: "Aligned the columns of Markdown exports with a uniform padding",
        },
        reason: {
            fr: "Les tables exportées en Markdown avaient des colonnes mal alignées selon la largeur du contenu",
            en: "Tables exported to Markdown had misaligned columns depending on the width of the content",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "drawdb-io/drawdb",
        title: "fix: correct FK direction when dragging from parent to child table",
        number: "1001",
        url: "https://github.com/drawdb-io/drawdb/pull/1001",
        description: {
            fr: "Correction du sens de la clé étrangère lors d'un drag de la table parente vers l'enfant",
            en: "Fixed the direction of the foreign key when dragging from the parent table to the child",
        },
        reason: {
            fr: "La direction de la FK était inversée — créer une relation en partant de la table parente produisait une FK dans le mauvais sens",
            en: "The direction of the FK was reversed: creating a relationship starting from the parent table produced an FK pointing the wrong way",
        },
        language: "TypeScript",
        type: "pr",
        status: "open",
    },
    {
        repo: "drawdb-io/drawdb",
        title: "fix: add missing pipe delimiters in Markdown table rows",
        number: "1002",
        url: "https://github.com/drawdb-io/drawdb/pull/1002",
        description: {
            fr: "Correction d'une régression introduite par #1000 — les lignes suivantes à la première n'avaient plus le délimiteur `|` de tête dans les exports Markdown",
            en: "Fix for a regression introduced by #1000: the rows after the first one lost their leading `|` delimiter in Markdown exports",
        },
        reason: {
            fr: "Les tables Markdown exportées étaient malformées dès la deuxième ligne de données, cassant le rendu dans tous les viewers Markdown",
            en: "Exported Markdown tables were malformed from the second data row on, breaking the rendering in every Markdown viewer",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "AutoDarkMode/Windows-Auto-Night-Mode",
        title: "Add PowerToys Light Switch conflict warning",
        number: "1218",
        url: "https://github.com/AutoDarkMode/Windows-Auto-Night-Mode/pull/1218",
        description: {
            fr: "Détection du conflit avec PowerToys Light Switch — affiche une InfoBar d'avertissement dans les Settings si le service PowerToys.LightSwitchService est actif",
            en: "Detection of the conflict with PowerToys Light Switch: shows a warning InfoBar in Settings when the PowerToys.LightSwitchService service is running",
        },
        reason: {
            fr: "Les deux services se conflictent lors du changement automatique de thème, sans aucun avertissement pour l'utilisateur (issue #1120)",
            en: "The two services conflict when the theme switches automatically, with no warning for the user (issue #1120)",
        },
        language: "C#",
        type: "pr",
        status: "merged",
    },
    {
        repo: "phare/sloggo",
        title: "fix(live): restore polling when no new logs are available",
        number: "14",
        url: "https://github.com/phare/sloggo/pull/14",
        description: {
            fr: "Correction du polling live qui s'arrêtait définitivement après le premier intervalle sans nouveaux logs",
            en: "Fixed the live polling that stopped for good after the first interval without new logs",
        },
        reason: {
            fr: "getPreviousPageParam retournait null sur un résultat vide, marquant hasPreviousPage à false et rendant les appels fetchPreviousPage() inopérants",
            en: "getPreviousPageParam returned null on an empty result, which set hasPreviousPage to false and made fetchPreviousPage() calls ineffective",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "mintlify/components",
        title: "fix(accordion): remove unintended clipboard copy on open",
        number: "234",
        url: "https://github.com/mintlify/components/pull/234",
        description: {
            fr: "Suppression de la copie silencieuse de l'URL dans le presse-papiers à chaque ouverture/fermeture d'un accordion",
            en: "Removed the silent copy of the URL to the clipboard every time an accordion is opened or closed",
        },
        reason: {
            fr: "copyToClipboard(newUrl) écrasait le presse-papiers de l'utilisateur à son insu — le deep-link par hash fonctionne déjà via replaceState",
            en: "copyToClipboard(newUrl) overwrote the user's clipboard without their knowledge, and the hash deep link already works through replaceState",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "mintlify/components",
        title: "fix(code-group): add TOML language preset to fix missing icon",
        number: "235",
        url: "https://github.com/mintlify/components/pull/235",
        description: {
            fr: "Ajout du preset TOML dans SNIPPET_PRESETS pour corriger l'icône manquante dans CodeGroup",
            en: "Added the TOML preset to SNIPPET_PRESETS to fix the missing icon in CodeGroup",
        },
        reason: {
            fr: "L'absence d'entrée toml dans les presets faisait fallback sur l'icône YAML au lieu de TOML",
            en: "With no toml entry in the presets, the icon fell back to YAML instead of TOML",
        },
        language: "TypeScript",
        type: "pr",
        status: "merged",
    },
    {
        repo: "spicetify/docs",
        title: "[Bug]: Broken relative link in themes.md: ./marketplace.md should be ./marketplace",
        number: "221",
        url: "https://github.com/spicetify/docs/issues/221",
        description: {
            fr: "Signalement d'un lien relatif cassé dans themes.md — `./marketplace.md` causait une 404 sur le site rendu, corrigé en `./marketplace`",
            en: "Report of a broken relative link in themes.md: `./marketplace.md` caused a 404 on the rendered site, fixed as `./marketplace`",
        },
        reason: {
            fr: "L'extension `.md` dans les liens relatifs Docusaurus génère une 404 — le routeur s'attend à un chemin sans extension",
            en: "The `.md` extension in Docusaurus relative links generates a 404, as the router expects a path without extension",
        },
        language: "Markdown",
        type: "issue",
        status: "resolved",
    },
    {
        repo: "tiagozip/cap",
        title: "fix(server): skip signal handler registration when using custom storage",
        number: "236",
        url: "https://github.com/tiagozip/cap/pull/236",
        description: {
            fr: "Conditionnement de l'enregistrement des signal handlers (SIGINT, SIGTERM, SIGQUIT, beforeExit) au même guard que _loadTokens(), pour ne les activer qu'avec le stockage filesystem",
            en: "The registration of the signal handlers (SIGINT, SIGTERM, SIGQUIT, beforeExit) now sits behind the same guard as _loadTokens(), so they are only enabled with filesystem storage",
        },
        reason: {
            fr: "Sans cette garde, chaque instance Cap enregistrait des handlers inconditionnellement — causant des appels process.exit() parasites, des handlers concurrents et une accumulation de listeners",
            en: "Without this guard, every Cap instance registered handlers unconditionally, causing spurious process.exit() calls, concurrent handlers and a buildup of listeners",
        },
        language: "TypeScript",
        type: "pr",
        status: "closed",
    },
];
