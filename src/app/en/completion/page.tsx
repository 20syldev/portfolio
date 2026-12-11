import { Achievements } from "@/components/sections/achievements";
import { Messages } from "@/i18n/messages";

/**
 * Completion page of the English site. It sits outside the home tabs, so it hands the achievements messages to the page
 * itself.
 *
 * @returns The rendered completion page
 */
export default function CompletionPage() {
    return (
        <Messages locale="en" namespaces={["achievements"]}>
            <Achievements kind="completion" />
        </Messages>
    );
}
