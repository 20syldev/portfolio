import type { Metadata } from "next";

import { Redirect } from "@/components/utils/redirect";
import { aliases, path } from "@/i18n/routes";
import { redirectMetadata } from "@/lib/redirect";

export const dynamicParams = false;

interface Props {
    params: Promise<{ alias: string }>;
}

/**
 * Finds the alias that an address segment stands for.
 *
 * @param slug - Segment after /en
 * @returns The alias with the address of the page it forwards to
 */
function aliasOf(slug: string) {
    const found = aliases.find((alias) => alias.slug === slug)!;
    return { name: found.name, target: path(found.route, "en") };
}

/**
 * Generates static parameters for every English alias at build time.
 *
 * @returns Array of alias parameter objects
 */
export async function generateStaticParams() {
    return aliases.map(({ slug }) => ({ alias: slug }));
}

/**
 * Generates metadata for the redirection page of an alias.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the alias
 * @returns Page metadata with the redirection title and the canonical address of the target
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { name, target } = aliasOf((await params).alias);
    return redirectMetadata(name, target, "en");
}

/**
 * Redirection page of an alias, which forwards to the English page it stands for.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the alias
 * @returns The redirection notice, whose meta refresh forwards to the target
 */
export default async function AliasPage({ params }: Props) {
    const { name, target } = aliasOf((await params).alias);
    return <Redirect to={target} name={name} locale="en" />;
}
