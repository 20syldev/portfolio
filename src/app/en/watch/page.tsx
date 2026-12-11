import { Nav } from "@/components/layout/nav";
import { Veille } from "@/components/sections/veille";
import { Messages } from "@/i18n/messages";
import { navigation } from "@/lib/nav";

/**
 * Tech watch page of the English site, outside the tabs since the latest veilles sit at the foot
 * of the Projects tab. It hands the watch messages to the section itself.
 *
 * @returns The rendered tech watch page
 */
export default function WatchPage() {
    const { tabs, urls } = navigation.en;

    return (
        <Messages locale="en" namespaces={["watch"]}>
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <Veille />
        </Messages>
    );
}
