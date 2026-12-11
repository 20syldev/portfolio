import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Privacy - Sylvain L.";
const description = "Privacy policy of the sylvain.sh website.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("privacy", "en"),
    openGraph: openGraphFor("privacy", "en", title, description),
};

/**
 * Layout for the privacy policy page providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
    return children;
}
