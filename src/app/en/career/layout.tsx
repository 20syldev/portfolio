import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "My education path: BTS SIO SLAM at Ensitech, Bachelor CDA at IPSSI.";

export const metadata: Metadata = {
    title: "Career - Sylvain L.",
    description,
    alternates: alternatesFor("career", "en"),
    openGraph: openGraphFor("career", "en", "Career - Sylvain L.", description),
};

/**
 * Layout for the career address providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function CareerLayout({ children }: { children: React.ReactNode }) {
    return children;
}
