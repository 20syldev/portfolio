import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";
import { hasPage, path, type Route } from "@/i18n/routes";

/**
 * Builds the canonical address and the language alternates of a page.
 * A page that exists in both languages names its twin, and the French page is the default for
 * the visitors whose language is neither. A page that exists in one language only is its own
 * canonical and names no twin.
 *
 * @param route - Name of the route of the page
 * @param locale - Language of the page that is described
 * @returns The alternates entry of the metadata
 */
export function alternatesFor(route: Route, locale: Locale): NonNullable<Metadata["alternates"]> {
    const canonical = path(route, locale);
    if (!hasPage(route, "fr") || !hasPage(route, "en")) return { canonical };

    return {
        canonical,
        languages: {
            fr: path(route, "fr"),
            en: path(route, "en"),
            "x-default": path(route, "fr"),
        },
    };
}

const openGraphLocales: Record<Locale, string> = { fr: "fr_FR", en: "en_US" };

/**
 * Builds the Open Graph card of a page.
 * A page that sets its own openGraph replaces the one of the layout as a whole, so the address,
 * the site name, the language and the image have to be written again on every page.
 *
 * @param route - Name of the route of the page
 * @param locale - Language of the page
 * @param title - Title of the card
 * @param description - Description of the card
 * @returns The openGraph entry of the metadata
 */
export function openGraphFor(
    route: Route,
    locale: Locale,
    title: string,
    description: string
): NonNullable<Metadata["openGraph"]> {
    return {
        title,
        description,
        url: `https://sylvain.sh${path(route, locale)}`,
        siteName: "Sylvain L.",
        locale: openGraphLocales[locale],
        type: "website",
        images: [{ url: "/images/card.png" }],
    };
}
