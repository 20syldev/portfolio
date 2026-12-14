import type { Locale } from "./config";

const monthFormats = new Map<Locale, Intl.DateTimeFormat>();
const dayFormats = new Map<Locale, Intl.DateTimeFormat>();
const longDayFormats = new Map<Locale, Intl.DateTimeFormat>();
const yearFormats = new Map<Locale, Intl.NumberFormat>();

/**
 * Reads a formatter from a per-language cache, building it on the first request, so that a
 * component that formats on every render does not build a new Intl object each time.
 *
 * @param cache - Formatters already built, by language
 * @param locale - Language of the formatter
 * @param create - Builds the formatter of a language
 * @returns The cached formatter of the language
 */
function cached<T>(cache: Map<Locale, T>, locale: Locale, create: (locale: Locale) => T): T {
    let formatter = cache.get(locale);
    if (!formatter) {
        formatter = create(locale);
        cache.set(locale, formatter);
    }
    return formatter;
}

/**
 * Writes a month in the language of the page, e.g. "septembre 2024" or "September 2024".
 * Dates are stored as ISO months, so that no language has to be typed by hand in the data.
 *
 * @param month - Month as YYYY-MM
 * @param locale - Language to write the month in
 * @returns The month name followed by the year
 */
export function formatMonth(month: string, locale: Locale): string {
    const [year, number] = month.split("-").map(Number);
    const format = cached(
        monthFormats,
        locale,
        (lang) => new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" })
    );
    return format.format(new Date(Date.UTC(year, number - 1, 1)));
}

/**
 * Writes a day with an abbreviated month in the language of the page, e.g. "7 sept. 2026" or
 * "Sep 7, 2026". Days are stored as ISO days, so that no language has to be typed by hand.
 *
 * @param day - Day as YYYY-MM-DD
 * @param locale - Language to write the day in
 * @returns The day, the abbreviated month and the year, in the order of the language
 */
export function formatDay(day: string, locale: Locale): string {
    const [year, month, number] = day.split("-").map(Number);
    const format = cached(
        dayFormats,
        locale,
        (lang) =>
            new Intl.DateTimeFormat(lang, {
                day: "numeric",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
            })
    );
    return format.format(new Date(Date.UTC(year, month - 1, number)));
}

/**
 * Writes a day with its full month in the language of the page, e.g. "23 novembre 2026" or
 * "November 23, 2026".
 *
 * @param day - Day as YYYY-MM-DD
 * @param locale - Language to write the day in
 * @returns The day, the month and the year, in the order of the language
 */
export function formatLongDay(day: string, locale: Locale): string {
    const [year, month, number] = day.split("-").map(Number);
    const format = cached(
        longDayFormats,
        locale,
        (lang) =>
            new Intl.DateTimeFormat(lang, {
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
            })
    );
    return format.format(new Date(Date.UTC(year, month - 1, number)));
}

/**
 * Writes a number of years in the language of the page, e.g. "10 ans" or "10 years".
 *
 * @param years - Number of whole years
 * @param locale - Language to write the duration in
 * @returns The duration with its unit
 */
export function formatYears(years: number, locale: Locale): string {
    const format = cached(
        yearFormats,
        locale,
        (lang) => new Intl.NumberFormat(lang, { style: "unit", unit: "year", unitDisplay: "long" })
    );
    return format.format(years);
}
