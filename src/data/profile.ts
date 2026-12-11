import type { Route } from "@/i18n/routes";

// Year each activity started, as stated on LinkedIn
const startedIn = { frontend: 2016, backend: 2018 };

/**
 * Counts the years elapsed between a given year and the current one.
 *
 * @param year - Year the activity started
 * @returns The number of years, which each language writes in its own words
 */
function yearsSince(year: number): number {
    return new Date().getFullYear() - year;
}

// Main profile data (identity, experience, links), the sentences live in the profile messages
export const profile = {
    name: "Sylvain L.",
    work: {
        email: "slambert@zenetys.com",
    },
    experience: {
        frontend: yearsSince(startedIn.frontend),
        backend: yearsSince(startedIn.backend),
    },
    links: {
        github: "https://github.com/20syldev",
        linkedin: "https://linkedin.com/in/sylvainlmb",
        discord: "https://discord.com/users/607163002755481602",
        sponsors: "https://github.com/sponsors/20syldev",
        google: "https://g.dev/20syl",
        npm: "https://www.npmjs.com/~20syldev",
        crates: "https://crates.io/users/20syldev",
        email: "contact@sylvain.sh",
    },
    social: {
        github: "20syldev",
        linkedin: "sylvainlmb",
        discord: "20syl",
    },
};

interface Contact {
    id:
        | "mail"
        | "github"
        | "cv"
        | "sponsors"
        | "linkedin"
        | "discord"
        | "npm"
        | "crates"
        | "google";
    icon: string;
    label: string;
    url?: string;
    route?: Route;
    action?: "copy" | "route";
}

export interface PageLink {
    id: "career" | "technologies" | "watch" | "certifications" | "badges" | "completion";
    icon: string;
    route: Route;
    counter?: "tech" | "certifications" | "badges" | "completion" | "veille";
}

// Contact links with icons and optional actions, their details live in the contact messages
export const contacts: Contact[] = [
    {
        id: "mail",
        icon: "mail",
        label: profile.links.email,
        action: "copy",
    },
    {
        id: "github",
        icon: "github",
        label: profile.social.github,
        url: profile.links.github,
    },
    {
        id: "cv",
        icon: "cv",
        label: "CV",
        action: "route",
        route: "cv",
    },
    {
        id: "sponsors",
        icon: "sponsors",
        label: "Sponsors",
        url: profile.links.sponsors,
    },
    {
        id: "linkedin",
        icon: "linkedin",
        label: profile.social.linkedin,
        url: profile.links.linkedin,
    },
    {
        id: "discord",
        icon: "discord",
        label: profile.social.discord,
        url: profile.links.discord,
    },
];

// Package registries and developer profiles, shown in their own group of the contact dialog
export const profiles: Contact[] = [
    {
        id: "npm",
        icon: "npm",
        label: "npm",
        url: profile.links.npm,
    },
    {
        id: "crates",
        icon: "crates",
        label: "crates.io",
        url: profile.links.crates,
    },
    {
        id: "google",
        icon: "google",
        label: "Google Developer",
        url: profile.links.google,
    },
];

// Internal page links displayed in the contact dialog, their labels live in the contact messages
export const pageLinks: PageLink[] = [
    {
        id: "career",
        icon: "graduation",
        route: "career",
    },
    {
        id: "technologies",
        icon: "wrench",
        route: "technologies",
        counter: "tech",
    },
    {
        id: "watch",
        icon: "veille",
        route: "watch",
        counter: "veille",
    },
    {
        id: "certifications",
        icon: "award",
        route: "certifications",
        counter: "certifications",
    },
    {
        id: "badges",
        icon: "badge",
        route: "badges",
        counter: "badges",
    },
    {
        id: "completion",
        icon: "check",
        route: "completion",
        counter: "completion",
    },
];
