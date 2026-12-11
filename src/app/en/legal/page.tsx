import { Legal } from "@/components/sections/legal";
import { Messages } from "@/i18n/messages";

/**
 * Legal notice page of the English site. It hands its messages to the shared page itself.
 *
 * @returns The rendered page
 */
export default function LegalPage() {
    return (
        <Messages locale="en" namespaces={["legal"]}>
            <Legal />
        </Messages>
    );
}
