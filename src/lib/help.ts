import type { Metadata } from "next";

import type { Doc } from "@/data/docs";
import type { ContentImage } from "@/data/projects";
import { docsIn } from "@/data/translated";
import type { Locale } from "@/i18n/config";
import { getT } from "@/i18n/server";
import { helpAlternates, helpOpenGraph } from "@/lib/alternates";
import { getDocContent, getDocImages } from "@/lib/content";
import {
    getCategoryName,
    getDoc,
    getDocCategories,
    getDocsByCategory,
    getDocsBySubcategory,
    getSubcategories,
} from "@/lib/docs";

/**
 * Lists the categories of the documentation, for the static parameters of the category pages.
 * Every category has its English page too, as the guides of both languages come in pairs.
 *
 * @returns The category parameter objects
 */
export function categoryParams(): { category: string }[] {
    return getDocCategories(docsIn("fr")).map((category) => ({ category }));
}

/**
 * Lists the guides that have content and the subcategories, for the static parameters of the
 * pages below a category. Every one of them has its English page too, as the guides of both
 * languages come in pairs.
 *
 * @returns The category and slug parameter objects
 */
export function guideParams(): { category: string; slug: string[] }[] {
    const docs = docsIn("fr");
    const params = docs
        .filter((d) => d.hasContent)
        .map((d) => ({ category: d.category, slug: d.slug.split("/") }));

    const subcategories = new Map<string, Set<string>>();
    docs.filter((d) => d.slug.includes("/")).forEach((d) => {
        const category = subcategories.get(d.category) ?? new Set<string>();
        subcategories.set(d.category, category.add(d.slug.split("/")[0]));
    });

    subcategories.forEach((subcats, category) => {
        subcats.forEach((subcat) => params.push({ category, slug: [subcat] }));
    });

    return params;
}

/**
 * Builds the metadata of the page of a category.
 *
 * @param category - Category of the page
 * @param locale - Language of the page
 * @returns The title, the description, the language alternates and the Open Graph card
 */
export function categoryMetadata(category: string, locale: Locale): Metadata {
    const t = getT("help", locale);
    const name = getCategoryName(category, locale);
    const title = t("meta.category.title", { name });
    const description = t("meta.category.description", { name });

    return {
        title,
        description,
        alternates: helpAlternates(category, locale),
        openGraph: helpOpenGraph(category, locale, title, description, "website"),
    };
}

/**
 * Builds the metadata of the page of a guide or of a subcategory.
 *
 * @param category - Category of the page
 * @param slug - Rest of the address, one segment for a subcategory
 * @param locale - Language of the page
 * @returns The title, the description, the language alternates and the Open Graph card
 */
export function guideMetadata(category: string, slug: string[], locale: Locale): Metadata {
    const t = getT("help", locale);
    const docs = docsIn(locale);
    const slugStr = slug.join("/");
    const doc = getDoc(category, slugStr, docs);
    const id = `${category}/${slugStr}`;

    if (doc) {
        const title = t("meta.guide.title", { title: doc.title });
        return {
            title,
            description: doc.description,
            alternates: helpAlternates(id, locale),
            openGraph: helpOpenGraph(id, locale, title, doc.description, "article"),
        };
    }

    if (getDocsBySubcategory(category, slug[0], docs).length > 0) {
        const name = getCategoryName(slug[0], locale);
        const title = t("meta.subcategory.title", {
            name,
            category: getCategoryName(category, locale),
        });
        const description = t("meta.subcategory.description", { name });

        return {
            title,
            description,
            alternates: helpAlternates(id, locale),
            openGraph: helpOpenGraph(id, locale, title, description, "website"),
        };
    }

    return { title: t("meta.missing") };
}

/**
 * Finds what a category page lists: the guides at its root and its subcategories.
 *
 * @param category - Category of the page
 * @param locale - Language of the page
 * @returns The guides and the subcategories, or null when the category is empty or unknown
 */
export function categoryListing(category: string, locale: Locale) {
    const docs = docsIn(locale);
    const rootDocs = getDocsByCategory(category, docs).filter((doc) => !doc.slug.includes("/"));
    const subcategories = getSubcategories(category, docs);

    if (rootDocs.length === 0 && subcategories.length === 0) return null;
    return { docs: rootDocs, subcategories };
}

export type Guide =
    | { kind: "doc"; doc: Doc; content: string; images: ContentImage[] }
    | { kind: "subcategory"; name: string; docs: Doc[] };

/**
 * Finds what a page below a category shows: a guide, or the guides of a subcategory.
 *
 * @param category - Category of the page
 * @param slug - Rest of the address, one segment for a subcategory
 * @param locale - Language of the page
 * @returns The guide with its content and images, the subcategory with its guides, or null when
 *   the address leads nowhere
 */
export function findGuide(category: string, slug: string[], locale: Locale): Guide | null {
    const docs = docsIn(locale);
    const doc = getDoc(category, slug, docs);
    const content = doc?.hasContent ? getDocContent(doc.id, locale) : null;

    if (doc && content) {
        return { kind: "doc", doc, content, images: getDocImages(doc.id, locale) };
    }

    if (slug.length === 1) {
        const subDocs = getDocsBySubcategory(category, slug[0], docs);
        if (subDocs.length > 0) return { kind: "subcategory", name: slug[0], docs: subDocs };
    }

    return null;
}
