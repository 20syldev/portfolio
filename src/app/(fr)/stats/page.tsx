import { Stats } from "@/components/sections/stats";
import { Messages } from "@/i18n/messages";

/**
 * Stats page of the French site.
 *
 * @returns The rendered stats page
 */
export default function StatsPage() {
    return (
        <Messages locale="fr" namespaces={["stats"]}>
            <Stats />
        </Messages>
    );
}
