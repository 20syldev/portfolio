import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description =
    "Mes projets réalisés chez Zenetys et mes projets personnels, open source ou non, avec leur documentation.";

export const metadata: Metadata = {
    title: "Projets - Sylvain L.",
    description,
    alternates: alternatesFor("projects", "fr"),
    openGraph: openGraphFor("projects", "fr", "Projets - Sylvain L.", description),
};

/**
 * Layout for the repositories section providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function RepositoriesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
