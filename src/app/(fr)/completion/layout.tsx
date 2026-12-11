import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "Mes badges de complétion Google Cloud Skills Boost.";

export const metadata: Metadata = {
    title: "Complétion - Sylvain L.",
    description,
    alternates: alternatesFor("completion", "fr"),
    openGraph: openGraphFor("completion", "fr", "Complétion - Sylvain L.", description),
};

/**
 * Layout for the completion page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function CompletionLayout({ children }: { children: React.ReactNode }) {
    return children;
}
