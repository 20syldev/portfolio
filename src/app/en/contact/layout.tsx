import type { Metadata } from "next";

import { JsonLd } from "@/components/utils/jsonld";
import { getSchema } from "@/data/schema";
import { alternatesFor, openGraphFor } from "@/lib/alternates";

const { personSchema } = getSchema("en");

const description =
    "Different ways to reach me to talk, work together or ask questions about my projects.";

export const metadata: Metadata = {
    title: "Contact - Sylvain L.",
    description,
    alternates: alternatesFor("contact", "en"),
    openGraph: openGraphFor("contact", "en", "Contact - Sylvain L.", description),
};

/**
 * Layout for the contact address providing page metadata and the structured data of the person.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function ContactLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <JsonLd data={personSchema} />
            {children}
        </>
    );
}
