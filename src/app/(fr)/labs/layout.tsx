import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "Mes codelabs et apprentissages Google Developer.";

export const metadata: Metadata = {
    title: "Labs - Sylvain L.",
    description,
    alternates: alternatesFor("labs", "fr"),
    openGraph: openGraphFor("labs", "fr", "Labs - Sylvain L.", description),
};

/**
 * Layout for the labs page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function LabsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
