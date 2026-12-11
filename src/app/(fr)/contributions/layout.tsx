import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "Mes contributions open source — pull requests sur des projets externes.";

export const metadata: Metadata = {
    title: "Contributions - Sylvain L.",
    description,
    alternates: alternatesFor("contributions", "fr"),
    openGraph: openGraphFor("contributions", "fr", "Contributions - Sylvain L.", description),
};

/**
 * Layout for the contributions page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ContributionsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
