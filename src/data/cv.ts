import type { Locale } from "@/i18n/config";

import {
    alternanceSource,
    type ParcoursEntry,
    type ParcoursEntrySource,
    parcoursSource,
} from "./parcours";
import { profile } from "./profile";
import { favoriteTechs, techCategories } from "./technologies";

type CvExperienceId = "work" | "projects" | "software" | "design" | "art" | "junior";

type CvChipGroupId = "languages" | "design" | "frameworks" | "databases";

/**
 * Experience of the CV, as the data holds it: the title, the subtitle and the description are the
 * messages of its id, and the title of the work experience is the company.
 */
export interface CvExperience {
    id: CvExperienceId;
    start: string;
    end?: string;
}

interface CvFormation {
    id: ParcoursEntrySource["id"];
    school: string;
    start: string;
    end: string;
    status: ParcoursEntry["status"];
}

interface CvSkill {
    name: string;
    icon: string;
}

interface CvChipGroup {
    id: CvChipGroupId;
    items: string[];
}

/**
 * Address of the PDF of the CV in each language.
 * scripts/cv.ts prints the CV page of each language to the file named here.
 */
export const cvPdf = { fr: "/CV.pdf", en: "/CV-en.pdf" } as const satisfies Record<Locale, string>;

const latestWork = alternanceSource.find((work) => work.current) ?? alternanceSource[0];
const firstStart = alternanceSource.map((work) => work.start).sort()[0];

// The sheet lays the entries out in two columns, and three rows is what fits one A4 page
const experiences: CvExperience[] = [
    {
        id: "work",
        start: firstStart,
        end: latestWork.current ? undefined : latestWork.end,
    },
    { id: "projects", start: "2018-09" },
    { id: "software", start: "2020-09" },
    { id: "design", start: "2020-09", end: "2024-08" },
    { id: "art", start: "2019-09", end: "2021-08" },
    { id: "junior", start: "2016-09", end: "2018-08" },
];

// School and town as written on the CV, by formation id in parcours.ts
const schools: Record<CvFormation["id"], string> = {
    ipssi: "IPSSI, Saint-Quentin-en-Yvelines",
    ensitech: "Ensitech, Montigny-le-Bretonneux",
};

const formations: CvFormation[] = parcoursSource.map((entry) => ({
    id: entry.id,
    school: schools[entry.id],
    start: entry.start,
    end: entry.end,
    status: entry.status,
}));

const techItems = techCategories.flatMap((category) => category.items);

const formats = techCategories.find((c) => c.id === "formats")?.items.map((i) => i.name) ?? [];

// Eleven logos and the "See all" tile fill two rows of six, a twelfth adds a printed row
const maxLogos = 11;

const logos = favoriteTechs.filter((name) => !formats.includes(name)).slice(0, maxLogos);

/**
 * Lists the technologies of a category of the /tech page, minus those shown as logos.
 *
 * @param id - Category id in technologies.ts
 * @param order - Names to put first, in this order (the others follow in the /tech order)
 * @returns Names of the category without the logo ones, empty when the category does not exist
 */
function chipsOf(id: (typeof techCategories)[number]["id"], order: string[] = []): string[] {
    const category = techCategories.find((c) => c.id === id);
    const rank = (n: string) => (order.includes(n) ? order.indexOf(n) : order.length);

    return (category?.items ?? [])
        .map((item) => item.name)
        .filter((n) => !logos.includes(n))
        .sort((a, b) => rank(a) - rank(b));
}

// A print order, as the /tech order wraps one more line and no longer fits the A4 page
const frameworkOrder = [
    "React",
    "Vue.js",
    "Tailwind CSS",
    "Bootstrap",
    "Fastify",
    "Vite.js",
    "Flutter",
    "Vuetify",
    "VitePress",
    "jQuery",
];

const designTools = ["Figma", "Illustrator"];

// Dates, statuses and skill lists come from the site data, so the CV cannot drift from it
export const cv = {
    name: "Sylvain Lambert",
    company: latestWork.company,
    site: "sylvain.sh",
    email: profile.links.email,
    linkedin: profile.links.linkedin,
    years: profile.experience.backend,
    experiences,
    formations,
    skills: {
        logos: logos.map((name) => ({
            name,
            icon:
                techItems.find((item) => item.name === name)?.icon ??
                `/icons/tech/${name.toLowerCase()}.svg`,
        })) satisfies CvSkill[],
        more: techItems.filter((item) => !logos.includes(item.name)).length,
        chips: [
            [
                { id: "languages", items: chipsOf("languages") },
                {
                    id: "design",
                    items: [
                        "UX / UI",
                        "Wireframing",
                        "SEO",
                        "Blender",
                        ...designTools.filter((tool) => !logos.includes(tool)),
                    ],
                },
            ],
            [
                { id: "frameworks", items: chipsOf("frameworks", frameworkOrder) },
                { id: "databases", items: chipsOf("databases") },
            ],
        ] satisfies CvChipGroup[][],
    },
};
