import { Labs } from "@/components/sections/labs";
import { Messages } from "@/i18n/messages";

/**
 * Labs page of the English site. It sits outside the home tabs, so it hands the achievements messages to the page
 * itself.
 *
 * @returns The rendered labs page
 */
export default function LabsPage() {
    return (
        <Messages locale="en" namespaces={["achievements"]}>
            <Labs />
        </Messages>
    );
}
