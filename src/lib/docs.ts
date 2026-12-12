import { type Doc, docs } from "@/data/docs";
import type { Locale } from "@/i18n/config";
import { type Phrase, phrase } from "@/i18n/phrase";

const categoryNames: Record<string, Phrase> = {
    cryptography: { fr: "Cryptographie", en: "Cryptography" },
    design: "Design System",
    frameworks: "Frameworks",
    git: "Git",
    github: "GitHub",
    gpg: "GPG",
    hacking: "Hacking",
    hardening: "Hardening",
    linux: "Linux",
    markdown: "Markdown",
    networking: { fr: "Réseau", en: "Networking" },
    packages: "Packages",
    pfsense: "pfSense",
    rsync: "Rsync",
    ssh: "SSH",
};

/**
 * Returns the display name for a category or subcategory.
 * Falls back to capitalizing the first letter if not mapped.
 *
 * @param name - The category or subcategory key
 * @param locale - Language of the display name
 * @returns The display name
 */
export function getCategoryName(name: string, locale: Locale = "fr"): string {
    const known = categoryNames[name];
    return known ? phrase(known, locale) : name.charAt(0).toUpperCase() + name.slice(1);
}

/**
 * Finds a doc by its category and slug.
 *
 * @param category - The doc category (e.g. "github")
 * @param slug - The doc slug (e.g. "pages") or slug array (e.g. ["configuration", "namecheap"])
 * @param list - The docs to search, the French ones by default
 * @returns The matching doc, or undefined if not found
 */
export function getDoc(
    category: string,
    slug: string | string[],
    list: Doc[] = docs
): Doc | undefined {
    const slugStr = Array.isArray(slug) ? slug.join("/") : slug;
    return list.find((d) => d.category === category && d.slug === slugStr);
}

/**
 * Retrieves all docs for a given category.
 *
 * @param category - The category to filter by
 * @param list - The docs to search, the French ones by default
 * @returns Array of docs in that category
 */
export function getDocsByCategory(category: string, list: Doc[] = docs): Doc[] {
    return list.filter((d) => d.category === category);
}

/**
 * Retrieves all docs for a given category and subcategory.
 *
 * @param category - The category to filter by
 * @param subcategory - The subcategory prefix (e.g. "configuration")
 * @param list - The docs to search, the French ones by default
 * @returns Array of docs in that subcategory
 */
export function getDocsBySubcategory(
    category: string,
    subcategory: string,
    list: Doc[] = docs
): Doc[] {
    return list.filter((d) => d.category === category && d.slug.startsWith(subcategory + "/"));
}

/**
 * Retrieves all unique subcategories for a given category.
 *
 * @param category - The category to get subcategories for
 * @param list - The docs to search, the French ones by default
 * @returns Array of subcategory names
 */
export function getSubcategories(category: string, list: Doc[] = docs): string[] {
    const subcats = new Set<string>();
    list.filter((d) => d.category === category && d.slug.includes("/")).forEach((d) => {
        const parts = d.slug.split("/");
        if (parts.length > 1) {
            subcats.add(parts[0]);
        }
    });
    return Array.from(subcats);
}

/**
 * Retrieves all unique doc categories.
 *
 * @param list - The docs to search, the French ones by default
 * @returns Array of unique category names
 */
export function getDocCategories(list: Doc[] = docs): string[] {
    return [...new Set(list.map((d) => d.category))];
}

/**
 * Tells whether an address of the documentation leads to a page: a category, a subcategory or a
 * guide.
 *
 * @param id - The address after the documentation landing page, e.g. "github/configuration"
 * @param list - The docs to search, the French ones by default
 * @returns True if a guide has that address or lives below it
 */
export function hasHelpPage(id: string, list: Doc[] = docs): boolean {
    return list.some((d) => {
        const address = `${d.category}/${d.slug}`;
        return address === id || address.startsWith(`${id}/`);
    });
}
