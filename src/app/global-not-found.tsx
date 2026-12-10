import { Shell } from "@/components/layout/shell";
import { siteNamespaces } from "@/i18n/namespaces";

import NotFound from "./(fr)/not-found";

import "./globals.css";

export { metadata } from "./(fr)/not-found";

/**
 * Global 404 page, shown for an address that matches no route of any language.
 * It skips the layouts, so it carries its own document. GitHub Pages serves one 404.html for the
 * whole site, and the French shell is the default for the two languages.
 *
 * @returns The rendered 404 document
 */
export default function GlobalNotFound() {
    return (
        <Shell lang="fr" namespaces={siteNamespaces}>
            <NotFound />
        </Shell>
    );
}
