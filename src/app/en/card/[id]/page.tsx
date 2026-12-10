import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Selected } from "@/components/layout/selected";
import { projects } from "@/data/projects";
import { getProject } from "@/data/translated";
import { openGraphAt } from "@/lib/alternates";

export const dynamicParams = false;

interface Props {
    params: Promise<{ id: string }>;
}

/**
 * Generates static parameters for all project card pages at build time.
 *
 * @returns Array of project ID parameter objects
 */
export async function generateStaticParams() {
    return projects.map((p) => ({ id: p.id }));
}

/**
 * Generates metadata for the project card page.
 * The card is a view of the projects list, so its canonical address is the page of the project,
 * which carries the content, like the French one. A project without a page is its own canonical.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns Page metadata with title, description, canonical address and Open Graph card
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const project = getProject(id, "en");

    if (!project) {
        return { title: "Project not found" };
    }

    const page = project.hasContent ? `/en/project/${id}/` : `/en/card/${id}/`;

    return {
        title: `${project.name} - Sylvain L.`,
        description: project.description,
        alternates: { canonical: page },
        openGraph: openGraphAt(
            page,
            "en",
            `${project.name} - Sylvain L.`,
            project.description,
            "article"
        ),
    };
}

/**
 * Project card page of the English site: the projects list with a pre-selected project.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns The rendered card page
 */
export default async function Page({ params }: Props) {
    const { id } = await params;
    if (!getProject(id, "en")) notFound();

    return <Selected projectId={id} locale="en" />;
}
