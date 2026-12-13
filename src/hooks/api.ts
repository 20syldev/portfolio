"use client";

import { useEffect, useState } from "react";

import { useLocale } from "@/i18n/provider";

interface ActivityDay {
    date: string;
    count: number;
}

export interface ActivityWeek {
    week: string;
    total: number;
    days: ActivityDay[];
}

interface Stats {
    today?: string;
    month?: string;
    year?: string;
    activity?: ActivityWeek[];
}

type Versions = Record<string, string>;

/**
 * Statuses the site draws as a badge.
 * "archived" also exists in the API but is read from the project frontmatter at build time,
 * where it drives the sort order and the inactive style.
 */
const statusNames = ["new", "patched", "updated", "wip"] as const;

export type StatusName = (typeof statusNames)[number];

interface ApiProject {
    version?: string;
    label?: string;
    label_en?: string;
    status?: string;
}

interface ApiNotice {
    tag?: string;
    active?: boolean;
}

interface ApiResponse {
    stats?: { activity?: ActivityWeek[] };
    projects?: Record<string, ApiProject | null>;
    notice?: ApiNotice;
}

interface CachedData {
    stats: Stats | null;
    versions: Versions | null;
    englishVersions: Versions | null;
    released: Record<string, boolean>;
    statuses: Record<string, StatusName>;
    notifTag: string | null;
    notifActive: boolean;
}

let cachedData: CachedData | null = null;
let fetchPromise: Promise<CachedData> | null = null;

const defaultData: CachedData = {
    stats: null,
    versions: null,
    englishVersions: null,
    released: {},
    statuses: {},
    notifTag: null,
    notifActive: false,
};

/**
 * Narrows a raw value from the API to a known status.
 *
 * @param value - Raw status name from the API
 * @returns Whether the value is a known status
 */
function isStatus(value: unknown): value is StatusName {
    return statusNames.some((name) => name === value);
}

/**
 * Tells whether a label looks like a version number, for entries the API has not migrated to the
 * `version` key yet.
 *
 * @param label - Raw label from the API
 * @returns Whether the label starts like a version, such as "1.5.0" or "v0.2.0"
 */
function isVersion(label: string): boolean {
    return /^v?\d/.test(label);
}

/**
 * Reads the version badges and statuses from the `projects` map of the API response.
 * `version` is a release number: its badge links to the release. `label` is a free text in French,
 * with `label_en` as its English text, shown without a link; when only a label is sent and it looks
 * like a version, it counts as one. `version` wins when both are sent.
 * Entries without either or with an unknown status simply contribute nothing.
 *
 * @param projects - Raw `projects` map, keyed by API project key
 * @returns Badge texts in both languages, which of them are releases, and statuses, all keyed by
 * API project key
 */
function readProjects(
    projects: ApiResponse["projects"]
): Pick<CachedData, "versions" | "englishVersions" | "released" | "statuses"> {
    const versions: Versions = {};
    const englishVersions: Versions = {};
    const released: Record<string, boolean> = {};
    const statuses: Record<string, StatusName> = {};

    for (const [key, project] of Object.entries(projects ?? {})) {
        if (typeof project?.version === "string") {
            versions[key] = project.version;
            englishVersions[key] = project.version;
            released[key] = true;
        } else if (typeof project?.label === "string") {
            versions[key] = project.label;
            englishVersions[key] =
                typeof project.label_en === "string" ? project.label_en : project.label;
            released[key] = isVersion(project.label);
        }
        if (isStatus(project?.status)) statuses[key] = project.status;
    }
    return { versions, englishVersions, released, statuses };
}

/**
 * Fetches and caches portfolio API data including stats, versions, project statuses and the notice.
 * Concurrent callers share a single in-flight request to avoid duplicate fetches.
 *
 * @returns API data with stats, versions in the language of the page, project statuses, notice
 * and loading state
 */
export function useApi(): Omit<CachedData, "englishVersions"> & { loading: boolean } {
    const locale = useLocale();
    const [data, setData] = useState<CachedData>(cachedData || defaultData);
    const [loading, setLoading] = useState(!cachedData);

    useEffect(() => {
        if (cachedData) return;

        if (!fetchPromise) {
            fetchPromise = fetch("https://api.sylvain.sh/latest/website", {
                signal: AbortSignal.timeout(4000),
            })
                .then((res) => res.json())
                .then((api: ApiResponse | null) => {
                    const raw = api?.stats;
                    const activity: ActivityWeek[] = raw?.activity || [];

                    // Derive contribution counts from activity data
                    const today = new Date().toISOString().split("T")[0];
                    const monthStart = today.slice(0, 8) + "01";
                    const allDays = activity.flatMap((w) => w.days);

                    const todayCount = allDays
                        .filter((d) => d.date === today)
                        .reduce((s, d) => s + d.count, 0);
                    const monthCount = allDays
                        .filter((d) => d.date >= monthStart)
                        .reduce((s, d) => s + d.count, 0);
                    const yearCount = activity.reduce((s, w) => s + w.total, 0);

                    cachedData = {
                        stats: raw
                            ? {
                                  today: String(todayCount),
                                  month: String(monthCount),
                                  year: String(yearCount),
                                  activity,
                              }
                            : null,
                        ...readProjects(api?.projects),
                        notifTag: api?.notice?.tag || null,
                        notifActive: api?.notice?.active || false,
                    };
                    return cachedData;
                })
                .catch(() => defaultData);
        }

        fetchPromise.then((result) => setData(result)).finally(() => setLoading(false));
    }, []);

    const { englishVersions, ...rest } = data;

    return { ...rest, versions: locale === "en" ? englishVersions : data.versions, loading };
}
