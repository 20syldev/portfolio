import type { Metadata } from "next";

import { Missing } from "@/components/sections/missing";
import { getT } from "@/i18n/server";

const t = getT("notfound", "fr");

export const metadata: Metadata = {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: null },
    openGraph: null,
    twitter: null,
};

/**
 * 404 page of the French site, shown when a route is not found.
 *
 * @returns The rendered 404 page
 */
export default function NotFound() {
    return <Missing locale="fr" />;
}
