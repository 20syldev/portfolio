import type { Metadata } from "next";

import { EnglishProjects } from "@/components/layout/english";
import { Shell } from "@/components/layout/shell";
import { getSchema } from "@/data/schema";
import { siteNamespaces } from "@/i18n/namespaces";
import { alternatesFor } from "@/lib/alternates";
import { icons, manifest } from "@/lib/site";

import "../globals.css";

const { experience, siteDescription } = getSchema("en");

export const metadata: Metadata = {
    metadataBase: new URL("https://sylvain.sh"),
    title: "Sylvain L. - Full-Stack Developer",
    description: siteDescription,
    keywords: ["developer", "full-stack", "web", "react", "node.js", "javascript"],
    authors: [{ name: "Sylvain L." }],
    alternates: alternatesFor("home", "en"),
    icons,
    manifest,
    openGraph: {
        title: "Sylvain L. - Full-Stack Developer",
        description: experience,
        url: "https://sylvain.sh/en/",
        siteName: "Sylvain L.",
        locale: "en_US",
        type: "website",
        images: [{ url: "/images/card.png" }],
    },
    twitter: {
        card: "summary_large_image",
        title: "Sylvain L. - Full-Stack Developer",
        description: experience,
        images: ["/images/card.png"],
    },
};

/**
 * Root layout of the English site, which lives under /en.
 * It writes its own document, so the language of the page is the one of the address.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered root HTML layout
 */
export default function EnglishLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <Shell lang="en" namespaces={siteNamespaces} wrapper={EnglishProjects}>
            {children}
        </Shell>
    );
}
