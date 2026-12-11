import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Tech Watch - Sylvain L.";
const description =
    "Following the latest technology news: Node.js, TypeScript, Next.js, Vue.js, Radix UI";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("watch", "en"),
    openGraph: openGraphFor("watch", "en", title, description),
};

/**
 * Layout for the tech watch section of the English site providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function WatchLayout({ children }: { children: React.ReactNode }) {
    return children;
}
