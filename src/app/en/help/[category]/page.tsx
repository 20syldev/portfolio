import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Listing } from "@/components/sections/listing";
import { Messages } from "@/i18n/messages";
import { categoryListing, categoryMetadata, categoryParams } from "@/lib/help";

export const dynamicParams = false;

interface Props {
    params: Promise<{ category: string }>;
}

/**
 * Generates static parameters for all doc categories at build time, the same as the French ones.
 *
 * @returns Array of category parameter objects
 */
export async function generateStaticParams() {
    return categoryParams();
}

/**
 * Generates metadata for the category listing page.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the category
 * @returns Page metadata with title
 */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { category } = await params;
    return categoryMetadata(category, "en");
}

/**
 * Category listing page of the English site, showing all docs in a category.
 *
 * @param props - Page props
 * @param props.params - Dynamic route parameters containing the category
 * @returns The rendered category listing page
 */
export default async function Page({ params }: Props) {
    const { category } = await params;
    const listing = categoryListing(category, "en");

    if (!listing) {
        notFound();
    }

    return (
        <Messages locale="en" namespaces={["help"]}>
            <Listing
                category={category}
                docs={listing.docs}
                subcategories={listing.subcategories}
            />
        </Messages>
    );
}
