import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Doc } from "@/components/layout/doc";
import { Redirect } from "@/components/utils/redirect";
import { projects } from "@/data/projects";
import { renamedProjects } from "@/data/redirects";
import { getProject } from "@/data/translated";
import { projectAlternates, projectOpenGraph } from "@/lib/alternates";
import { getProjectContent, getProjectImages } from "@/lib/content";
import { redirectMetadata } from "@/lib/redirect";

export const dynamicParams = false;

interface Props {
    params: Promise<{ id: string }>;
}

/**
 * Generates static parameters for all project documentation pages at build time.
 * The former IDs of renamed projects are included, they redirect to the current page.
 *
 * @returns Array of project ID parameter objects for projects with content
 */
export async function generateStaticParams() {
    const current = projects.filter((p) => p.hasContent).map((p) => p.id);
    const former = Object.entries(renamedProjects)
        .filter(([, id]) => current.includes(id))
        .map(([oldId]) => oldId);
    return [...current, ...former].map((id) => ({ id }));
}

/**
 * Generates metadata for the project documentation page.
 * A former ID of a renamed project gets the redirection metadata of the page that replaced it.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns Page metadata with title, description and OpenGraph data
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const project = getProject(id);

    if (renamedProjects[id]) {
        const current = renamedProjects[id];
        return redirectMetadata(getProject(current)?.name ?? current, `/projet/${current}/`);
    }

    if (!project) {
        return { title: "Projet non trouvé" };
    }

    return {
        title: `${project.name} - Sylvain L.`,
        description: project.description,
        alternates: projectAlternates(id, "fr"),
        openGraph: projectOpenGraph(id, "fr", `${project.name} - Sylvain L.`, project.description),
    };
}

/**
 * Full-page project documentation view with sidebar navigation.
 * A former ID of a renamed project redirects to the page of its current ID.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns The rendered documentation page
 */
export default async function Page({ params }: Props) {
    const { id } = await params;
    const current = renamedProjects[id];
    if (current) {
        return <Redirect to={`/projet/${current}/`} name={getProject(current)?.name ?? current} />;
    }

    const project = getProject(id);
    const content = getProjectContent(id);

    if (!project || !content) {
        notFound();
    }

    return <Doc project={project} content={content} images={getProjectImages(id)} />;
}
