"use client";

import { createContext, type ReactNode, useContext, useMemo } from "react";

import type { Dictionary, Namespace } from "./catalog";
import type { Locale } from "./config";
import { format, type Values } from "./format";
import { path, type Route } from "./routes";

type Dictionaries = { [N in Namespace]?: Dictionary<N> };

interface I18nContextValue {
    locale: Locale;
    messages: Dictionaries;
}

interface I18nProviderProps {
    locale: Locale;
    messages: Dictionaries;
    children: ReactNode;
}

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Gives a subtree the language and the message dictionaries it reads.
 * Providers nest, so a page adds its own namespaces to the ones of the layouts above it.
 *
 * @param props - Provider props
 * @param props.locale - Language of the subtree
 * @param props.messages - Dictionaries to add, by namespace
 * @param props.children - Subtree that reads the messages
 * @returns The subtree wrapped in the i18n context
 */
export function I18nProvider({ locale, messages, children }: I18nProviderProps) {
    const parent = useContext(I18nContext);
    const value = useMemo(
        () => ({ locale, messages: { ...parent?.messages, ...messages } }),
        [locale, messages, parent]
    );

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Reads the i18n context.
 *
 * @returns The language and the dictionaries in scope
 */
function useI18n(): I18nContextValue {
    const context = useContext(I18nContext);
    if (!context) throw new Error("useI18n must be used within an I18nProvider");
    return context;
}

/**
 * Gives the language of the page.
 *
 * @returns The current locale
 */
export function useLocale(): Locale {
    return useI18n().locale;
}

/**
 * Gives the function that translates the messages of one namespace.
 * A missing namespace or key throws, so that the gap fails the build instead of reaching the page.
 *
 * @param namespace - Namespace the messages belong to
 * @returns A function that returns a message, with its placeholders filled
 */
export function useT<N extends Namespace>(namespace: N) {
    const { messages } = useI18n();

    return (key: keyof Dictionary<N> & string, values?: Values): string => {
        const dictionary: Record<string, string> | undefined = messages[namespace];
        const message = dictionary?.[key];
        if (message === undefined) throw new Error(`Missing message ${namespace}.${key}`);
        return format(message, values);
    };
}

/**
 * Gives the function that turns a route name into its address in the current language.
 *
 * @returns A function that returns the path of a route
 */
export function usePath(): (route: Route) => string {
    const { locale } = useI18n();

    return (route) => path(route, locale);
}
