"use client";

import {
    Award,
    Briefcase,
    BriefcaseBusiness,
    Dot,
    Github,
    GitPullRequest,
    GraduationCap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import { Sparkline } from "@/components/stats/chart";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { badgeRounding, GalleryTooltipContent } from "@/components/ui/gallery";
import { PagerDot } from "@/components/ui/pager";
import { Period } from "@/components/ui/period";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
    Certification,
    certifications,
    completionBadges,
    gdevBadges,
    totalCertifications,
    totalCompletionBadges,
    totalGdevBadges,
} from "@/data/achievements";
import { contributions } from "@/data/contributions";
import { profile } from "@/data/profile";
import { useApi } from "@/hooks/api";
import { useParcours } from "@/hooks/parcours";
import { useDragScroll } from "@/hooks/scroll";
import { useVisible } from "@/hooks/visible";
import { formatYears } from "@/i18n/date";
import { phrase } from "@/i18n/phrase";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { random } from "@/lib/utils";

const certPool: Certification[] = certifications.flatMap((cat) => cat.items);
const completionPool: Certification[] = completionBadges.flatMap((cat) => cat.items);
const gdevPool: Certification[] = gdevBadges.flatMap((cat) => cat.items);

const pools = [certPool, completionPool, gdevPool];
const certDisplayCount = 12;
const certMaxRows = 2;

/**
 * Returns N random certifications from a random pool.
 * Ensures that the same pool is not picked consecutively to maintain variety.
 *
 * @param n - Number of items to pick
 * @param excludeIndex - Pool index to exclude (ensures category alternation)
 * @returns The selected items and the pool index used
 */
function pickRandomCerts(
    n: number,
    excludeIndex?: number
): { items: Certification[]; poolIndex: number } {
    const candidates = pools.map((pool, i) => ({ pool, i })).filter(({ i }) => i !== excludeIndex);
    const { pool, i } = candidates[Math.floor(Math.random() * candidates.length)];
    return { items: random.shuffle(pool).slice(0, n), poolIndex: i };
}

const count = 3;

/**
 * Education and work experience card, linking to the full path on /parcours.
 * Displays the two most recent formations, the work-study company and years of experience.
 *
 * @param props - Component properties.
 * @param props.className - Optional CSS class.
 */
