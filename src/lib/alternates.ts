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
    return openGraphAt(path(route, locale), locale, title, description, "website");
}

/**
 * Builds the Open Graph card of a page from its address.
 *
 * @param pathname - Address of the page
 * @param locale - Language of the page
 * @param title - Title of the card
 * @param description - Description of the card
 * @param type - Kind of page the card describes
 * @returns The openGraph entry of the metadata
 */
export function openGraphAt(
    pathname: string,
    locale: Locale,
    title: string,
    description: string,
    type: "website" | "article"
): NonNullable<Metadata["openGraph"]> {
    return {
        title,
        description,
        url: `https://sylvain.sh${pathname}`,
        siteName: "Sylvain L.",
        locale: openGraphLocales[locale],
        type,
        images: [{ url: "/images/card.png" }],
    };
}

/**
 * Builds the canonical address and the language alternates of the page of a project.
 * The page exists in both languages whenever it exists, as the generation fails otherwise.
 *
 * @param id - Identifier of the project
 * @param locale - Language of the page that is described
 * @returns The alternates entry of the metadata
 */
export function projectAlternates(id: string, locale: Locale): NonNullable<Metadata["alternates"]> {
    const fr = `/projet/${id}/`;
    const en = `/en/project/${id}/`;

    return {
        canonical: locale === "en" ? en : fr,
        languages: { fr, en, "x-default": fr },
    };
}

/**
 * Builds the Open Graph card of the page of a project.
 *
 * @param id - Identifier of the project
 * @param locale - Language of the page
 * @param title - Title of the card
 * @param description - Description of the card
 * @returns The openGraph entry of the metadata
 */
export function projectOpenGraph(
    id: string,
    locale: Locale,
    title: string,
    description: string
): NonNullable<Metadata["openGraph"]> {
    const pathname = locale === "en" ? `/en/project/${id}/` : `/projet/${id}/`;
    return openGraphAt(pathname, locale, title, description, "article");
}

/**
 * Builds the canonical address and the language alternates of the page of a tech watch article.
 * The page exists in both languages whenever it exists, as the generation fails otherwise.
 *
 * @param id - Identifier of the veille
 * @param locale - Language of the page that is described
 * @returns The alternates entry of the metadata
 */
export function watchAlternates(id: string, locale: Locale): NonNullable<Metadata["alternates"]> {
    const fr = `${path("watch", "fr")}${id}/`;
    const en = `${path("watch", "en")}${id}/`;

    return {
        canonical: locale === "en" ? en : fr,
        languages: { fr, en, "x-default": fr },
    };
}

/**
 * Builds the Open Graph card of the page of a tech watch article.
 *
 * @param id - Identifier of the veille
 * @param locale - Language of the page
 * @param title - Title of the card
 * @param description - Description of the card
 * @returns The openGraph entry of the metadata
 */
export function watchOpenGraph(
    id: string,
    locale: Locale,
    title: string,
    description: string
): NonNullable<Metadata["openGraph"]> {
    return openGraphAt(`${path("watch", locale)}${id}/`, locale, title, description, "article");
}

/**
 * Builds the canonical address and the language alternates of a page of the documentation: a
 * category, a subcategory or a guide. The page exists in both languages whenever it exists, as the
 * generation fails otherwise.
 *
 * @param id - Address after the documentation landing page, e.g. "github" or "github/pages"
 * @param locale - Language of the page that is described
 * @returns The alternates entry of the metadata
 */
export function helpAlternates(id: string, locale: Locale): NonNullable<Metadata["alternates"]> {
    const fr = `${path("help", "fr")}${id}/`;
    const en = `${path("help", "en")}${id}/`;

    return {
        canonical: locale === "en" ? en : fr,
        languages: { fr, en, "x-default": fr },
    };
}

/**
 * Builds the Open Graph card of a page of the documentation.
 *
 * @param id - Address after the documentation landing page, e.g. "github" or "github/pages"
 * @param locale - Language of the page
 * @param title - Title of the card
 * @param description - Description of the card
 * @param type - Kind of page the card describes, a guide is an article
 * @returns The openGraph entry of the metadata
 */
export function helpOpenGraph(
    id: string,
    locale: Locale,
    title: string,
    description: string,
    type: "website" | "article"
): NonNullable<Metadata["openGraph"]> {
    return openGraphAt(`${path("help", locale)}${id}/`, locale, title, description, type);
}
