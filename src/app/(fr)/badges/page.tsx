import { Messages } from "@/i18n/messages";

import { Badges } from "./badges";

/**
 * Badges page. It sits outside the home tabs, so it hands the achievements messages to the gallery
 * itself.
 *
 * @returns The rendered badges page
 */
export default function BadgesPage() {
    return (
        <Messages locale="fr" namespaces={["achievements"]}>
            <Badges />
        </Messages>
    );
}
