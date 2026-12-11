import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "My Google Developer codelabs and learnings.";

export const metadata: Metadata = {
    title: "Labs - Sylvain L.",
    description,
    alternates: alternatesFor("labs", "en"),
    openGraph: openGraphFor("labs", "en", "Labs - Sylvain L.", description),
};

/**
 * Layout for the labs address of the English site providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function LabsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
