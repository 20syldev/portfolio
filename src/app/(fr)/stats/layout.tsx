import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Statistiques - Sylvain L.";
const description =
    "Découvrez quelques statistiques intéressantes sur mon portfolio, mes contributions et mon activité en ligne.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("stats", "fr"),
    openGraph: openGraphFor("stats", "fr", title, description),
};

/**
 * Layout for the stats page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function StatsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
