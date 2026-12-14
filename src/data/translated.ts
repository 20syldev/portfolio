import { type Doc, docs } from "@/data/docs";
import { type Project, projects } from "@/data/projects";
import { type Veille, veilles } from "@/data/veille";
import type { Locale } from "@/i18n/config";

import docData from "./docs-en.json";
import projectData from "./projects-en.json";
import veilleData from "./veille-en.json";

type ProjectText = Partial<
    Pick<Project, "name" | "description" | "longDescription" | "tags" | "article">
> &
    Pick<Project, "hasContent">;

type VeilleText = Partial<Pick<Veille, "description" | "keywords">>;

type DocText = Partial<Pick<Doc, "title" | "description">>;

// What the English pages change in each project, loaded from projects-en.json
const projectTexts: Record<string, ProjectText> = projectData;

// What the English entries change in each veille, loaded from veille-en.json
const veilleTexts: Record<string, VeilleText> = veilleData;

// What the English guides change in each doc, loaded from docs-en.json
const docTexts: Record<string, DocText> = docData;

/**
 * The projects with the text of their English pages.
 * The fields that do not depend on the language come from the French entries, the text and
 * whether the page has content come from the English pages. The English data only reaches the
 * browser through the provider of the /en layout, so the French pages never download it.
 */
export const translatedProjects: Project[] = projects.map((project) => ({
    ...project,
    ...projectTexts[project.id],
}));

/**
 * The veilles with the text of their English entries.
 * The title, the link and the order come from the French entries, the description and the
 * keywords come from the English ones. Like the projects, they only reach the browser through the
 * provider of the /en layout.
 */
export const translatedVeilles: Veille[] = veilles.map((veille) => ({
    ...veille,
    ...veilleTexts[veille.id],
}));

/**
 * The docs with the title and the description of their English guides.
 * The category, the slug, the order and the images come from the French guides. Like the
 * projects, they only reach the browser through the provider of the /en layout.
 */
export const translatedDocs: Doc[] = docs.map((doc) => ({
    ...doc,
    ...docTexts[doc.id],
}));

/**
 * Gives the projects in a language, for the server pages.
 *
 * @param locale - Language to read the projects in
 * @returns The projects, in their curated order
 */
export function projectsIn(locale: Locale): Project[] {
    return locale === "en" ? translatedProjects : projects;
}

/**
 * Finds a project by its identifier, for the server pages.
 *
 * @param projectId - The unique project identifier
 * @param locale - Language to read the project in
 * @returns The matching project, or undefined if not found
 */
export function getProject(projectId: string, locale: Locale = "fr"): Project | undefined {
    return projectsIn(locale).find((p) => p.id === projectId);
}

/**
 * Gives the veilles in a language, for the server pages.
 *
 * @param locale - Language to read the veilles in
 * @returns The veilles, in their curated order
 */
export function veillesIn(locale: Locale): Veille[] {
    return locale === "en" ? translatedVeilles : veilles;
}

/**
 * Finds a veille by its identifier, for the server pages.
 *
 * @param veilleId - The unique veille identifier
 * @param locale - Language to read the veille in
 * @returns The matching veille, or undefined if not found
 */
export function getVeille(veilleId: string, locale: Locale = "fr"): Veille | undefined {
    return veillesIn(locale).find((v) => v.id === veilleId);
}

/**
 * Gives the docs in a language, for the server pages.
 *
 * @param locale - Language to read the docs in
 * @returns The docs, sorted by category then by order
 */
export function docsIn(locale: Locale): Doc[] {
    return locale === "en" ? translatedDocs : docs;
}
