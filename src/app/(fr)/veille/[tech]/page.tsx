import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WatchDoc } from "@/components/layout/watch";
import { getVeille, veillesIn } from "@/data/translated";
import { Messages } from "@/i18n/messages";
import { watchAlternates, watchOpenGraph } from "@/lib/alternates";
import { getVeilleContent } from "@/lib/content";

export const dynamicParams = false;

interface Props {
    params: Promise<{ tech: string }>;
}

/**
 * Generates static parameters for all veille article pages at build time.
 *
 * @returns Array of tech parameter objects for veille articles with content
 */
export async function generateStaticParams() {
    return veillesIn("fr")
        .filter((v) => v.hasContent)
        .map((v) => ({ tech: v.id }));
}

/**
 * Generates metadata for the veille article page.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the tech identifier
 * @returns Page metadata with title, description, language alternates and OpenGraph data
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { tech } = await params;
    const veille = getVeille(tech);

    if (!veille) {
        return { title: "Veille non trouvée" };
    }

    return {
        title: `Veille ${veille.title} - Sylvain L.`,
        description: veille.description,
        alternates: watchAlternates(tech, "fr"),
        openGraph: watchOpenGraph(tech, "fr", `Veille ${veille.title}`, veille.description),
    };
}

/**
 * Full-page veille article view with sidebar navigation and sources.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the tech identifier
 * @returns The rendered veille article page
 */
export default async function Page({ params }: Props) {
    const { tech } = await params;
    const veille = getVeille(tech);
    const content = getVeilleContent(tech);

    if (!veille || !content) {
        notFound();
    }

    return (
        <Messages locale="fr" namespaces={["watch"]}>
            <WatchDoc veille={veille} content={content} />
        </Messages>
    );
}
