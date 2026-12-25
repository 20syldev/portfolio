import type { Locale } from "@/i18n/config";
import { path } from "@/i18n/routes";
import en from "@/messages/en/nav.json";
import fr from "@/messages/fr/nav.json";

const dictionaries = { fr, en };

// Anchor of each home section past the hero, in page order
const anchors: Record<Locale, string[]> = {
    fr: ["technologies", "projets", "certifications"],
    en: ["technologies", "projects", "certifications"],
};

/**
 * Builds the tabs of the site in a language.
 * The three tab lists share their order: the tab label, its address and the title of its page.
 *
 * @param locale - Language of the labels, the titles and the anchors
 * @returns The labels, addresses and document titles of the tabs, and the home section anchors
 */
function build(locale: Locale) {
    const messages = dictionaries[locale];

    return {
        tabs: [messages["tab.home"], messages["tab.projects"], messages["tab.career"]],
        urls: [path("home", locale), path("projects", locale), path("career", locale)],
        titles: [messages["title.home"], messages["title.projects"], messages["title.career"]],
        anchors: anchors[locale],
    };
}

export const navigation = { fr: build("fr"), en: build("en") };

// Tabs of the French site, which the pages that have no English twin still use
export const { tabs, urls } = navigation.fr;
