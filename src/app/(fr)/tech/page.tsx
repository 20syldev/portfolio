import { Tech } from "@/components/sections/tech";
import { Messages } from "@/i18n/messages";

/**
 * Technologies page. It sits outside the home tabs, so it hands the home messages to the
 * technologies itself.
 *
 * @returns The rendered technologies page
 */
export default function TechPage() {
    return (
        <Messages locale="fr" namespaces={["home"]}>
            <Tech />
        </Messages>
    );
}
