import type { Metadata } from "next";

import { Redirect } from "@/components/utils/redirect";
import { getRedirectTitle, redirects } from "@/data/redirects";
import { redirectMetadata, resolveTarget } from "@/lib/redirect";

export const dynamicParams = false;

interface Props {
    params: Promise<{ slug: string }>;
}

/**
 * Generates static parameters for all redirect slugs at build time.
 *
 * @returns Array of slug parameter objects
 */
export async function generateStaticParams() {
    return Object.keys(redirects).map((slug) => ({ slug }));
}

/**
 * Generates metadata for the redirect page.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the slug
 * @returns Page metadata with redirect title, canonical address and indexing rules
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    return redirectMetadata(getRedirectTitle(slug), redirects[slug]);
}

/**
 * Redirect page that forwards to the target URL based on the slug.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the slug
 * @returns The redirection notice, whose meta refresh forwards to the target
 */
export default async function RedirectPage({ params }: Props) {
    const { slug } = await params;
    return <Redirect to={resolveTarget(redirects[slug])} name={getRedirectTitle(slug)} />;
}
