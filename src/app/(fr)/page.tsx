import { Tabs } from "@/components/layout/tabs";
import { JsonLd } from "@/components/utils/jsonld";
import { homeSchema } from "@/data/schema";
import { redirectScript } from "@/i18n/choice";

/**
 * Home page of the French site, with the structured data that names the site.
 * The Projets and Parcours addresses show the same tabs without it.
 * A script sends the visitors whose browser asks for English to the English site.
 *
 * @returns The rendered home page
 */
export default function HomePage() {
    return (
        <>
            <script dangerouslySetInnerHTML={{ __html: redirectScript }} />
            <JsonLd data={homeSchema} />
            <Tabs locale="fr" />
        </>
    );
}
