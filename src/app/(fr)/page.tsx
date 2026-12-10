import { Tabs } from "@/components/layout/tabs";
import { JsonLd } from "@/components/utils/jsonld";
import { homeSchema } from "@/data/schema";

/**
 * Home page of the French site, with the structured data that names the site.
 * The Projets and Parcours addresses show the same tabs without it.
 *
 * @returns The rendered home page
 */
export default function HomePage() {
    return (
        <>
            <JsonLd data={homeSchema} />
            <Tabs locale="fr" />
        </>
    );
}
