import { rememberLocale } from "@/i18n/choice";
import type { Locale } from "@/i18n/config";
import { localize } from "@/i18n/routes";

/**
 * Switches the site to the other language.
 * It remembers the choice, then opens the same page in the other language, or the home page when
 * the page has no counterpart there. The lists of projects, watches and docs that tell whether an
 * address leads to a page are loaded here, on first use, so that the keyboard shortcut does not
 * carry them in the initial bundle. When they cannot be loaded, the address is translated as it is.
 *
 * @param pathname - Address of the page that is open
 * @param locale - Language of the page that is open
 * @returns A promise that settles once the navigation has started
 */
export async function switchLanguage(pathname: string, locale: Locale): Promise<void> {
    const other: Locale = locale === "fr" ? "en" : "fr";
    const lists = await Promise.all([
        import("@/data/projects"),
        import("@/data/veille"),
        import("@/lib/docs"),
    ]).catch(() => undefined);

    rememberLocale(other);
    window.location.assign(
        localize(
            pathname,
            other,
            lists &&
                ((id, kind) => {
                    if (kind === "project") return lists[0].projects.some((p) => p.id === id);
                    if (kind === "watch") return lists[1].veilles.some((v) => v.id === id);
                    return lists[2].hasHelpPage(id);
                })
        )
    );
}
