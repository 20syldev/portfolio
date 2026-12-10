import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Doc } from "@/components/layout/doc";
import { getProject, projectsIn } from "@/data/translated";
import { projectAlternates, projectOpenGraph } from "@/lib/alternates";
import { getProjectContent, getProjectImages } from "@/lib/content";

export const dynamicParams = false;

interface Props {
    params: Promise<{ id: string }>;
}

/**
 * Generates static parameters for all English project pages at build time.
 * The former IDs of renamed projects have no English page, they never existed in English.
 *
 * @returns Array of project ID parameter objects for projects with content
 */
export async function generateStaticParams() {
    return projectsIn("en")
        .filter((p) => p.hasContent)
        .map((p) => ({ id: p.id }));
}

/**
 * Generates metadata for the English project documentation page.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns Page metadata with title, description, language alternates and Open Graph data
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const project = getProject(id, "en");

    if (!project) {
        return { title: "Project not found" };
    }

    return {
        title: `${project.name} - Sylvain L.`,
        description: project.description,
        alternates: projectAlternates(id, "en"),
        openGraph: projectOpenGraph(id, "en", `${project.name} - Sylvain L.`, project.description),
    };
}

/**
 * Full-page documentation of a project, in English.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns The rendered documentation page
 */
export default async function Page({ params }: Props) {
    const { id } = await params;
    const project = getProject(id, "en");
    const content = getProjectContent(id, "en");

    if (!project || !content) {
        notFound();
    }

    return <Doc project={project} content={content} images={getProjectImages(id, "en")} />;
}
