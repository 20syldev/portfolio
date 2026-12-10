import { defaultLocale, type Locale } from "./config";

// A route without an English path has no English page, so the French one is used
const routes = {
    home: { fr: "/", en: "/en/" },
    projects: { fr: "/repositories/", en: "/en/projects/" },
    career: { fr: "/parcours/", en: "/en/career/" },
    contact: { fr: "/me/", en: "/en/contact/" },
    cv: { fr: "/cv/", en: "/en/cv/" },
    technologies: { fr: "/tech/" },
    watch: { fr: "/veille/" },
    certifications: { fr: "/certifications/" },
    badges: { fr: "/badges/" },
    completion: { fr: "/completion/" },
    labs: { fr: "/labs/" },
    articles: { fr: "/articles/" },
    contributions: { fr: "/contributions/" },
    stats: { fr: "/stats/" },
    help: { fr: "/help/" },
    legal: { fr: "/mentions/" },
    privacy: { fr: "/confidentialite/" },
} as const satisfies Record<string, { fr: string; en?: string }>;

export type Route = keyof typeof routes;

/**
 * Gives the address of a route in a language.
 * A route that has no page in that language falls back to the French address.
 *
 * @param route - Name of the route
 * @param locale - Language the visitor reads the site in
 * @returns The path of the page, with its trailing slash
 */
export function path(route: Route, locale: Locale): string {
    const paths: { fr: string; en?: string } = routes[route];
    return paths[locale] ?? paths.fr;
}

/**
 * Tells whether a route has a page in a language of its own.
 *
 * @param route - Name of the route
 * @param locale - Language to look for
 * @returns True if the route has an address in that language
 */
export function hasPage(route: Route, locale: Locale): boolean {
    const paths: { fr: string; en?: string } = routes[route];
    return locale in paths;
}

/**
 * Finds the route that an address belongs to, in any language.
 *
 * @param pathname - Address of a page, with or without its trailing slash
 * @returns The route name and the language of the address, or null if no route has that address
 */
function routeOf(pathname: string): { route: Route; locale: Locale } | null {
    const wanted = pathname.replace(/\/+$/, "");

    for (const [route, paths] of Object.entries(routes) as [Route, Record<string, string>][]) {
        for (const [locale, address] of Object.entries(paths)) {
            if (address.replace(/\/+$/, "") === wanted) return { route, locale: locale as Locale };
        }
    }
    return null;
}

// Pages that every project has, one address prefix for each language
const projectPages = [
    { fr: "/projet/", en: "/en/project/" },
    { fr: "/card/", en: "/en/card/" },
];

/**
 * Finds the project page that an address belongs to, in any language.
 *
 * @param pathname - Address of a page, with or without its trailing slash
 * @returns The prefixes of the page and the project it shows, or null if it is not one
 */
function projectOf(pathname: string) {
    for (const page of projectPages) {
        for (const prefix of Object.values(page)) {
            const id = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : "";
            if (/^[a-z0-9-]+\/?$/.test(id)) return { page, id: id.replace(/\/$/, "") };
        }
    }
    return null;
}

/**
 * Gives the address of the same page in another language.
 * A page without a twin in that language sends the visitor to the home page of the language.
 * The page of a project has one in each language, as the generation fails otherwise, but an
 * address that only looks like one (a typo, a former identifier) has none: the caller that knows
 * the projects says which identifiers exist.
 *
 * @param pathname - Address of the page that is open
 * @param locale - Language to switch to
 * @param exists - Tells whether a project identifier has pages, every identifier does by default
 * @returns The address to open
 */
export function localize(
    pathname: string,
    locale: Locale,
    exists: (id: string) => boolean = () => true
): string {
    const found = routeOf(pathname);
    if (found) {
        return hasPage(found.route, locale) ? path(found.route, locale) : path("home", locale);
    }

    const project = projectOf(pathname);
    if (!project || !exists(project.id)) return path("home", locale);
    return `${project.page[locale]}${project.id}/`;
}

/**
 * Tells which language an address belongs to, from its first segment.
 *
 * @param pathname - Address of a page
 * @returns English under /en, the default language everywhere else
 */
export function localeOf(pathname: string): Locale {
    return /^\/en(\/|$)/.test(pathname) ? "en" : defaultLocale;
}
