import { catalog, type Dictionary, type Namespace } from "./catalog";
import type { Locale } from "./config";
import { lookup, type Values } from "./format";

/**
 * Gives the function that translates the messages of one namespace, for the code that runs on
 * the server: metadata, structured data and server components, where hooks are not available.
 *
 * @param namespace - Namespace the messages belong to
 * @param locale - Language of the messages
 * @returns A function that returns a message, with its placeholders filled
 */
export function getT<N extends Namespace>(namespace: N, locale: Locale) {
    const dictionary: Record<string, string> = catalog[locale][namespace];

    return (key: keyof Dictionary<N> & string, values?: Values): string =>
        lookup(dictionary, namespace, key, values);
}
