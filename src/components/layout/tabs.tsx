import type { ReactNode } from "react";

import { Home } from "@/components/layout/home";
import type { Locale } from "@/i18n/config";
import { Messages } from "@/i18n/messages";
import { homeNamespaces } from "@/i18n/namespaces";

interface TabsProps {
    locale: Locale;
    children?: ReactNode;
}

/**
 * The home page and its two other tabs, with the messages they read.
 * The home, projects and career addresses all render it, and a page can add what opens over it.
 *
 * @param props - Component props
 * @param props.locale - Language of the page
 * @param props.children - Content that opens over the tabs, such as a dialog
 * @returns The tabs wrapped in the messages of the home page
 */
export function Tabs({ locale, children }: TabsProps) {
    return (
        <Messages locale={locale} namespaces={homeNamespaces}>
            <Home />
            {children}
        </Messages>
    );
}
