import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description = "My Claude Academy, Cisco Netacad and Google Cloud certifications.";

export const metadata: Metadata = {
    title: "Certifications - Sylvain L.",
    description,
    alternates: alternatesFor("certifications", "en"),
    openGraph: openGraphFor("certifications", "en", "Certifications - Sylvain L.", description),
};

/**
 * Layout for the certifications address of the English site providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function CertificationsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
