import { useMemo } from "react";

import {
    alternanceSource,
    bacSource,
    now,
    type ParcoursEntry,
    type ParcoursEntrySource,
    type ParcoursProject,
    type ParcoursProjectSource,
    parcoursSource,
    type ParcoursWork,
    type ParcoursWorkSource,
} from "@/data/parcours";
import type { Locale } from "@/i18n/config";
import { formatMonth } from "@/i18n/date";
import { useLocale, useT } from "@/i18n/provider";
import { path } from "@/i18n/routes";

type Translate = ReturnType<typeof useT<"parcours">>;

/**
 * Writes the academic path, the work-study roles and the secondary education in a language.
 *
 * @param locale - Language of the sentences and of the months
 * @param t - Translation function of the parcours messages
 * @returns The formations and the roles, most recent first, and the secondary education
 */
function build(locale: Locale, t: Translate) {
    const month = (value: string): string =>
        value === now ? t("now") : formatMonth(value, locale);

    const toProject = (source: ParcoursProjectSource): ParcoursProject => ({
        name: source.name,
        repo: source.repo,
        branch: source.branch,
        icon: source.icon,
        description: source.description ? t(source.description) : undefined,
        from: source.from ? month(source.from) : undefined,
        to: source.to ? month(source.to) : undefined,
        tags: source.tags,
        archived: source.archived,
    });

    const toEntry = (source: ParcoursEntrySource): ParcoursEntry => ({
        id: source.id,
        school: source.school,
        degree: t(`${source.id}.degree`),
        short: t(`${source.id}.short`),
        field: t(`${source.id}.field`),
        start: source.start,
        end: source.end,
        from: month(source.from),
        to: month(source.to),
        status: source.status,
        description: t(`${source.id}.description`),
        skills: source.skills?.map((skill) => (typeof skill === "string" ? skill : t(skill.key))),
        skillsNote: source.skillsNote
            ? t(source.skillsNote, { month: month(source.from) })
            : undefined,
        document: source.document
            ? { label: t(source.document.label), file: source.document.file }
            : undefined,
        projects: source.projects?.map(toProject),
    });

    const toWork = (source: ParcoursWorkSource): ParcoursWork => ({
        id: source.id,
        company: source.company,
        role: t(`${source.id}.role`),
        start: source.start,
        end: source.end,
        from: month(source.from),
        to: month(source.to),
        href: source.href ? path(source.href, locale) : undefined,
        current: source.current,
    });

    return {
        parcours: parcoursSource.map(toEntry),
        alternance: alternanceSource.map(toWork),
        bac: {
            school: t("bac.school"),
            city: bacSource.city,
            degree: t("bac.degree"),
            field: t("bac.field"),
            from: month(bacSource.from),
            to: month(bacSource.to),
        },
    };
}

/**
 * Gives the academic path, the work-study roles and the secondary education in the language of
 * the page: every sentence comes from the parcours messages and every month is written with the
 * name of the month in that language. The tables are built once per language.
 *
 * @returns The formations and the roles, most recent first, and the secondary education
 */
export function useParcours() {
    const locale = useLocale();
    const t = useT("parcours");

    return useMemo(() => build(locale, t), [locale, t]);
}
