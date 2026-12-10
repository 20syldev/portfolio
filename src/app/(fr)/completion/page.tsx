import { Messages } from "@/i18n/messages";

import { Completion } from "./completion";

/**
 * Completion page. It sits outside the home tabs, so it hands the achievements messages to the gallery
 * itself.
 *
 * @returns The rendered completion page
 */
export default function CompletionPage() {
    return (
        <Messages locale="fr" namespaces={["achievements"]}>
            <Completion />
        </Messages>
    );
}
