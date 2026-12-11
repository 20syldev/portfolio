// Zenetys blog articles laid out and integrated during the work-study program.
import type { Phrase } from "@/i18n/phrase";

export interface Article {
    title: Phrase;
    url: string;
    date: string;
}

export const blog = "https://www.zenetys.com/actu/";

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
