import { Tech } from "@/components/sections/tech";
import { Messages } from "@/i18n/messages";

/**
 * Technologies page of the English site. It sits outside the home tabs, so it hands the home
 * messages to the technologies itself.
 *
 * @returns The rendered technologies page
 */
export default function TechnologiesPage() {
    return (
        <Messages locale="en" namespaces={["home"]}>
            <Tech />
        </Messages>
    );
}
