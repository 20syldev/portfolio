import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "Mes badges Google Developer.";

export const metadata: Metadata = {
    title: "Badges - Sylvain L.",
    description,
    alternates: alternatesFor("badges", "fr"),
    openGraph: openGraphFor("badges", "fr", "Badges - Sylvain L.", description),
};

/**
 * Layout for the badges page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function BadgesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
