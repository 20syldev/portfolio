import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";

/**
 * Gives the address a redirection page forwards to.
 * A path of the site gets its trailing slash, so that the host does not add a second hop.
 *
 * @param target - Absolute URL or path of the site
 * @returns The target, with a trailing slash when it is a path of the site
 */
export function resolveTarget(target: string): string {
    if (!target.startsWith("/") || target.endsWith("/")) return target;
    return `${target}/`;
}

/**
 * Builds the metadata of a page that only forwards to another address.
 * A path of the site becomes its canonical address, while an external target keeps the page out
 * of the index and drops the canonical address that the root layout would otherwise hand down.
 *
 * @param name - Display name of the target
 * @param target - Absolute URL or path of the site the page forwards to
 * @param locale - Language of the notice, French by default
 * @returns The redirection title, canonical address and indexing rules
 */
export function redirectMetadata(name: string, target: string, locale: Locale = "fr"): Metadata {
    const internal = target.startsWith("/");

    return {
        title: locale === "en" ? `Redirecting to ${name}...` : `Redirection vers ${name}...`,
        ...(!internal && { robots: { index: false } }),
        alternates: { canonical: internal ? resolveTarget(target) : null },
    };
}
