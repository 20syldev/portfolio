import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Selected } from "@/components/layout/selected";
import { Redirect } from "@/components/utils/redirect";
import { projects } from "@/data/projects";
import { renamedProjects } from "@/data/redirects";
import { getProject } from "@/data/translated";
import { openGraphAt } from "@/lib/alternates";
import { redirectMetadata } from "@/lib/redirect";

export const dynamicParams = false;

interface Props {
    params: Promise<{ id: string }>;
}

/**
 * Generates static parameters for all project card pages at build time.
 * The former IDs of renamed projects are included, they redirect to the current card.
 *
 * @returns Array of project ID parameter objects
 */
export async function generateStaticParams() {
    return [...projects.map((p) => p.id), ...Object.keys(renamedProjects)].map((id) => ({ id }));
}

/**
 * Generates metadata for the project card page.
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

    const page = project.hasContent ? `/projet/${id}/` : `/card/${id}/`;

    return {
        title: `${project.name} - Sylvain L.`,
        description: project.description,
        alternates: { canonical: page },
        openGraph: openGraphAt(
            page,
            "fr",
            `${project.name} - Sylvain L.`,
            project.description,
            "article"
        ),
    };
}

/**
 * Project card page displaying the repositories view with a pre-selected project.
 * A former ID of a renamed project redirects to the page of its current ID.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the project ID
 * @returns The rendered card page
 */
export default async function Page({ params }: Props) {
    const { id } = await params;
    const current = renamedProjects[id];
    if (current) {
        return <Redirect to={`/card/${current}/`} name={getProject(current)?.name ?? current} />;
    }

    const project = getProject(id);

    if (!project) {
        notFound();
    }

    return <Selected projectId={id} locale="fr" />;
}
