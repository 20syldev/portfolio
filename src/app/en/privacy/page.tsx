import { Privacy } from "@/components/sections/privacy";
import { Messages } from "@/i18n/messages";

/**
 * Privacy policy page of the English site. It hands its messages to the shared page itself.
 *
 * @returns The rendered page
 */
export default function PrivacyPage() {
    return (
        <Messages locale="en" namespaces={["privacy"]}>
            <Privacy />
        </Messages>
    );
}
