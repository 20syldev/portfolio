import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Confidentialité - Sylvain L.";
const description = "Politique de confidentialité du site sylvain.sh.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("privacy", "fr"),
    openGraph: openGraphFor("privacy", "fr", title, description),
};

/**
 * Layout for the privacy policy page providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ConfidentialiteLayout({ children }: { children: React.ReactNode }) {
    return children;
}
