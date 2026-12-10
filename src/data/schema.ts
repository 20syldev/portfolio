import { profile } from "@/data/profile";
import type { Locale } from "@/i18n/config";
import { formatYears } from "@/i18n/date";
import { getT } from "@/i18n/server";

/**
 * Builds the texts and the structured data of the site in a language.
 * The WebSite node names the site for Google, so only the home page of the domain carries it.
 *
 * @param locale - Language of the texts
 * @returns The experience line, the site description and the structured data of the home page
 * and of the person
 */
export function getSchema(locale: Locale) {
    const t = getT("meta", locale);

    const experience = t("experience", {
        frontend: formatYears(profile.experience.frontend, locale),
        backend: formatYears(profile.experience.backend, locale),
    });
    const siteDescription = t("description", { experience });

    const website = {
        "@type": "WebSite",
        "@id": "https://sylvain.sh/#website",
        url: "https://sylvain.sh/",
        name: "Sylvain L.",
        alternateName: [t("name.portfolio"), t("name.title"), "20syldev", t("name.of"), "20syl"],
        description: siteDescription,
        inLanguage: t("language"),
        author: { "@id": "https://sylvain.sh/#person" },
    };

    const person = {
        "@type": "Person",
        "@id": "https://sylvain.sh/#person",
        name: "Sylvain L.",
        url: "https://sylvain.sh/",
        email: "contact@sylvain.sh",
        jobTitle: t("jobTitle"),
        worksFor: {
            "@type": "Organization",
            name: "Zenetys",
        },
        alumniOf: [
            { "@type": "EducationalOrganization", name: "IPSSI" },
            { "@type": "EducationalOrganization", name: "Ensitech" },
        ],
        knowsAbout: [
            t("knows.web"),
            t("knows.front"),
            t("knows.back"),
            t("knows.security"),
            t("knows.ai"),
        ],
        sameAs: [
            "https://github.com/20syldev",
            "https://linkedin.com/in/sylvainlmb",
            "https://g.dev/20syl",
        ],
    };

    return {
        experience,
        siteDescription,
        homeSchema: {
            "@context": "https://schema.org",
            "@graph": [website, person],
        },
        personSchema: {
            "@context": "https://schema.org",
            ...person,
        },
    };
}

export const { experience, siteDescription, homeSchema, personSchema } = getSchema("fr");
