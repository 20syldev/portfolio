import { docs } from "@/data/docs";
import englishDocsContent from "@/data/docs-content-en.json";
import docsContent from "@/data/docs-content.json";
import englishDocsImages from "@/data/docs-images-en.json";
import type { ContentImage } from "@/data/projects";
import englishContent from "@/data/projects-content-en.json";
import projectsContent from "@/data/projects-content.json";
import englishImages from "@/data/projects-images-en.json";
import projectsImages from "@/data/projects-images.json";
import englishVeilleContent from "@/data/veille-content-en.json";
import veilleContent from "@/data/veille-content.json";
import type { Locale } from "@/i18n/config";

const docsText: Record<Locale, Record<string, string>> = {
    fr: docsContent,
    en: englishDocsContent,
};
const docsMedia: Record<Locale, Record<string, ContentImage[]>> = {
    fr: Object.fromEntries(docs.flatMap((d) => (d.images ? [[d.id, d.images]] : []))),
    en: englishDocsImages,
};
const projectsText: Record<Locale, Record<string, string>> = {
    fr: projectsContent,
    en: englishContent,
};
const projectsMedia: Record<Locale, Record<string, ContentImage[]>> = {
    fr: projectsImages,
    en: englishImages,
};
const veilleText: Record<Locale, Record<string, string>> = {
    fr: veilleContent,
    en: englishVeilleContent,
};

/**
 * Retrieves the markdown content of a doc by its identifier.
 * Kept apart from the doc index so that only the server pages, which pass one page on, import it.
 *
 * @param docId - The unique doc identifier
 * @param locale - Language of the page
 * @returns The doc markdown content, or null if the doc has none
 */
export function getDocContent(docId: string, locale: Locale = "fr"): string | null {
    return docsText[locale][docId] ?? null;
}

/**
 * Retrieves the images placed in the markdown of a doc.
 *
 * @param docId - The unique doc identifier
 * @param locale - Language of the page, which gives the alternative text of the images
 * @returns The images in reading order, empty when the doc has none
 */
export function getDocImages(docId: string, locale: Locale = "fr"): ContentImage[] {
    return docsMedia[locale][docId] ?? [];
}

/**
 * Retrieves the markdown content of a project by its identifier.
 *
 * @param projectId - The unique project identifier
 * @param locale - Language of the page
 * @returns The project markdown content, or null if the project has none
 */
export function getProjectContent(projectId: string, locale: Locale = "fr"): string | null {
    return projectsText[locale][projectId] ?? null;
}

/**
 * Retrieves the images placed in the markdown of a project.
 * Kept apart from the project index so that the home bundle does not carry them.
 *
 * @param projectId - The unique project identifier
 * @param locale - Language of the page, which gives the alternative text of the images
 * @returns The images in reading order, empty when the project has none
 */
export function getProjectImages(projectId: string, locale: Locale = "fr"): ContentImage[] {
    return projectsMedia[locale][projectId] ?? [];
}

/**
 * Retrieves the markdown content of a veille article by its identifier.
 *
 * @param veilleId - The unique veille identifier
 * @param locale - Language of the page
 * @returns The veille markdown content, or null if the article has none
 */
export function getVeilleContent(veilleId: string, locale: Locale = "fr"): string | null {
    return veilleText[locale][veilleId] ?? null;
}
