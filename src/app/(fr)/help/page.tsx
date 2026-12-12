import { Help } from "@/components/sections/help";
import { Messages } from "@/i18n/messages";

/**
 * Help index page listing all documentation categories.
 *
 * @returns The rendered help index page
 */
export default function HelpPage() {
    return (
        <Messages locale="fr" namespaces={["help"]}>
            <Help />
        </Messages>
    );
}
