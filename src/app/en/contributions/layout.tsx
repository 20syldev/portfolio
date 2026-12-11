import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "My open source contributions: pull requests to external projects.";

export const metadata: Metadata = {
    title: "Contributions - Sylvain L.",
    description,
    alternates: alternatesFor("contributions", "en"),
    openGraph: openGraphFor("contributions", "en", "Contributions - Sylvain L.", description),
};

/**
 * Layout for the English contributions page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ContributionsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
