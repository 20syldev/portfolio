import { Privacy } from "@/components/sections/privacy";
import { Messages } from "@/i18n/messages";

/**
 * Privacy policy page of the French site. It hands its messages to the shared page itself.
 *
 * @returns The rendered page
 */
export default function ConfidentialitePage() {
    return (
        <Messages locale="fr" namespaces={["privacy"]}>
            <Privacy />
        </Messages>
    );
}
