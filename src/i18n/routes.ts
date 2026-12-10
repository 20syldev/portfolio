import type { Locale } from "./config";

// A route without an English path has no English page, so the French one is used
export const routes = {
    home: { fr: "/", en: "/en/" },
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
