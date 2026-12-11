import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Legal notice - Sylvain L.";
const description = "Legal notice of the sylvain.sh website.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("legal", "en"),
    openGraph: openGraphFor("legal", "en", title, description),
};

/**
 * Layout for the legal notice page providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
    return children;
}
