import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "Mes certifications Claude Academy, Cisco Netacad et Google Cloud.";

export const metadata: Metadata = {
    title: "Certifications - Sylvain L.",
    description,
    alternates: alternatesFor("certifications", "fr"),
    openGraph: openGraphFor("certifications", "fr", "Certifications - Sylvain L.", description),
};

/**
 * Layout for the certifications page providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function CertificationsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
