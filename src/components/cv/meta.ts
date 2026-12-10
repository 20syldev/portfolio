import type { Metadata } from "next";

import { cvPdf } from "@/data/cv";
import { profile } from "@/data/profile";
import type { Locale } from "@/i18n/config";
import { path } from "@/i18n/routes";
import { getT } from "@/i18n/server";

const openGraphLocales = { fr: "fr_FR", en: "en_US" } as const satisfies Record<Locale, string>;

/**
 * Writes the title of the CV in a language, which is also the name of the downloaded PDF.
 * It carries the short name only: the full name stays on the sheet.
 *
 * @param locale - Language of the title
 * @returns The title, e.g. "Resume - Sylvain L. - Full-Stack Web Developer"
 */
export function cvTitle(locale: Locale): string {
    const t = getT("cv", locale);
    return t("meta.title", { name: profile.name, role: t("role") });
}

/**
 * Builds the metadata of the CV page of a language.
 * The page stays out of the search results, and the social cards replace the root ones as a
 * whole, so they carry the card image again.
 *
 * @param locale - Language of the page
 * @returns The title, the description, the canonical address, the PDF alternate and the cards
 */
export function cvMetadata(locale: Locale): Metadata {
    const title = cvTitle(locale);
    const description = getT("cv", locale)("meta.description");

    return {
        title,
        description,
        robots: { index: false, follow: true },
        alternates: { canonical: path("cv", locale), types: { "application/pdf": cvPdf[locale] } },
        openGraph: {
            title,
            description,
            url: `https://sylvain.sh${path("cv", locale)}`,
            siteName: profile.name,
            locale: openGraphLocales[locale],
            type: "website",
            images: [{ url: "/images/card.png" }],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: ["/images/card.png"],
        },
    };
}
