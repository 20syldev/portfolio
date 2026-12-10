import { useLocale } from "@/i18n/provider";
import { navigation } from "@/lib/nav";

/**
 * Gives the tabs of the site in the language of the page.
 *
 * @returns The labels, the addresses and the document titles of the tabs
 */
export function useNav() {
    return navigation[useLocale()];
}
