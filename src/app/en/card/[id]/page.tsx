import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Selected } from "@/components/layout/selected";
import { projects } from "@/data/projects";
import { getProject } from "@/lib/projects";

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
 * The card is a view of the projects list, kept out of the index like the French one: the page
 * of the project is the one that carries the content.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns Page metadata with title and description
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params;
    const project = getProject(id);

    if (!project) {
        return { title: "Project not found" };
    }

    return {
        title: `${project.name} - Sylvain L.`,
        description: project.description,
        robots: { index: false, follow: true },
        alternates: { canonical: `/en/card/${id}/` },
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
    if (!getProject(id)) notFound();

    return <Selected projectId={id} locale="en" />;
}
