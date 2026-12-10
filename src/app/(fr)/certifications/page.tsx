import { Messages } from "@/i18n/messages";

import { Certifications } from "./certifications";

/**
 * Certifications page. It sits outside the home tabs, so it hands the achievements messages to the gallery
 * itself.
 *
 * @returns The rendered certifications page
 */
export default function CertificationsPage() {
    return (
        <Messages locale="fr" namespaces={["achievements"]}>
            <Certifications />
        </Messages>
    );
}
