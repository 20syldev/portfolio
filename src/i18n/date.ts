import type { Locale } from "./config";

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
    return new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(Date.UTC(year, number - 1, 1)));
}

/**
 * Writes a number of years in the language of the page, e.g. "10 ans" or "10 years".
 *
 * @param years - Number of whole years
 * @param locale - Language to write the duration in
 * @returns The duration with its unit
 */
export function formatYears(years: number, locale: Locale): string {
    return new Intl.NumberFormat(locale, {
        style: "unit",
        unit: "year",
        unitDisplay: "long",
    }).format(years);
}
