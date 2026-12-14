// Zenetys blog articles of the work-study program: the ones I wrote and the ones I laid out.
import type { Locale } from "@/i18n/config";
import type { Phrase } from "@/i18n/phrase";

export interface Article {
    title: Phrase;
    url: string;
    date: string;
}

export interface WrittenArticle {
    title: Phrase;
    description: Phrase;
    url: Phrase;
    date: string;
    minutes: Record<Locale, number>;
    cover: string;
}

export const blog = "https://www.zenetys.com/actu/";

export const written: WrittenArticle[] = [
    {
        title: {
            fr: "HYOAI de la 1.1 à la 1.7 : comparaison, outils, MCP, projets et widget intégré",
            en: "HYOAI from 1.1 to 1.7: compare mode, tools, MCP, projects and the embedded widget",
        },
        description: {
            fr: "Dix-sept versions, de la 1.1.0 à la 1.7.1, avec six pull requests de trois contributeurs externes dont cinq reprises en tout ou partie : comparaison fiabilisée, outils avec validation, serveurs MCP, réglages revus, projets, widget intégré, animations.",
            en: "Seventeen versions, from 1.1.0 to 1.7.1, with six pull requests from three outside contributors, five of them taken in whole or in part: a more reliable compare mode, tools with approval, MCP servers, redesigned settings, projects, an embedded widget, animations.",
        },
        url: {
            fr: "https://www.zenetys.com/actu/hyoai-de-la-1-1-a-la-1-7-comparaison-outils-mcp-projets-et-widget-integre/",
            en: "https://www.zenetys.com/en/news/hyoai-from-1-1-to-1-7-compare-mode-tools-mcp-projects-and-the-embedded-widget/",
        },
        date: "2026-11-23",
        minutes: { fr: 14, en: 13 },
        cover: "/images/articles/hyoai.webp",
    },
    {
        title: {
            fr: "HYOAI : un client de chat IA sans backend, dans le navigateur",
            en: "HYOAI: an AI chat client with no backend, in the browser",
        },
        description: {
            fr: "HYOAI (Host Your Own AI), le client de chat IA open source de Zenetys : une application entièrement statique, le navigateur parle directement au serveur d'inférence et les conversations restent stockées en local.",
            en: "HYOAI (Host Your Own AI), the open-source AI chat client of Zenetys: a 100% static application, the browser talks directly to the inference server and conversations remain stored locally.",
        },
        url: {
            fr: "https://www.zenetys.com/actu/hyoai-un-client-de-chat-ia-sans-backend-dans-le-navigateur/",
            en: "https://www.zenetys.com/en/news/hyoai-an-ai-chat-client-with-no-backend-in-the-browser/",
        },
        date: "2026-08-26",
        minutes: { fr: 12, en: 11 },
        cover: "/images/articles/hyoai.webp",
    },
];

export const articles: Article[] = [
    {
        title: { fr: "Sécurisation minimale d'un site web", en: "Minimum security for a website" },
        url: "https://www.zenetys.com/actu/securisation-minimale-dun-site-web/",
        date: "2026-03-04",
    },
    {
        title: {
            fr: "Usages pro et perso : les bons réflexes",
            en: "Work and personal use: the right habits",
        },
        url: "https://www.zenetys.com/actu/usages-pro-et-perso-les-bons-reflexes/",
        date: "2025-09-03",
    },
    {
        title: { fr: "Bonnes pratiques pour le télétravail", en: "Best practices for remote work" },
        url: "https://www.zenetys.com/actu/bonnes-pratiques-pour-le-teletravail/",
        date: "2025-08-06",
    },
    {
        title: { fr: "Maîtriser vos sauvegardes de données", en: "Mastering your data backups" },
        url: "https://www.zenetys.com/actu/maitriser-vos-sauvegardes-de-donnees/",
        date: "2025-07-02",
    },
    {
        title: {
            fr: "Gérer vos mots de passe efficacement",
            en: "Managing your passwords effectively",
        },
        url: "https://www.zenetys.com/actu/gerer-vos-mots-de-passe-efficacement/",
        date: "2025-06-04",
    },
    {
        title: {
            fr: "Comprendre et appliquer vos mises à jour",
            en: "Understanding and applying your updates",
        },
        url: "https://www.zenetys.com/actu/comprendre-et-appliquer-vos-mises-a-jour/",
        date: "2025-05-07",
    },
    {
        title: { fr: "Se protéger de l'hameçonnage", en: "Protecting yourself from phishing" },
        url: "https://www.zenetys.com/actu/se-proteger-de-lhameconnage/",
        date: "2025-04-02",
    },
    {
        title: { fr: "Réagir face à une cyberattaque", en: "Responding to a cyberattack" },
        url: "https://www.zenetys.com/actu/reagir-face-a-une-cyberattaque/",
        date: "2025-03-05",
    },
    {
        title: {
            fr: "Consignes d'urgence face à une cyberattaque",
            en: "Emergency instructions in the face of a cyberattack",
        },
        url: "https://www.zenetys.com/actu/consignes-durgence-face-a-une-cyberattaque/",
        date: "2025-02-05",
    },
];
