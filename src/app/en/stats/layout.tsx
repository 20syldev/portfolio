import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Statistics - Sylvain L.";
const description =
    "A few interesting statistics about my portfolio, my contributions and my online activity.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("stats", "en"),
    openGraph: openGraphFor("stats", "en", title, description),
};

/**
 * Layout for the English stats page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function StatsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
