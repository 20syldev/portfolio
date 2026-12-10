import type { ReactNode } from "react";

import { catalog, type Namespace } from "./catalog";
import type { Locale } from "./config";
import { I18nProvider } from "./provider";

interface MessagesProps {
    locale: Locale;
    namespaces: Namespace[];
    children: ReactNode;
}

/**
 * Hands the dictionaries of some namespaces to the client components below it.
 * It runs on the server, so only the dictionaries asked for reach the page and the catalog does
 * not enter the client bundle.
 *
 * @param props - Component props
 * @param props.locale - Language of the dictionaries
 * @param props.namespaces - Namespaces the subtree reads
 * @param props.children - Subtree that reads the messages
 * @returns The subtree wrapped in an I18nProvider
 */
export function Messages({ locale, namespaces, children }: MessagesProps) {
    const messages = Object.fromEntries(
        namespaces.map((namespace) => [namespace, catalog[locale][namespace]])
    );

    return (
        <I18nProvider locale={locale} messages={messages}>
            {children}
        </I18nProvider>
    );
}