function ParcoursCard({ className }: { className?: string }) {
    const t = useT("home");
    const path = usePath();
    const locale = useLocale();
    const { parcours, alternance } = useParcours();
    const latestParcours = parcours.slice(0, 2);
    const currentWork = alternance.find((work) => work.current) ?? alternance[0];

    return (
        <Card className={`card-hover relative ${className || ""}`}>
            <Link
                href={path("career")}
                aria-label={t("cards.parcours.link")}
                className="absolute inset-0 z-0 rounded-xl"
            />
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-sm lg:text-base xl:text-lg font-medium">
                    <GraduationCap className="h-4 w-4 lg:h-5 lg:w-5 xl:h-6 xl:w-6 text-primary" />
                    {t("cards.parcours.title")}
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm lg:text-base xl:text-lg">
                <div className="space-y-2">
                    {latestParcours.map((entry) => (
                        <div key={entry.id} className="flex items-baseline justify-between gap-2">
                            <p className="min-w-0 truncate">
                                <span className="font-medium">{entry.school}</span>
                                <span className="ml-2 text-xs text-muted-foreground">
                                    {entry.short}
                                </span>
                            </p>
                            <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
                                <Period
                                    from={entry.start.slice(0, 4)}
                                    to={entry.end.slice(0, 4)}
                                    iconClassName="h-2.5 w-2.5"
                                />
                            </span>
                        </div>
                    ))}
                </div>
                <div className="border-t pt-3">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                            <Briefcase className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <p className="min-w-0 truncate">
                                <span className="font-medium">{currentWork.company}</span>
                                <span className="ml-2 text-xs text-muted-foreground">
                                    {currentWork.role}
                                </span>
                            </p>
                        </div>
                        <Link
                            href={path("projects")}
                            scroll={false}
                            className="relative z-10 shrink-0"
                        >
                            <Button variant="outline" size="sm" className="h-6 px-2 text-xs">
                                {t("cards.parcours.projects")}
                                <BriefcaseBusiness className="ml-1 h-3 w-3" />
                            </Button>
                        </Link>
                    </div>
                </div>
                <div className="border-t pt-3 space-y-1 text-xs">
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">
                            {t("cards.parcours.frontend")}
                        </span>
                        <span className="font-medium">
                            {formatYears(profile.experience.frontend, locale)}
                        </span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-muted-foreground">{t("cards.parcours.backend")}</span>
                        <span className="font-medium">
                            {formatYears(profile.experience.backend, locale)}
                        </span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * GitHub profile card.
 * Displays commit counts and notable contributions.
 *
 * @param props - Component properties.
 * @param props.stats - API stats for commit counts.
 * @param props.loading - Whether API data is still loading.
 * @param props.className - Optional CSS class.
 */
function GitHubCard({
    stats,
    loading,
    className,
}: {
    stats: ReturnType<typeof useApi>["stats"];
    loading?: boolean;
    className?: string;
}) {
    const t = useT("home");
    const path = usePath();
    const [displayed, setDisplayed] = useState<typeof contributions>([]);

    useEffect(() => {
        setDisplayed(random.shuffle(contributions).slice(0, 2));
    }, []);

    return (
        <Card className={`card-hover ${className || ""}`}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm lg:text-base xl:text-lg font-medium">
                    <Github className="h-4 w-4 lg:h-5 lg:w-5 xl:h-6 xl:w-6 text-primary" />
                    GitHub
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 lg:space-y-4 xl:space-y-5 text-sm lg:text-base xl:text-lg">
                <a
                    href="https://github.com/20syldev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block font-medium hover:text-primary"
                >
                    @20syldev
                </a>
                <Link href={path("stats")} aria-label={t("cards.github.stats")}>
                    {loading ? (
                        <Skeleton className="h-[75px] w-full rounded" />
                    ) : (
                        <Sparkline data={stats?.activity} className="w-full h-[75px]" interactive />
                    )}
                </Link>
                <div className="border-t pt-3 mt-2 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-1.5 text-muted-foreground mb-2">
                        <div className="flex items-center gap-1.5">
                            <GitPullRequest className="h-3 w-3" />
                            <span>{t("cards.github.external")}</span>
                        </div>
                        <Link
                            href={path("contributions")}
                            className="hover:text-primary transition-colors"
                        >
                            {t("cards.github.all", { count: contributions.length })}
                        </Link>
                    </div>
                    {displayed.map((pr) => (
                        <a
                            key={pr.url}
                            href={pr.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 hover:text-primary"
                        >
                            <span className="truncate text-muted-foreground">{pr.repo}</span>
                            <span className="shrink-0 truncate max-w-[45%]">{pr.title}</span>
                        </a>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * Certifications card.
 * Displays certification badges in a grid layout.
 *
 * @param props - Component properties.
 * @param props.className - Optional CSS class.
 */
function CertificationsCard({ className }: { className?: string }) {
    const t = useT("home");
    const path = usePath();
    const locale = useLocale();
    const [displayed, setDisplayed] = useState<Certification[]>([]);
    const [visible, setVisible] = useState(true);
    const [loaded, setLoaded] = useState<Set<string>>(new Set());
    const [started, setStarted] = useState(false);
    const lastPoolIndex = useRef<number | undefined>(undefined);
    const cardRef = useRef<HTMLDivElement>(null);
    const active = useVisible(cardRef);

    useEffect(() => {
        const initial = pickRandomCerts(certDisplayCount);
        setDisplayed(initial.items);
        lastPoolIndex.current = initial.poolIndex;
    }, []);

    useEffect(() => {
        if (!active) return;
        setStarted(true);

        let timeout: ReturnType<typeof setTimeout>;
        const timer = setInterval(() => {
            setVisible(false);
            timeout = setTimeout(() => {
                const result = pickRandomCerts(certDisplayCount, lastPoolIndex.current);
                setLoaded(new Set());
                setDisplayed(result.items);
                lastPoolIndex.current = result.poolIndex;
                setVisible(true);
            }, 300);
        }, 7000);

        return () => {
            clearInterval(timer);
            clearTimeout(timeout);
            setVisible(true);
        };
    }, [active]);

    const handleImageLoad = useCallback((icon: string) => {
        setLoaded((prev) => new Set(prev).add(icon));
    }, []);

    return (
        <Card ref={cardRef} className={`card-hover flex flex-col ${className || ""}`}>
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-sm lg:text-base xl:text-lg font-medium">
                    <Award className="h-4 w-4 lg:h-5 lg:w-5 xl:h-6 xl:w-6 text-primary" />
                    {t("cards.certifications.title")}
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
                <div className="flex-1 flex items-center justify-center">
                    <TooltipProvider>
                        <div
                            className={`grid gap-3 place-items-center w-full transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
                            style={{
                                gridTemplateColumns: "repeat(auto-fill, minmax(60px, 1fr))",
                                maxHeight: `calc(${certMaxRows} * 60px + ${certMaxRows - 1} * 12px)`,
                                overflow: "hidden",
                            }}
                        >
                            {displayed.map((cert) => (
                                <Tooltip key={cert.icon}>
                                    <TooltipTrigger asChild>
                                        <a
                                            href={phrase(cert.url, locale)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={phrase(cert.name, locale)}
                                            className="relative w-[60px] h-[60px] flex items-center justify-center"
                                        >
                                            {!loaded.has(cert.icon) && (
                                                <Skeleton className="absolute inset-0 rounded-md" />
                                            )}
                                            {started && (
                                                <Image
                                                    src={cert.icon}
                                                    alt={phrase(cert.name, locale)}
                                                    width={60}
                                                    height={60}
                                                    className={`${badgeRounding(cert)} object-contain`}
                                                    style={{
                                                        width: "auto",
                                                        height: "auto",
                                                        maxWidth: 60,
                                                        maxHeight: 60,
                                                    }}
                                                    onLoad={() => handleImageLoad(cert.icon)}
                                                />
                                            )}
                                        </a>
                                    </TooltipTrigger>
                                    <GalleryTooltipContent cert={cert} />
                                </Tooltip>
                            ))}
                        </div>
                    </TooltipProvider>
                </div>
                <div className="flex justify-center gap-3 border-t pt-3">
                    <Link
                        href={path("certifications")}
                        className="text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                        <span className="sm:hidden">{t("cards.certifications.all")}</span>
                        <span className="hidden sm:inline">
                            {t("cards.certifications.count", { count: totalCertifications })}
                        </span>
                    </Link>
                    <span className="hidden sm:inline">
                        <Dot className="h-3 w-3 text-muted-foreground" />
                    </span>
                    <Link
                        href={path("completion")}
                        className="hidden sm:inline text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                        {t("cards.certifications.completion", { count: totalCompletionBadges })}
                    </Link>
                    <span className="hidden sm:inline">
                        <Dot className="h-3 w-3 text-muted-foreground" />
                    </span>
                    <Link
                        href={path("badges")}
                        className="hidden sm:inline text-xs text-muted-foreground hover:text-primary transition-colors"
                    >
                        {t("cards.certifications.badges", { count: totalGdevBadges })}
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}

/**
 * Info cards grid.
 * Displays Career, GitHub, and Certifications cards.
 * Carousel on mobile, grid on tablet/desktop.
 *
 * @returns The rendered info cards section
 */
export function Cards() {
    const t = useT("home");
    const { stats, loading } = useApi();
    const scrollRef = useRef<HTMLDivElement>(null);
    const [scrollProgress, setScrollProgress] = useState(0);
    useDragScroll(scrollRef);

    const handleScroll = useCallback(() => {
        if (!scrollRef.current) return;
        const { scrollLeft, clientWidth } = scrollRef.current;
        setScrollProgress(scrollLeft / clientWidth);
    }, []);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container) return;
        container.addEventListener("scroll", handleScroll, { passive: true });
        return () => container.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    /**
     * Scroll to card.
     * Scrolls the carousel to a specific card by index.
     *
     * @param index - The card index to scroll to.
     */
    function scrollToCard(index: number) {
        if (!scrollRef.current) return;
        const { clientWidth } = scrollRef.current;
        scrollRef.current.scrollTo({ left: index * clientWidth, behavior: "smooth" });
    }

    /**
     * Get dot width.
     * Calculates carousel indicator dot width based on scroll position.
     *
     * @param index - The dot index.
     * @returns The calculated width in pixels.
     */
    function getDotWidth(index: number) {
        const distance = Math.abs(scrollProgress - index);
        const width = Math.max(0, 1 - distance) * 16 + 8;
        return width;
    }

    return (
        <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold text-center mb-2 lg:mb-4">{t("cards.title")}</h2>

            {/* Mobile/Tablet carousel */}
            <div
                ref={scrollRef}
                data-lenis-prevent-horizontal
                className="flex snap-x snap-mandatory overflow-x-auto py-3 scrollbar-hide lg:hidden"
            >
                <div className="flex-shrink-0 w-full snap-center flex justify-center px-4">
                    <ParcoursCard className="w-full max-w-lg" />
                </div>
                <div className="flex-shrink-0 w-full snap-center flex justify-center px-4">
                    <GitHubCard stats={stats} loading={loading} className="w-full max-w-lg" />
                </div>
                <div className="flex-shrink-0 w-full snap-center flex justify-center px-4">
                    <CertificationsCard className="w-full max-w-lg" />
                </div>
            </div>

            {/* Mobile/Tablet dots */}
            <div className="flex justify-center lg:hidden">
                {Array.from({ length: count }).map((_, index) => {
                    const isActive = Math.abs(scrollProgress - index) < 0.5;
                    return (
                        <PagerDot
                            key={index}
                            label={t("cards.page", { number: index + 1 })}
                            onClick={() => scrollToCard(index)}
                            className={`h-2 ${isActive ? "bg-primary" : "bg-muted-foreground/30"}`}
                            style={{ width: getDotWidth(index) }}
                        />
                    );
                })}
            </div>

            {/* Desktop grid */}
            <div className="hidden lg:grid gap-4 lg:grid-cols-3 xl:gap-8">
                <ParcoursCard />
                <GitHubCard stats={stats} loading={loading} />
                <CertificationsCard />
            </div>
        </div>
    );
}
