import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description =
    "Les articles du blog Zenetys que j'ai écrits, sur HYOAI, et ceux que j'ai mis en forme et intégrés sur le site de l'entreprise.";

export const metadata: Metadata = {
    title: "Articles - Sylvain L.",
    description,
    alternates: alternatesFor("articles", "fr"),
    openGraph: openGraphFor("articles", "fr", "Articles - Sylvain L.", description),
};

/**
 * Layout for the articles page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ArticlesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
