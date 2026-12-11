import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const title = "Veilles Technologiques - Sylvain L.";
const description =
    "Suivi des dernières actualités technologiques : Node.js, TypeScript, Next.js, Vue.js, Radix UI";

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("watch", "fr"),
    openGraph: openGraphFor("watch", "fr", title, description),
};

/**
 * Layout for the tech watch section providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function VeilleLayout({ children }: { children: React.ReactNode }) {
    return children;
}
