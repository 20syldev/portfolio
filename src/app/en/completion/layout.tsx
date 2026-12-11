import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "My Google Cloud Skills Boost completion badges.";

export const metadata: Metadata = {
    title: "Completion - Sylvain L.",
    description,
    alternates: alternatesFor("completion", "en"),
    openGraph: openGraphFor("completion", "en", "Completion - Sylvain L.", description),
};

/**
 * Layout for the completion address of the English site providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function CompletionLayout({ children }: { children: React.ReactNode }) {
    return children;
}
