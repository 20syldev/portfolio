import { Stats } from "@/components/sections/stats";
import { Messages } from "@/i18n/messages";

/**
 * Stats page of the English site.
 *
 * @returns The rendered stats page
 */
export default function StatsPage() {
    return (
        <Messages locale="en" namespaces={["stats"]}>
            <Stats />
        </Messages>
    );
}
