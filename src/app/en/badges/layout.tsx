import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "My Google Developer badges.";

export const metadata: Metadata = {
    title: "Badges - Sylvain L.",
    description,
    alternates: alternatesFor("badges", "en"),
    openGraph: openGraphFor("badges", "en", "Badges - Sylvain L.", description),
};

/**
 * Layout for the badges address of the English site providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function BadgesLayout({ children }: { children: React.ReactNode }) {
    return children;
}
