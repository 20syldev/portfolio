import type { Locale } from "./config";

/**
 * A short text of the data files: a single string when both languages read it the same way
 * (a product name, a title that comes from the provider), or one string per language.
 */
export type Phrase = string | Record<Locale, string>;

/**
 * Picks the text of a phrase in a language.
 *
 * @param value - The phrase, one string or one string per language
 * @param locale - Language to read the phrase in
 * @returns The text in that language
 */
export function phrase(value: Phrase, locale: Locale): string {
    return typeof value === "string" ? value : value[locale];
}
