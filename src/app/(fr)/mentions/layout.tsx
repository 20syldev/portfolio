import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Mentions légales - Sylvain L.";
const description = "Mentions légales du site sylvain.sh.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("legal", "fr"),
    openGraph: openGraphFor("legal", "fr", title, description),
};

/**
 * Layout for the legal notices page providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function MentionsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
