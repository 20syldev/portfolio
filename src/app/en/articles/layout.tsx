import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description =
    "The Zenetys blog articles that I wrote, about HYOAI, and the ones, written in French, that I formatted and integrated into the company website.";

export const metadata: Metadata = {
    title: "Articles - Sylvain L.",
    description,
    alternates: alternatesFor("articles", "en"),
    openGraph: openGraphFor("articles", "en", "Articles - Sylvain L.", description),
};

/**
 * Layout for the English articles page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ArticlesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
