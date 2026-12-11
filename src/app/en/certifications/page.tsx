import { Achievements } from "@/components/sections/achievements";
import { Messages } from "@/i18n/messages";

/**
 * Certifications page of the English site. It sits outside the home tabs, so it hands the achievements messages to the page
 * itself.
 *
 * @returns The rendered certifications page
 */
export default function CertificationsPage() {
    return (
        <Messages locale="en" namespaces={["achievements"]}>
            <Achievements kind="certifications" />
        </Messages>
    );
}
