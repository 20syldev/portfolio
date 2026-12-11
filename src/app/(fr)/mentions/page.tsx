import { Legal } from "@/components/sections/legal";
import { Messages } from "@/i18n/messages";

/**
 * Legal notice page of the French site. It hands its messages to the shared page itself.
 *
 * @returns The rendered page
 */
export default function MentionsPage() {
    return (
        <Messages locale="fr" namespaces={["legal"]}>
            <Legal />
        </Messages>
    );
}
