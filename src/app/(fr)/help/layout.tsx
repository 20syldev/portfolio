import type { Metadata } from "next";

import { getT } from "@/i18n/server";
import { alternatesFor, openGraphFor } from "@/lib/alternates";

const t = getT("help", "fr");
const title = t("meta.title");
const description = t("meta.description");

export const metadata: Metadata = {
    title,
    description,
    alternates: alternatesFor("help", "fr"),
    openGraph: openGraphFor("help", "fr", title, description),
};

/**
 * Layout for help pages providing metadata.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function HelpLayout({ children }: { children: React.ReactNode }) {
    return children;
}
