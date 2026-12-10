import type { Locale } from "@/i18n/config";
import { path } from "@/i18n/routes";
import en from "@/messages/en/nav.json";
import fr from "@/messages/fr/nav.json";

const dictionaries = { fr, en };

/**
 * Builds the tabs of the site in a language.
 * The three lists share their order: the tab label, its address and the title of its page.
 *
 * @param locale - Language of the labels and the titles
 * @returns The labels, the addresses and the document titles of the tabs
 */
function build(locale: Locale) {
    const messages = dictionaries[locale];

    return {
        tabs: [messages["tab.home"], messages["tab.projects"], messages["tab.career"]],
        urls: [path("home", locale), path("projects", locale), path("career", locale)],
        titles: [messages["title.home"], messages["title.projects"], messages["title.career"]],
    };
}

export const navigation = { fr: build("fr"), en: build("en") };

// Tabs of the French site, which the pages that have no English twin still use
export const { tabs, urls, titles } = navigation.fr;
