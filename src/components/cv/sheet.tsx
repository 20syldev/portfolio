import type { CSSProperties } from "react";

import { cv, type CvExperience } from "@/data/cv";
import type { Locale } from "@/i18n/config";
import { formatYears } from "@/i18n/date";
import { path } from "@/i18n/routes";
import { getT } from "@/i18n/server";
import { cn } from "@/lib/utils";

type Translate = ReturnType<typeof getT<"cv">>;

/**
 * Writes a month as a capitalised short month and year, e.g. "Sept. 2024" or "Sep 2024".
 *
 * @param date - ISO month or date such as "2024-09", or undefined for a period still running
 * @param locale - Language to write the month in
 * @param present - Word that stands for a period still running
 * @returns The formatted month, or the present word when no date is given
 */
function monthLabel(date: string | undefined, locale: Locale, present: string): string {
    if (!date) return present;
    const [year, month] = date.split("-").map(Number);
    const label = new Intl.DateTimeFormat(locale, {
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(Date.UTC(year, month - 1, 1)));
    return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * Gives the address of a page of the site as the sheet prints it: no trailing slash.
 *
 * @param route - Page to link to, among the routes that exist in the language
 * @param locale - Language of the sheet
 * @returns The path of the page without its trailing slash, empty for the French home page
 */
function pathOf(route: "home" | "contact" | "technologies", locale: Locale): string {
    return path(route, locale).replace(/\/$/, "");
}

/**
 * Gives the title of an experience: the company for the work-study, a message for the others.
 *
 * @param experience - Experience of the CV
 * @param t - Translation function of the cv namespace
 * @returns The title of the experience
 */
function titleOf(experience: CvExperience, t: Translate): string {
    return experience.id === "work" ? cv.company : t(`experience.${experience.id}.title`);
}

/**
 * Gives the line under the title of an experience, which only two of them have.
 *
 * @param experience - Experience of the CV
 * @param t - Translation function of the cv namespace
 * @returns The subtitle of the experience, or undefined when it has none
 */
function subtitleOf(experience: CvExperience, t: Translate): string | undefined {
    return experience.id === "work" || experience.id === "projects"
        ? t(`experience.${experience.id}.subtitle`)
        : undefined;
}

/**
 * CV as a bento sheet, in a fixed palette that does not follow the site theme.
 * In print it fills one A4 page, and the data-pdf="city" element only receives the postal
 * address when scripts/cv.ts prints the PDF, so the published page never shows it.
 *
 * @param props - Component props
 * @param props.locale - Language the sheet is written in
 * @returns The sheet, laid out on one A4 page in print
 */
export function Sheet({ locale }: { locale: Locale }) {
    const t = getT("cv", locale);
    const rows = Math.ceil(cv.experiences.length / 2);
    const month = (date?: string) => monthLabel(date, locale, t("present"));
    const home = `https://sylvain.sh${pathOf("home", locale)}`;
    const contact = `${cv.site}${pathOf("contact", locale)}`;

    return (
        <article
            aria-label={t("sheet.label")}
            className="cv-sheet mx-auto grid w-full max-w-[794px] grid-cols-1 gap-2.5 rounded-[28px] bg-white p-3 font-cv-sans text-[13px] leading-[1.48] text-cv-ink shadow-sm ring-1 ring-border sm:p-[26px] wide:grid-cols-6 print:min-h-[297mm] print:w-[210mm] print:max-w-none print:grid-rows-[minmax(156px,auto)_minmax(66px,auto)_auto_1fr_32px] print:rounded-none print:shadow-none print:ring-0"
        >
            <header className="flex flex-col items-start justify-between gap-5 rounded-[22px] bg-cv-ink px-[26px] pt-[22px] pb-5 text-white wide:col-span-4">
                <h1 className="font-cv-display text-[44px] leading-[0.95] font-extrabold tracking-[-0.04em] sm:text-[58px]">
                    {cv.name}
                </h1>
                <span className="rounded-full bg-cv-green px-[13px] py-[5px] text-[13.5px] font-bold text-cv-ink">
                    {t("role")}
                </span>
            </header>

            <div className="flex flex-col justify-between gap-1 rounded-[22px] bg-cv-green px-[22px] pt-[22px] pb-5 wide:col-span-2">
                <a
                    href={home}
                    className="font-cv-display text-[27px] leading-none font-extrabold tracking-[-0.02em] transition-colors hover:text-cv-accent"
                >
                    {cv.site}
                </a>
                <address className="flex flex-col gap-px text-[13.5px] font-semibold not-italic">
                    <a
                        href={`https://${contact}`}
                        className="transition-colors hover:text-cv-accent"
                    >
                        {cv.email}
                    </a>
                    <a href={cv.linkedin} className="transition-colors hover:text-cv-accent">
                        {cv.linkedin.replace(/^https?:\/\//, "")}
                    </a>
                    <span data-pdf="city" hidden />
                    <span>{t("licence")}</span>
                </address>
            </div>

            <p className="flex items-center rounded-[22px] bg-cv-blue px-7 py-4 text-[17px] leading-[1.35] font-medium tracking-[-0.005em] wide:col-span-6 print:py-0">
                {t("summary", { years: formatYears(cv.years, locale) })}
            </p>

            <section className="flex flex-col gap-2.5 rounded-[22px] bg-cv-paper px-[26px] pt-[18px] pb-5 wide:col-span-6">
                <h2 className="font-cv-display text-2xl font-extrabold tracking-[-0.02em]">
                    {t("section.experience")}
                </h2>
                <div
                    className="grid gap-y-[11px] wide:grid-flow-col wide:grid-cols-2 wide:grid-rows-[repeat(var(--rows),auto)] wide:gap-x-8"
                    style={{ "--rows": rows } as CSSProperties}
                >
                    {cv.experiences.map((experience) => {
                        const subtitle = subtitleOf(experience, t);

                        return (
                            <div key={experience.id} className="flex flex-col gap-[3px]">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-2.5">
                                    <h3 className="font-cv-display text-[16.5px] font-bold tracking-[-0.01em]">
                                        {titleOf(experience, t)}
                                    </h3>
                                    <span className="whitespace-nowrap text-xs font-semibold text-cv-muted">
                                        {month(experience.start)} - {month(experience.end)}
                                    </span>
                                </div>
                                {subtitle && (
                                    <span className="font-bold text-cv-accent">{subtitle}</span>
                                )}
                                <p className="text-cv-text">
                                    {t(`experience.${experience.id}.description`)}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            <section className="flex flex-col justify-between gap-2.5 rounded-[22px] bg-cv-yellow px-[22px] pt-4 pb-[18px] wide:col-span-4">
                <h2 className="font-cv-display text-2xl font-extrabold tracking-[-0.02em]">
                    {t("section.skills")}
                </h2>
                <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                    {cv.skills.logos.map((skill) => (
                        <li
                            key={skill.name}
                            className="flex flex-col items-center gap-0.5 rounded-xl bg-white px-0.5 pt-1.5 pb-1"
                        >
                            <img
                                src={skill.icon}
                                alt=""
                                width={20}
                                height={20}
                                className="h-5 w-5"
                            />
                            <span className="text-[10.5px] leading-tight font-bold whitespace-nowrap">
                                {skill.name}
                            </span>
                        </li>
                    ))}
                    <li className="flex">
                        <a
                            href={`https://sylvain.sh${pathOf("technologies", locale)}`}
                            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl bg-cv-ink px-0.5 pt-1.5 pb-1 text-white transition-colors hover:bg-cv-accent"
                        >
                            <span className="font-cv-display text-[15px] leading-5 font-extrabold">
                                +{cv.skills.more}
                            </span>
                            <span className="text-[10.5px] leading-tight font-bold">
                                {t("skills.all")}
                            </span>
                        </a>
                    </li>
                </ul>
                <div className="grid gap-y-2.5 sm:grid-cols-2 sm:gap-x-[22px]">
                    {cv.skills.chips.map((column) => (
                        <div key={column[0].id} className="flex flex-col gap-2.5">
                            {column.map((group) => (
                                <div key={group.id} className="flex flex-col gap-[5px]">
                                    <h3 className="font-bold">{t(`skills.${group.id}`)}</h3>
                                    <ul className="flex flex-wrap gap-1">
                                        {group.items.map((item) => (
                                            <li
                                                key={item}
                                                className="rounded-full bg-white px-[9px] py-0.5 text-xs font-medium"
                                            >
                                                {item}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    ))}
                </div>
            </section>

            <div className="flex flex-col gap-2.5 wide:col-span-2">
                <section className="flex flex-1 flex-col gap-[9px] rounded-[22px] bg-cv-pink px-5 py-4">
                    <h2 className="font-cv-display text-2xl font-extrabold tracking-[-0.02em]">
                        {t("section.education")}
                    </h2>
                    {cv.formations.map((formation) => (
                        <div key={formation.id} className="flex flex-col gap-1">
                            <h3 className="font-cv-display text-[15.5px] leading-[1.25] font-bold">
                                {t(`formation.${formation.id}.title`)}
                            </h3>
                            <span className="font-semibold">{formation.school}</span>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                <span className="text-[12.5px] font-semibold">
                                    {month(formation.start)} - {month(formation.end)}
                                </span>
                                <span
                                    className={cn(
                                        "rounded-full px-[9px] py-0.5 text-xs font-bold",
                                        formation.status === "current"
                                            ? "bg-cv-ink text-white"
                                            : "bg-white"
                                    )}
                                >
                                    {t(`status.${formation.status}`)}
                                </span>
                            </div>
                        </div>
                    ))}
                </section>
                <section className="flex flex-col gap-1 rounded-[22px] bg-cv-ink px-[22px] py-[18px] text-white">
                    <h2 className="font-cv-display text-lg font-extrabold tracking-[-0.01em]">
                        {t("section.languages")}
                    </h2>
                    <p className="text-sm font-medium">{t("spoken")}</p>
                </section>
            </div>

            <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-[22px] bg-cv-paper px-5 py-2 text-xs font-semibold wide:col-span-6 wide:rounded-full print:py-0">
                <span>
                    {cv.name} &copy; {new Date().getFullYear()}
                </span>
                <div className="flex gap-[18px]">
                    <a
                        href={home}
                        className="underline underline-offset-2 transition-colors hover:text-cv-accent"
                    >
                        {cv.site}
                    </a>
                    <a
                        href={`https://${contact}`}
                        className="underline underline-offset-2 transition-colors hover:text-cv-accent"
                    >
                        {contact}
                    </a>
                    <a
                        href={cv.linkedin}
                        className="underline underline-offset-2 transition-colors hover:text-cv-accent"
                    >
                        LinkedIn
                    </a>
                </div>
            </footer>
        </article>
    );
}
