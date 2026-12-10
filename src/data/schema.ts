import { profile } from "@/data/profile";
import { formatYears } from "@/i18n/date";

export const experience = `Développeur Front-end depuis ${formatYears(profile.experience.frontend, "fr")} et Back-end depuis ${formatYears(profile.experience.backend, "fr")}.`;

export const siteDescription = `${experience} Portfolio présentant mes projets et compétences.`;

const website = {
    "@type": "WebSite",
    "@id": "https://sylvain.sh/#website",
    url: "https://sylvain.sh/",
    name: "Sylvain L.",
    alternateName: [
        "Sylvain L. - Portfolio",
        "Sylvain L. - Développeur Full-Stack",
        "20syldev",
        "Portfolio de Sylvain L.",
        "20syl",
    ],
    description: siteDescription,
    inLanguage: "fr-FR",
    author: { "@id": "https://sylvain.sh/#person" },
};

const person = {
    "@type": "Person",
    "@id": "https://sylvain.sh/#person",
    name: "Sylvain L.",
    url: "https://sylvain.sh/",
    email: "contact@sylvain.sh",
    jobTitle: "Développeur Full-Stack",
    worksFor: {
        "@type": "Organization",
        name: "Zenetys",
    },
    alumniOf: [
        { "@type": "EducationalOrganization", name: "IPSSI" },
        { "@type": "EducationalOrganization", name: "Ensitech" },
    ],
    knowsAbout: [
        "Développement web",
        "Front-end",
        "Back-end",
        "Cybersécurité",
        "Intelligence artificielle",
    ],
    sameAs: [
        "https://github.com/20syldev",
        "https://linkedin.com/in/sylvainlmb",
        "https://g.dev/20syl",
    ],
};

// Home page only: Google reads the site name from the WebSite node of the home page
export const homeSchema = {
    "@context": "https://schema.org",
    "@graph": [website, person],
};

export const personSchema = {
    "@context": "https://schema.org",
    ...person,
};
