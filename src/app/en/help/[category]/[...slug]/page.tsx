import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { HelpDoc } from "@/components/layout/help";
import { Listing } from "@/components/sections/listing";
import { Messages } from "@/i18n/messages";
import { findGuide, guideMetadata, guideParams } from "@/lib/help";

export const dynamicParams = false;

interface Props {
    params: Promise<{ category: string; slug: string[] }>;
}

/**
 * Generates static parameters for all doc pages and subcategory listings at build time, the same
 * as the French ones since every guide has an English twin.
 *
 * @returns Array of category/slug parameter objects
 */
export async function generateStaticParams() {
    return guideParams();
}

/**
 * Generates metadata for the doc or subcategory page.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters
 * @returns Page metadata with title and description
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { category, slug } = await params;
    return guideMetadata(category, slug, "en");
}

/**
 * Documentation page of the English site - shows either a doc or a subcategory listing.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing category and slug
 * @returns The rendered doc page or subcategory listing
 */
export default async function Page({ params }: Props) {
    const { category, slug } = await params;
    const guide = findGuide(category, slug, "en");

    if (!guide) {
        notFound();
    }

    if (guide.kind === "doc") {
        return (
            <HelpDoc
                title={guide.doc.title}
                description={guide.doc.description}
                content={guide.content}
                images={guide.images}
            />
        );
    }

    return (
        <Messages locale="en" namespaces={["help"]}>
            <Listing category={guide.name} docs={guide.docs} />
        </Messages>
    );
}
