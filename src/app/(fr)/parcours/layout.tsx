import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "Mon parcours de formation : BTS SIO SLAM à Ensitech, Bachelor CDA à l'IPSSI.";

export const metadata: Metadata = {
    title: "Parcours - Sylvain L.",
    description,
    alternates: alternatesFor("career", "fr"),
    openGraph: openGraphFor("career", "fr", "Parcours - Sylvain L.", description),
};

/**
 * Layout for the parcours page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ParcoursLayout({ children }: { children: React.ReactNode }) {
    return children;
}
