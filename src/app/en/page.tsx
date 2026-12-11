import { Tabs } from "@/components/layout/tabs";
import { JsonLd } from "@/components/utils/jsonld";
import { LanguageNotice } from "@/components/utils/language";
import { getSchema } from "@/data/schema";

const { personSchema } = getSchema("en");

/**
 * Home page of the English site, with the structured data of the person.
 * The WebSite node that names the site stays on the home page of the French site.
 * It tells the visitors sent here by their browser how to go back to the French site.
 *
 * @returns The rendered home page
 */
export default function HomePage() {
    return (
        <>
            <JsonLd data={personSchema} />
            <Tabs locale="en" />
            <LanguageNotice />
        </>
    );
}
