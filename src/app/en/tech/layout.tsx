import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Technologies - Sylvain L.";
const description = "The list of technologies I use.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("technologies", "en"),
    openGraph: openGraphFor("technologies", "en", title, description),
};

/**
 * Layout for the English technologies section providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function TechnologiesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
