import { Localized } from "@/components/layout/localized";
import { Shell } from "@/components/layout/shell";
import { Missing } from "@/components/sections/missing";
import { siteNamespaces } from "@/i18n/namespaces";

import "./globals.css";

export { metadata } from "./(fr)/not-found";

/**
 * Global 404 page, shown for an address that matches no route of any language.
 * It skips the layouts, so it carries its own document. GitHub Pages serves one 404.html for the
 * whole site: the document is French, and the messages and the page switch to English under /en.
 *
 * @returns The rendered 404 document
 */
export default function GlobalNotFound() {
    return (
        <Shell lang="fr" namespaces={siteNamespaces} adaptive>
            <Localized fr={<Missing locale="fr" />} en={<Missing locale="en" />} />
        </Shell>
    );
}
