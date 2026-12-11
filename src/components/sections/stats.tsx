"use client";

import {
    Award,
    BookOpen,
    Box,
    Clock,
    Code2,
    Cpu,
    FileText,
    Gauge,
    GitFork,
    Github,
    GitMerge,
    GitPullRequest,
    GraduationCap,
    Layers,
    Monitor,
    Newspaper,
    Package,
    Tag,
    Trophy,
    Zap,
} from "lucide-react";
import Link from "next/link";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { ActivityChart } from "@/components/stats/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
    totalCertifications,
    totalCompletionBadges,
    totalGdevBadges,
    totalLabs,
} from "@/data/achievements";
import { contributions } from "@/data/contributions";
import { docs } from "@/data/docs";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { techCategories } from "@/data/technologies";
import { veilles } from "@/data/veille";
import { useApi } from "@/hooks/api";
import { useBrowserStats } from "@/hooks/browser";
import { useSmoothScroll } from "@/hooks/scroll";
import { formatYears } from "@/i18n/date";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { navigation } from "@/lib/nav";

const totalTech = techCategories.reduce((acc, cat) => acc + cat.items.length, 0);
const uniqueTags = new Set(projects.flatMap((p) => p.tags)).size;
const totalContributions = contributions.length;
const uniqueRepos = new Set(contributions.map((c) => c.repo)).size;
const mergedPRs = contributions.filter((c) => c.status === "merged").length;
const openPRs = contributions.filter((c) => c.status === "open").length;

type StatItem = {
    label: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    loading?: boolean;
    href?: string;
};

/**
 * Single stat card, optionally wrapped in a link.
 *
 * @param props - Stat item props
 * @returns The rendered stat card
 */
function StatCard({ label, value, icon: Icon, loading, href }: StatItem) {
    const card = (
        <Card className="card-hover h-full">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm text-muted-foreground font-normal">
                    <Icon className="h-4 w-4 text-primary" />
                    {label}
                </CardTitle>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <Skeleton className="h-8 w-16" />
                ) : (
                    <p className="text-2xl sm:text-3xl font-bold">{value}</p>
                )}
            </CardContent>
        </Card>
    );

    if (href) {
        return <Link href={href}>{card}</Link>;
    }

    return card;
}

/**
 * Stats page, shared by both languages.
 * Displays portfolio metrics: projects, watch topics, docs, technologies, certifications and
 * GitHub activity. It reads its language from the messages provider.
 *
 * @returns The rendered stats page
 */
