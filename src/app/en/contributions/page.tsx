import { Contributions } from "@/components/sections/contributions";
import { Messages } from "@/i18n/messages";

/**
 * Contributions page of the English site, listing the external open-source contributions.
 *
 * @returns The rendered contributions page
 */
export default function ContributionsPage() {
    return (
        <Messages locale="en" namespaces={["contributions"]}>
            <Contributions />
        </Messages>
    );
}
