"use client";

import { type ReactNode, useEffect, useState } from "react";

import { defaultLocale, type Locale } from "./config";
import { type Dictionaries, I18nProvider } from "./provider";
import { localeOf } from "./routes";

interface AdaptiveProps {
    dictionaries: Record<Locale, Dictionaries>;
    children: ReactNode;
}

/**
 * Gives a subtree the messages of the language of the address that was asked for.
 * A page that GitHub Pages serves for any missing address is one document for every language:
 * the default language is the one written in the HTML, and the right one replaces it after the
 * page loads, along with the language of the document.
 *
 * @param props - Component props
 * @param props.dictionaries - Dictionaries to choose from, by language
 * @param props.children - Subtree that reads the messages
 * @returns The subtree wrapped in an I18nProvider
 */
export function Adaptive({ dictionaries, children }: AdaptiveProps) {
    const [locale, setLocale] = useState<Locale>(defaultLocale);

    useEffect(() => {
        const next = localeOf(location.pathname);
        document.documentElement.lang = next;
        setLocale(next);
    }, []);

    return (
        <I18nProvider locale={locale} messages={dictionaries[locale]}>
            {children}
        </I18nProvider>
    );
}
