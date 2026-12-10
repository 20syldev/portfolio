import { Nav } from "@/components/layout/nav";
import { Repositories } from "@/components/sections/repositories";
import type { Locale } from "@/i18n/config";
import { Messages } from "@/i18n/messages";
import { navigation } from "@/lib/nav";

interface SelectedProps {
    projectId: string;
    locale: Locale;
}

/**
 * Projects list with a pre-selected project. The project dialog reads the home messages and the
 * list reads the repositories ones, which the home tabs would otherwise provide.
 *
 * @param props - Component props
 * @param props.projectId - ID of the project to display
 * @param props.locale - Language of the page
 * @returns The rendered projects list with the project selected
 */
export function Selected({ projectId, locale }: SelectedProps) {
    const { tabs, urls } = navigation[locale];

    return (
        <Messages locale={locale} namespaces={["home", "repositories"]}>
            <Nav currentTab={1} tabs={tabs} links={urls} />
            <main>
                <Repositories initialProjectId={projectId} />
            </main>
        </Messages>
    );
}
