import type { Locale } from "./config";
import { crossedPaths } from "./routes";

export const choiceKey = "language";
export const redirectKey = "redirected";
export const visitKey = "english";

/**
 * Remembers the language the visitor picked, so that the home page of the French site stops
 * guessing it from the browser.
 *
 * @param locale - Language the visitor switched to
 */
export function rememberLocale(locale: Locale): void {
    try {
        localStorage.setItem(choiceKey, locale);
    } catch {
        return;
    }
}

/**
 * Notes that this tab has shown the English site, so that dropping /en from the address is taken
 * as asking for French.
 */
export function rememberEnglishVisit(): void {
    try {
        sessionStorage.setItem(visitKey, "1");
    } catch {
        return;
    }
}

/**
 * Script run by the home page of the French site before it is painted.
 * It sends to the English site the visitor who asked for it with the language switch, or else the
 * one whose browser lists English and no French. Robots and automated browsers are left alone, so
 * that the French home page keeps being the one that gets indexed. The visit is flagged for the
 * notice shown on the English home page only when the browser made the choice. A tab that has
 * already shown the English site is left on the French page, which becomes the remembered choice.
 */
export const redirectScript = `(function () {
    try {
        if (sessionStorage.getItem("${visitKey}")) {
            sessionStorage.removeItem("${visitKey}");
            localStorage.setItem("${choiceKey}", "fr");
            return;
        }
        var stored = localStorage.getItem("${choiceKey}");
        var english = stored === "en";
        if (!stored) {
            if (navigator.webdriver) return;
            if (/bot|crawl|spider|slurp|lighthouse|pagespeed|gtmetrix|headless|prerender/i.test(navigator.userAgent)) return;
            var languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ""];
            var has = function (code) {
                return languages.some(function (language) {
                    return language.toLowerCase().split("-")[0] === code;
                });
            };
            english = has("en") && !has("fr");
            if (english) sessionStorage.setItem("${redirectKey}", "1");
        }
        if (english) location.replace("/en/" + location.hash.replace("#projets", "#projects"));
    } catch (error) {}
})();`;

/**
 * Script run by the 404 page before it is painted.
 * An address whose words and /en disagree, such as /project/dropr or /en/projet/dropr, is sent to
 * the page it stands for. A French page reached that way becomes the remembered choice for a tab
 * that has shown the English site.
 */
export const crossedScript = `(function () {
    try {
        var crossed = ${JSON.stringify(crossedPaths())};
        var address = location.pathname.replace(/\\/+$/, "");
        var target = "";
        crossed.pages.forEach(function (pair) {
            if (address === pair[0]) target = pair[1];
        });
        crossed.items.forEach(function (pair) {
            if (!target && address.indexOf(pair[0]) === 0) {
                target = pair[1] + address.slice(pair[0].length) + "/";
            }
        });
        if (!target) return;
        if (target.indexOf("/en/") !== 0 && sessionStorage.getItem("${visitKey}")) {
            sessionStorage.removeItem("${visitKey}");
            localStorage.setItem("${choiceKey}", "fr");
        }
        location.replace(target + location.search + location.hash);
    } catch (error) {}
})();`;
