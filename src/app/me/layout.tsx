import type { Metadata } from "next";

import { JsonLd } from "@/components/utils/jsonld";
import { personSchema } from "@/data/schema";

export const metadata: Metadata = {
    title: "Contact - Sylvain L.",
    description:
        "Différentes façons de me contacter pour discuter, collaborer ou poser des questions sur mes projets.",
    alternates: { canonical: "/me/" },
    openGraph: {
        title: "Contact - Sylvain L.",
        description:
            "Différentes façons de me contacter pour discuter, collaborer ou poser des questions sur mes projets.",
        type: "website",
    },
};

/**
 * Layout for the contact section providing page metadata and the structured data of the person.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered layout
 */
export default function MeLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <JsonLd data={personSchema} />
            {children}
        </>
    );
}
