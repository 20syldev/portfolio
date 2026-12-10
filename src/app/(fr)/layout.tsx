import type { Metadata } from "next";

import { Shell } from "@/components/layout/shell";
import { experience, siteDescription } from "@/data/schema";
import { siteNamespaces } from "@/i18n/namespaces";

import "../globals.css";

export const metadata: Metadata = {
    metadataBase: new URL("https://sylvain.sh"),
    title: "Sylvain L. - Développeur Full-Stack",
    description: siteDescription,
    keywords: ["développeur", "full-stack", "web", "react", "node.js", "javascript"],
    authors: [{ name: "Sylvain L." }],
    alternates: {
        canonical: "/",
    },
    icons: {
        icon: [
            { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
            { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        ],
        apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/site.webmanifest",
    openGraph: {
        title: "Sylvain L. - Développeur Full-Stack",
        description: experience,
        url: "https://sylvain.sh",
        siteName: "Sylvain L.",
        locale: "fr_FR",
        type: "website",
        images: [{ url: "/images/card.png" }],
    },
    twitter: {
        card: "summary_large_image",
        title: "Sylvain L. - Développeur Full-Stack",
        description: experience,
        images: ["/images/card.png"],
    },
};

/**
 * Root layout of the French site, which lives at the root of the domain.
 * The English site has its own root layout under /en, so each document carries its own language.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered root HTML layout
 */
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <Shell lang="fr" namespaces={siteNamespaces}>
            {children}
        </Shell>
    );
}
