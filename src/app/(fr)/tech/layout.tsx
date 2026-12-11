import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Technologies - Sylvain L.";
const description = "Liste des technologies que j'utilise.";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("technologies", "fr"),
    openGraph: openGraphFor("technologies", "fr", title, description),
};

/**
 * Layout for the tech section providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function TechLayout({ children }: { children: React.ReactNode }) {
    return children;
}
