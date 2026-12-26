import { defaultLocale, type Locale } from "./config";

// A route without an English path has no English page, so the French one is used
const routes = {
    home: { fr: "/", en: "/en/" },
    projects: { fr: "/repositories/", en: "/en/projects/" },
    career: { fr: "/parcours/", en: "/en/career/" },
    contact: { fr: "/contact/", en: "/en/contact/" },
    cv: { fr: "/cv/", en: "/en/cv/" },
    technologies: { fr: "/tech/", en: "/en/tech/" },
    watch: { fr: "/veille/", en: "/en/watch/" },
    certifications: { fr: "/certifications/", en: "/en/certifications/" },
    badges: { fr: "/badges/", en: "/en/badges/" },
    completion: { fr: "/completion/", en: "/en/completion/" },
    labs: { fr: "/labs/", en: "/en/labs/" },
    articles: { fr: "/articles/", en: "/en/articles/" },
    contributions: { fr: "/contributions/", en: "/en/contributions/" },
    stats: { fr: "/stats/", en: "/en/stats/" },
    help: { fr: "/help/", en: "/en/help/" },
    legal: { fr: "/mentions/", en: "/en/legal/" },
    privacy: { fr: "/confidentialite/", en: "/en/privacy/" },
} as const satisfies Record<string, { fr: string; en?: string }>;

export type Route = keyof typeof routes;

/**
 * English addresses that forward to the page of a route.
 * They are the French slugs, which a visitor may type after /en, and the addresses that were
 * published before a rename. The name is the one the redirection notice shows.
 */
export const aliases: { slug: string; route: Route; name: string }[] = [
    { slug: "repositories", route: "projects", name: "Projects" },
    { slug: "parcours", route: "career", name: "Career" },
    { slug: "veille", route: "watch", name: "Watch" },
    { slug: "mentions", route: "legal", name: "Legal notice" },
    { slug: "confidentialite", route: "privacy", name: "Privacy policy" },
    { slug: "technologies", route: "technologies", name: "Technologies" },
];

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

/**
 * Kinds of page that exist once per item.
 * A project, a tech watch article, or a page of the documentation, which is a category, a
 * subcategory or a guide.
 */
export type PageKind = "project" | "watch" | "help";

/**
 * Pages that every item has, one prefix per language.
 * The identifier of a documentation page is the rest of its address, which holds slashes, and a
 * missing one falls back to the landing page.
 */
const itemPages: {
    kind: PageKind;
    fr: string;
    en: string;
    nested?: boolean;
    fallback?: Route;
}[] = [
    { kind: "project", fr: "/projet/", en: "/en/project/" },
    { kind: "project", fr: "/card/", en: "/en/card/" },
    { kind: "watch", fr: "/veille/", en: "/en/watch/" },
    { kind: "help", fr: "/help/", en: "/en/help/", nested: true, fallback: "help" },
];

/**
 * Pairs the addresses whose words and /en disagree with the page they stand for: an English
 * address typed without its /en goes to the French page, and /en typed before the French words of
 * an item goes to the English one. Item pages come as prefixes, which end with a slash.
 *
 * @returns The pairs of the single pages, without their trailing slash, and those of the items
 */
export function crossedPaths() {
    const bare = (address: string) => address.replace(/^\/en/, "");
    const trim = (address: string) => address.replace(/\/$/, "");

    const single = [
        ...Object.values(routes).map(({ fr, en }) => [trim(bare(en)), fr]),
        ...aliases.map(({ slug, route }) => [`/${slug}`, routes[route].fr]),
    ];
    const items = itemPages.flatMap(({ fr, en }) => [
        [bare(en), fr],
        [`/en${fr}`, en],
    ]);

    return {
        pages: single.filter(([from, to]) => from && from !== trim(to)),
        items: items.filter(([from, to]) => from !== to),
    };
}

const flatId = /^[a-z0-9-]+\/?$/;
const nestedId = /^[a-z0-9-]+(\/[a-z0-9-]+)*\/?$/;

/**
 * Finds the page of an item that an address belongs to, in any language.
 *
 * @param pathname - Address of a page, with or without its trailing slash
 * @returns The kind and the prefixes of the page and the identifier of the item it shows, or null
 *   if it is not one
 */
function itemOf(pathname: string) {
    for (const page of itemPages) {
        for (const prefix of [page.fr, page.en]) {
            const id = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : "";
            if ((page.nested ? nestedId : flatId).test(id)) {
                return { page, id: id.replace(/\/$/, "") };
            }
        }
    }
    return null;
}

/**
 * Gives the address of the same page in another language.
 * A page without a twin in that language sends the visitor to the home page of the language.
 * The page of a project, of a tech watch article or of the documentation has one in each
 * language, as the generation fails otherwise, but an address that only looks like one (a typo, a
 * former identifier) has none: the caller that knows the items says which identifiers exist, and
 * the visitor lands on the home page, or on the documentation landing page for a documentation
 * address.
 *
 * @param pathname - Address of the page that is open
 * @param locale - Language to switch to
 * @param exists - Tells whether an identifier has pages for a kind of page, every identifier does
 *   by default. The identifier of a documentation page is its category, then its subcategory and
 *   its slug, joined by slashes
 * @returns The address to open
 */
export function localize(
    pathname: string,
    locale: Locale,
    exists: (id: string, kind: PageKind) => boolean = () => true
): string {
    const found = routeOf(pathname);
    if (found) {
        return hasPage(found.route, locale) ? path(found.route, locale) : path("home", locale);
    }

    const item = itemOf(pathname);
    if (!item) return path("home", locale);
    if (!exists(item.id, item.page.kind)) return path(item.page.fallback ?? "home", locale);
    return `${item.page[locale]}${item.id}/`;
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