export function Stats() {
    const t = useT("stats");
    const path = usePath();
    const locale = useLocale();
    const { tabs, urls } = navigation[locale];
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const { stats, loading } = useApi();
    const { browserStats, loading: browserLoading } = useBrowserStats();

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <main className="flex-1 container mx-auto px-4 pt-page pb-12">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-10 text-center">
                        <h1 className="mb-2 text-4xl font-bold">{t("title")}</h1>
                        <p className="text-xl text-muted-foreground">{t("subtitle")}</p>
                    </div>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("github.title")}
                        </h2>
                        <ActivityChart data={stats?.activity} loading={loading} />
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                            <StatCard
                                label={t("github.today")}
                                value={stats?.today ?? "\u2014"}
                                icon={Github}
                                loading={loading || stats?.today == null}
                            />
                            <StatCard
                                label={t("github.month")}
                                value={stats?.month ?? "\u2014"}
                                icon={Github}
                                loading={loading || stats?.month == null}
                            />
                            <StatCard
                                label={t("github.year")}
                                value={stats?.year ?? "\u2014"}
                                icon={Github}
                                loading={loading || stats?.year == null}
                            />
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("external.title")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mt-4">
                            <StatCard
                                label={t("external.pulls")}
                                value={totalContributions}
                                icon={GitPullRequest}
                                href={path("contributions")}
                            />
                            <StatCard
                                label={t("external.repos")}
                                value={uniqueRepos}
                                icon={GitFork}
                                href={path("contributions")}
                            />
                            <StatCard
                                label={t("external.merged")}
                                value={mergedPRs}
                                icon={GitMerge}
                                href={path("contributions")}
                            />
                            <StatCard
                                label={t("external.open")}
                                value={openPRs}
                                icon={GitPullRequest}
                                href={path("contributions")}
                            />
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("experience.title")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <StatCard
                                label={t("experience.frontend")}
                                value={formatYears(profile.experience.frontend, locale)}
                                icon={Code2}
                            />
                            <StatCard
                                label={t("experience.backend")}
                                value={formatYears(profile.experience.backend, locale)}
                                icon={Code2}
                            />
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("portfolio.title")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            <StatCard
                                label={t("portfolio.projects")}
                                value={projects.length}
                                icon={Package}
                                href={path("projects")}
                            />
                            <StatCard
                                label={t("portfolio.watch")}
                                value={veilles.length}
                                icon={Newspaper}
                                href={path("watch")}
                            />
                            <StatCard
                                label={t("portfolio.docs")}
                                value={docs.length}
                                icon={FileText}
                                href={path("help")}
                            />
                            <StatCard label={t("portfolio.tags")} value={uniqueTags} icon={Tag} />
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("technologies.title")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <StatCard
                                label={t("technologies.total")}
                                value={totalTech}
                                icon={Code2}
                                href={path("technologies")}
                            />
                            <StatCard
                                label={t("technologies.categories")}
                                value={techCategories.length}
                                icon={Layers}
                                href={path("technologies")}
                            />
                            <StatCard
                                label={t("technologies.languages")}
                                value={
                                    techCategories.find((c) => c.id === "languages")?.items
                                        .length ?? 0
                                }
                                icon={BookOpen}
                                href={path("technologies")}
                            />
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("certifications.title")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                            <StatCard
                                label={t("certifications.certifications")}
                                value={totalCertifications}
                                icon={Award}
                                href={path("certifications")}
                            />
                            <StatCard
                                label={t("certifications.badges")}
                                value={totalGdevBadges}
                                icon={Trophy}
                                href={path("badges")}
                            />
                            <StatCard
                                label={t("certifications.completion")}
                                value={totalCompletionBadges}
                                icon={GraduationCap}
                                href={path("completion")}
                            />
                            <StatCard
                                label={t("certifications.labs")}
                                value={totalLabs}
                                icon={BookOpen}
                                href={path("labs")}
                            />
                        </div>
                    </section>

                    <section className="mb-8">
                        <h2 className="text-lg font-semibold mb-4 text-muted-foreground uppercase tracking-wide text-xs">
                            {t("browser.title")}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <StatCard
                                label={t("browser.latency")}
                                value={
                                    browserStats?.apiLatency != null
                                        ? `${browserStats.apiLatency}ms`
                                        : "\u2014"
                                }
                                icon={Zap}
                                loading={browserLoading || browserStats?.apiLatency == null}
                            />
                            <StatCard
                                label={t("browser.load")}
                                value={
                                    browserStats?.pageLoadTime != null
                                        ? `${browserStats.pageLoadTime}ms`
                                        : "\u2014"
                                }
                                icon={Clock}
                                loading={browserLoading || browserStats?.pageLoadTime == null}
                            />
                            <StatCard
                                label={t("browser.ttfb")}
                                value={
                                    browserStats?.ttfb != null ? `${browserStats.ttfb}ms` : "\u2014"
                                }
                                icon={Gauge}
                                loading={browserLoading || browserStats?.ttfb == null}
                            />
                            <StatCard
                                label={t("browser.fps")}
                                value={browserStats?.fps ?? "\u2014"}
                                icon={Monitor}
                                loading={browserLoading || browserStats?.fps == null}
                            />
                            <StatCard
                                label={t("browser.nodes")}
                                value={browserStats?.domNodes ?? "\u2014"}
                                icon={Box}
                                loading={browserLoading || browserStats?.domNodes == null}
                            />
                            <StatCard
                                label={t("browser.memory")}
                                value={
                                    browserStats?.jsHeapMB != null
                                        ? `${browserStats.jsHeapMB} MB`
                                        : "\u2014"
                                }
                                icon={Cpu}
                                loading={browserLoading || browserStats?.jsHeapMB == null}
                            />
                        </div>
                    </section>
                </div>
            </main>
            <Footer />
        </div>
    );
}
