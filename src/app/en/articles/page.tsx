import { Articles } from "@/components/sections/articles";
import { Messages } from "@/i18n/messages";

/**
 * Articles page of the English site, listing the Zenetys blog articles I wrote or formatted.
 *
 * @returns The rendered articles page
 */
export default function ArticlesPage() {
    return (
        <Messages locale="en" namespaces={["articles"]}>
            <Articles />
        </Messages>
    );
}
