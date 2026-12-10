import type { ReactNode } from "react";

import { Adaptive } from "./adaptive";
import { catalog, type Namespace } from "./catalog";
import { type Locale, locales } from "./config";
import { type Dictionaries, I18nProvider } from "./provider";

/**
 * Picks the dictionaries of some namespaces in a language.
 *
 * @param locale - Language of the dictionaries
 * @param namespaces - Namespaces to pick
 * @returns The dictionaries by namespace
 */
function pick(locale: Locale, namespaces: Namespace[]): Dictionaries {
    return Object.fromEntries(
        namespaces.map((namespace) => [namespace, catalog[locale][namespace]])
    );
}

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
    const messages = pick(locale, namespaces);

    return (
        <I18nProvider locale={locale} messages={messages}>
            {children}
        </I18nProvider>
    );
}

/**
 * Hands the dictionaries of some namespaces in every language to the client components below it,
 * which choose the one that matches the address. It is meant for the page that serves any missing
 * address, where the language is only known in the browser.
 *
 * @param props - Component props
 * @param props.namespaces - Namespaces the subtree reads
 * @param props.children - Subtree that reads the messages
 * @returns The subtree wrapped in an Adaptive provider
 */
export function AdaptiveMessages({ namespaces, children }: Omit<MessagesProps, "locale">) {
    const dictionaries = Object.fromEntries(
        locales.map((locale) => [locale, pick(locale, namespaces)])
    ) as Record<Locale, Dictionaries>;

    return <Adaptive dictionaries={dictionaries}>{children}</Adaptive>;
}
