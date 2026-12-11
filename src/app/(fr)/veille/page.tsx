import { Nav } from "@/components/layout/nav";
import { Veille } from "@/components/sections/veille";
import { Messages } from "@/i18n/messages";
import { tabs, urls } from "@/lib/nav";

/**
 * Tech watch page, outside the tabs since the latest veilles sit at the foot of the Projets tab.
 * It hands the watch messages to the section itself.
 *
 * @returns The rendered tech watch page
 */
export default function VeillePage() {
    return (
        <Messages locale="fr" namespaces={["watch"]}>
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <Veille />
        </Messages>
    );
}
