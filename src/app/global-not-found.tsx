import type { Metadata } from "next";

import { Localized } from "@/components/layout/localized";
import { MissingMeta } from "@/components/layout/meta";
import { Shell } from "@/components/layout/shell";
import { Missing } from "@/components/sections/missing";
import { crossedScript } from "@/i18n/choice";
import { siteNamespaces } from "@/i18n/namespaces";

import "./globals.css";

export const metadata: Metadata = {
    alternates: { canonical: null },
    openGraph: null,
    twitter: null,
};

/**
 * Global 404 page, shown for an address that matches no route of any language.
 * It skips the layouts, so it carries its own document. GitHub Pages serves one 404.html for the
 * whole site: the document is French, and the messages, the title and the page switch to English
 * under /en. A script first sends on the addresses whose words and /en disagree.
 *
 * @returns The rendered 404 document
 */
export default function GlobalNotFound() {
    return (
        <Shell lang="fr" namespaces={[...siteNamespaces, "notfound"]} adaptive>
            <script dangerouslySetInnerHTML={{ __html: crossedScript }} />
            <MissingMeta />
            <Localized fr={<Missing locale="fr" />} en={<Missing locale="en" />} />
        </Shell>
    );
}
