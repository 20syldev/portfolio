import type { Project } from "@/data/projects";
import type { ProjectStatus } from "@/hooks/status";
import type { Locale } from "@/i18n/config";

export { projectOrder } from "@/lib/order";

/**
 * Builds the internal URL of a project: its page when it has content, its card otherwise.
 * Both follow the language of the page that links to them.
 *
 * @param project - The project to link to
 * @param locale - Language of the page that links to it
 * @returns The project page or card pathname
 */
export function projectPath(project: Project, locale: Locale = "fr"): string {
    if (locale === "en") return `/en/${project.hasContent ? "project" : "card"}/${project.id}/`;
    return project.hasContent ? `/projet/${project.id}` : `/card/${project.id}/`;
}

// Order of the statuses on the featured grid, anything without one comes after them
const statusRank: Record<string, number> = { new: 0, updated: 1, patched: 2, wip: 3 };

/**
 * Puts the projects that carry a status first: new, then updated, then patched, then in progress.
 * The sort is stable, so the curated order still decides between two projects of the same rank,
 * and an archived project stays last whatever its status.
 *
 * @param list - Projects in their curated order
 * @param getStatus - Returns the status of a project from its identifier
 * @returns A new list, sorted by status rank
 */
export function sortByStatus(
    list: Project[],
    getStatus: (projectId: string) => ProjectStatus
): Project[] {
    const rank = (project: Project) => {
        if (project.archived) return Number.MAX_SAFE_INTEGER;
        return statusRank[getStatus(project.id) ?? ""] ?? Object.keys(statusRank).length;
    };
    return [...list].sort((a, b) => rank(a) - rank(b));
}
