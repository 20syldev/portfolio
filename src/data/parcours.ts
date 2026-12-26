import type { Route } from "@/i18n/routes";
import type fr from "@/messages/fr/parcours.json";

type Key = keyof typeof fr;

/**
 * Marker of a period that is still running, written "now" in the language of the page.
 */
export const now = "now";

/**
 * Skill of a formation: a tag that reads the same in every language, or the key of the message
 * that names it.
 */
type Skill = string | { key: Key };

/**
 * A school project as the data tables hold it, without its sentences.
 * The description is the key of a message, and the months are ISO months or the now marker.
 * `archived` is only set for a project without a page, which would otherwise say it.
 */
export interface ParcoursProjectSource {
    name: string;
    repo: string;
    branch: string;
    icon: string;
    description?: Key;
    from?: string;
    to?: string;
    tags?: string[];
    archived?: boolean;
}

/**
 * A formation as the data tables hold it, without its sentences.
 * The degree, the short name, the field and the description are the messages of its id.
 */
export interface ParcoursEntrySource {
    id: "ipssi" | "ensitech";
    school: string;
    start: string;
    end: string;
    from: string;
    to: string;
    status: ParcoursEntry["status"];
    skills?: Skill[];
    skillsNote?: Key;
    document?: { label: Key; file: string };
    projects?: ParcoursProjectSource[];
}

/**
 * A work-study role as the data tables hold it, without its sentences.
 * The role is the message of its id, and the link is the name of a route.
 */
export interface ParcoursWorkSource {
    id: "zenetys-fullstack" | "zenetys-web";
    company: string;
    start: string;
    end: string;
    from: string;
    to: string;
    href?: Route;
    current?: boolean;
}

export interface ParcoursProject {
    name: string;
    repo: string;
    branch: string;
    icon: string;
    description?: string;
    from?: string;
    to?: string;
    tags?: string[];
    archived?: boolean;
}

export interface ParcoursEntry {
    id: string;
    school: string;
    degree: string;
    short: string;
    field?: string;
    start: string;
    end: string;
    from: string;
    to: string;
    status: "upcoming" | "current" | "done";
    description?: string;
    skills?: string[];
    skillsNote?: string;
    document?: { label: string; file: string };
    projects?: ParcoursProject[];
}

export interface ParcoursWork {
    id: string;
    company: string;
    role: string;
    start: string;
    end: string;
    from: string;
    to: string;
    href?: string;
    current?: boolean;
}

// Ordered by interest rather than by date: the active project first, the least notable last
const btsProjects: ParcoursProjectSource[] = [
    {
        name: "WrkIT",
        repo: "wrkit",
        branch: "master",
        icon: "bot",
        from: "2024-09",
        to: now,
    },
    {
        name: "StadiumCompany",
        repo: "stadiumcompany",
        branch: "master",
        icon: "chart",
        from: "2025-12",
        to: "2026-06",
    },
    {
        name: "LeBonChar",
        repo: "lebonchar",
        branch: "master",
        icon: "car",
        from: "2025-06",
        description: "project.lebonchar.description",
    },
    {
        name: "PPE C#",
        repo: "PPE-csharp",
        branch: "master",
        icon: "database",
        from: "2025-12",
        to: "2026-01",
        description: "project.PPE-csharp.description",
        tags: ["C#", "Avalonia", "PostgreSQL", ".NET 8", "2FA"],
        archived: true,
    },
    {
        name: "Planning",
        repo: "planning",
        branch: "master",
        icon: "calendar",
        from: "2025-12",
        to: "2026-03",
    },
    {
        name: "FlyRadars",
        repo: "flyradars",
        branch: "master",
        icon: "plane",
        from: "2026-01",
        description: "project.flyradars.description",
        tags: ["TypeScript", "React", "Express", "PostgreSQL", "Vite"],
        archived: true,
    },
];

/**
 * Academic path (schools, degrees and school projects), most recent first.
 * The tables hold no sentence: those live in the parcours messages and useParcours() writes them
 * in the language of the page, with the months of the tables.
 */
export const parcoursSource: ParcoursEntrySource[] = [
    {
        id: "ipssi",
        school: "IPSSI",
        start: "2026-10-01",
        end: "2027-10-31",
        from: "2026-10",
        to: "2027-10",
        status: "current",
        skills: [
            { key: "ipssi.skill.architecture" },
            { key: "ipssi.skill.ai" },
            { key: "ipssi.skill.design" },
            { key: "ipssi.skill.management" },
        ],
        skillsNote: "ipssi.skillsNote",
    },
    {
        id: "ensitech",
        school: "ENSITECH",
        start: "2024-09-01",
        end: "2026-08-28",
        from: "2024-09",
        to: "2026-08",
        status: "done",
        skills: [
            { key: "ensitech.skill.fullstack" },
            { key: "ensitech.skill.ui" },
            "PHP",
            "TypeScript",
            "C#",
            "SQL",
            "Docker",
            { key: "ensitech.skill.mvc" },
        ],
        document: {
            label: "ensitech.document",
            file: "/E5 - Tableau Synth\u00e8se - Sylvain L.pdf",
        },
        projects: btsProjects,
    },
];

/**
 * Work-study path (companies and roles), most recent first.
 */
export const alternanceSource: ParcoursWorkSource[] = [
    {
        id: "zenetys-fullstack",
        company: "Zenetys",
        start: "2026-08-31",
        end: "2027-10-31",
        from: "2026-08",
        to: "2027-10",
        href: "projects",
        current: true,
    },
    {
        id: "zenetys-web",
        company: "Zenetys",
        start: "2024-09-01",
        end: "2026-08-28",
        from: "2024-09",
        to: "2026-08",
        href: "projects",
    },
];

/**
 * Secondary education, displayed discreetly at the bottom of the timeline.
 * The school, the degree and the field are the bac messages.
 */
export const bacSource = {
    city: "La Queue-les-Yvelines",
    from: "2021-09",
    to: "2024-06",
};
