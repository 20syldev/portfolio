import type { Metadata } from "next";

import { alternatesFor, openGraphFor } from "@/lib/alternates";

const description =
    "The projects I built at Zenetys and my personal projects, open source or not, with their documentation.";

export const metadata: Metadata = {
    title: "Projects - Sylvain L.",
    description,
    alternates: alternatesFor("projects", "en"),
    openGraph: openGraphFor("projects", "en", "Projects - Sylvain L.", description),
};

/**
 * Layout for the projects address providing page metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
    return children;
}
