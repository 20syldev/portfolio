import { Achievements } from "@/components/sections/achievements";
import { Messages } from "@/i18n/messages";

/**
 * Badges page of the English site. It sits outside the home tabs, so it hands the achievements messages to the page
 * itself.
 *
 * @returns The rendered badges page
 */
export default function BadgesPage() {
    return (
        <Messages locale="en" namespaces={["achievements"]}>
            <Achievements kind="badges" />
        </Messages>
    );
}
