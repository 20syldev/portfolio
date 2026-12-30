"use client";

import { ArrowLeft, Award } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
    CSSProperties,
    ReactNode,
    RefObject,
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { PagerDot } from "@/components/ui/pager";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Certification, CertificationCategory } from "@/data/achievements";
import { useFade } from "@/hooks/fade";
import { useDragScroll } from "@/hooks/scroll";
import { formatDay } from "@/i18n/date";
import { phrase } from "@/i18n/phrase";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { showSlide } from "@/lib/gesture";

interface RelatedPage {
    label: string;
    href: string;
    count: number;
}

interface GalleryProps {
    categories: CertificationCategory[];
    title: string;
    subtitle: string;
    backHref?: string;
    relatedPages?: RelatedPage[];
}

const badgeSizes = {
    square: { mobile: 96, desktop: 160, container: 180 },
    round: { mobile: 80, desktop: 120, container: 160 },
    rectangle: { mobile: 160, desktop: 220, container: 240 },
} as const;

/**
 * Corner radius class of a certification image, a share of the image itself so that the card, the
 * tooltip and the gallery show the same curve at every size.
 *
 * @param item - The certification whose image is rounded
 * @returns The Tailwind radius class matching the provider and the shape
 */
export const badgeRounding = (item: Certification) => {
    if (item.shape === "round") return "rounded-full";
    if (item.provider === "cisco") return "rounded-[7.5%]";
    if (item.provider === "anthropic") return "rounded-[5%]";
    return "rounded-[4%]";
};

const containerStyle = (item: Certification, ratio: string | undefined, size: number) => {
    if (item.shape === "round") return { width: size, height: size };
    if (ratio) return { width: "100%", aspectRatio: ratio };
    if (item.shape === "rectangle") return { width: "100%", aspectRatio: "3/2" };
    return { width: size, height: size };
};

const providerLabels: Record<Certification["provider"], string> = {
    google: "Google Cloud",
    cisco: "Cisco Networking Academy",
    anthropic: "Claude Academy",
};

/**
 * Number of badges to load with Next.js priority loading for faster initial render.
 * Tooltip size in pixels for the tooltip image.
 */
const priorityCount = 8;
const tooltipSize = 220;

/**
 * Tooltip popup content for a single certification badge.
 *
 * @param props - Component props
 * @param props.cert - The certification to display
 * @returns The rendered tooltip content
 */
export function GalleryTooltipContent({ cert }: { cert: Certification }) {
    const t = useT("achievements");
    const locale = useLocale();
    const name = phrase(cert.name, locale);

    return (
        <TooltipContent side="top" data-variant="card" className="w-[250px]">
            <div className="flex flex-col items-center gap-3 p-4">
                <div className="relative">
                    <Image
                        src={cert.icon}
                        alt={name}
                        width={tooltipSize}
                        height={tooltipSize}
                        className={`${badgeRounding(cert)} object-contain`}
                        style={{ width: tooltipSize, height: "auto" }}
                    />
                    {cert.counter !== undefined && (
                        <span className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#4285F4] text-white text-[11px] font-bold w-6 h-6 rounded-full flex items-center justify-center">
                            {cert.counter}
                        </span>
                    )}
                </div>
                <div className="text-center space-y-1">
                    <p className="font-medium text-sm leading-tight">{name}</p>
                    <p className="text-xs text-muted-foreground">{providerLabels[cert.provider]}</p>
                    {cert.date && (
                        <p className="text-xs text-muted-foreground">
                            {t("gallery.obtained", { date: formatDay(cert.date, locale) })}
                        </p>
                    )}
                    {cert.level && (
                        <Badge variant="outline" className="text-[10px] py-0">
                            {cert.level}
                        </Badge>
                    )}
                    {cert.type && (
                        <Badge
                            variant={cert.type === "exam" ? "default" : "outline"}
                            className="text-[10px] py-0"
                        >
                            {t(`type.${cert.type}`)}
                        </Badge>
                    )}
                </div>
            </div>
        </TooltipContent>
    );
}

/**
 * Single badge item with image, label and optional level/type badges.
 *
 * @param props - Component props
 * @param props.item - The certification to render
 * @param props.size - Image size in pixels
 * @param props.ratio - Aspect ratio override (e.g. "16/9")
 * @param props.loaded - Whether the image has finished loading
 * @param props.priority - Whether to use Next.js priority loading
 * @param props.onLoad - Callback fired when the image loads
 * @param props.labelClass - Extra classes for the label text
 * @returns The rendered badge item
 */
function BadgeItem({
    item,
    size,
    ratio,
    loaded,
    priority,
    onLoad,
    labelClass,
}: {
    item: Certification;
    size: number;
    ratio: string | undefined;
    loaded: boolean;
    priority?: boolean;
    onLoad: (e: React.SyntheticEvent<HTMLImageElement>) => void;
    labelClass?: string;
}) {
    const t = useT("achievements");
    const locale = useLocale();
    const rounding = badgeRounding(item);
    const name = phrase(item.name, locale);

    return (
        <>
            <div className="relative" style={containerStyle(item, ratio, size)}>
                {!loaded && <Skeleton className={`absolute inset-0 ${rounding}`} />}
                <Image
                    src={item.icon}
                    alt={name}
                    width={size}
                    height={size}
                    className={`${rounding} object-contain transition-opacity duration-300 ${loaded ? "opacity-100" : "opacity-0"}`}
                    style={{ width: "100%", height: "100%" }}
                    priority={priority}
                    onLoad={onLoad}
                />
                {item.counter !== undefined && (
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#4285F4] text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                        {item.counter}
                    </span>
                )}
            </div>
            <span className={`text-xs text-center leading-tight line-clamp-2 ${labelClass ?? ""}`}>
                {name}
            </span>
            {item.level && (
                <Badge variant="outline" className="text-[10px] py-0">
                    {item.level}
                </Badge>
            )}
            {item.type && (
                <Badge
                    variant={item.type === "exam" ? "default" : "outline"}
                    className="text-[10px] py-0"
                >
                    {t(`type.${item.type}`)}
                </Badge>
            )}
        </>
    );
}

/**
 * One category of the mobile carousel, which scrolls on its own under its stuck title.
 * Its top fades once scrolled, its bottom while something is left below.
 *
 * @param props - Component props
 * @param props.title - Name of the category
 * @param props.floorRef - Dots stuck to the bottom of the screen, where the bottom fade may end
 * @param props.children - Badges of the category
 * @returns The rendered slide
 */
function CategorySlide({
    title,
    floorRef,
    children,
}: {
    title: string;
    floorRef: RefObject<HTMLDivElement | null>;
    children: ReactNode;
}) {
    const { ref, above, more, cut } = useFade<HTMLDivElement>(floorRef);

    return (
        <div
            ref={ref}
            data-more={more || undefined}
            className="w-full shrink-0 snap-center snap-always scroll-pt-9 overflow-y-auto px-2 scrollbar-hide data-more:mask-b-from-[calc(100%-var(--cut)-4rem)] data-more:mask-b-to-[calc(100%-var(--cut))]"
            style={{ "--cut": `${cut}px` } as CSSProperties}
        >
            <div>
                <h3
                    data-above={above || undefined}
                    className="sticky top-0 z-10 bg-background pb-4 text-center text-sm font-medium text-muted-foreground after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-16 after:bg-linear-to-b after:from-background after:to-transparent after:opacity-0 after:transition-opacity data-above:after:opacity-100"
                >
                    {title}
                </h3>
                {children}
            </div>
        </div>
    );
}

/**
 * Full-page gallery for displaying categorised certification badges.
 * Narrow screens get a carousel of categories, wide or short ones (under 36rem tall) get them
 * stacked, as a window inside a short screen would leave no room to read.
 *
 * @param props - Component props
 * @param props.categories - List of badge/certification categories to display
 * @param props.title - Page heading
 * @param props.subtitle - Subheading (e.g. badge count)
 * @param props.backHref - URL for the back button (default: the home page in the language of the page)
 * @param props.relatedPages - Optional list of related gallery pages
 * @returns The rendered gallery page layout
 */
export function Gallery({ categories, title, subtitle, backHref, relatedPages }: GalleryProps) {
    const t = useT("achievements");
    const locale = useLocale();
    const path = usePath();
    const [currentCategory, setCurrentCategory] = useState(0);
    const [relatedOpen, setRelatedOpen] = useState(false);
    const [loaded, setLoaded] = useState<Set<string>>(new Set());
    const [aspectRatios, setAspectRatios] = useState<Record<string, string>>({});
    const scrollRef = useRef<HTMLDivElement>(null);
    const dotsRef = useRef<HTMLDivElement>(null);
    useDragScroll(scrollRef);

    const handleImageLoad = useCallback(
        (icon: string, e: React.SyntheticEvent<HTMLImageElement>) => {
            setLoaded((prev) => new Set(prev).add(icon));
            const { naturalWidth, naturalHeight } = e.currentTarget;
            if (naturalWidth > 0 && naturalHeight > 0 && naturalWidth !== naturalHeight) {
                setAspectRatios((prev) => ({
                    ...prev,
                    [icon]: `${naturalWidth}/${naturalHeight}`,
                }));
            }
        },
        []
    );

    const handleScroll = useCallback(() => {
        if (!scrollRef.current) return;
        const { scrollLeft, offsetWidth, scrollWidth } = scrollRef.current;
        const maxScroll = scrollWidth - offsetWidth;
        if (maxScroll <= 0) return;
        const newIndex = Math.round((scrollLeft / maxScroll) * (categories.length - 1));
        if (newIndex !== currentCategory && newIndex >= 0 && newIndex < categories.length) {
            setCurrentCategory(newIndex);
        }
    }, [currentCategory, categories.length]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    return (
        <div className="flex flex-col items-center">
            <div className="w-full max-w-7xl">
                {/* Navigation */}
                <div className="mb-8 flex justify-between items-center">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Link href={backHref ?? path("home")} aria-label={t("gallery.back")}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    {relatedPages && relatedPages.length > 0 && (
                        <>
                            <Button
                                variant="ghost"
                                size="sm"
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                onClick={() => setRelatedOpen(true)}
                            >
                                <Award className="h-4 w-4" />
                            </Button>
                            <Dialog open={relatedOpen} onOpenChange={setRelatedOpen}>
                                <DialogContent className="sm:max-w-sm">
                                    <DialogHeader>
                                        <DialogTitle>{t("gallery.related.title")}</DialogTitle>
                                        <DialogDescription>
                                            {t("gallery.related.description")}
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="flex flex-col gap-2">
                                        {relatedPages.map((page) => (
                                            <Button
                                                key={page.href}
                                                variant="outline"
                                                asChild
                                                className="justify-between"
                                            >
                                                <Link href={page.href}>
                                                    {page.label}
                                                    <span className="text-muted-foreground text-xs">
                                                        {page.count}
                                                    </span>
                                                </Link>
                                            </Button>
                                        ))}
                                    </div>
                                </DialogContent>
                            </Dialog>
                        </>
                    )}
                </div>

                {/* Header */}
                <div className="mb-12 text-center">
                    <h1 className="mb-2 text-4xl font-bold">{title}</h1>
                    <p className="text-xl text-muted-foreground">{subtitle}</p>
                </div>

                <div className="lg:hidden flex flex-col [@media(max-height:36rem)]:hidden">
                    <div
                        ref={scrollRef}
                        data-lenis-prevent-horizontal
                        className="-mx-4 flex max-h-[max(20rem,calc(100svh-220px))] snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain scrollbar-hide px-4"
                    >
                        {categories.map((category, categoryIndex) => (
                            <CategorySlide
                                key={categoryIndex}
                                title={phrase(category.name, locale)}
                                floorRef={dotsRef}
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    {category.items.map((item, itemIndex) => {
                                        const sizes = badgeSizes[item.shape ?? "square"];
                                        const url = phrase(item.url, locale);
                                        const isExternal = !url.startsWith("/");
                                        return (
                                            <Link
                                                key={item.icon}
                                                href={url}
                                                {...(isExternal && {
                                                    target: "_blank",
                                                    rel: "noopener noreferrer",
                                                })}
                                                className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-muted/50 transition-colors mx-auto w-full"
                                                style={{ maxWidth: sizes.container }}
                                            >
                                                <BadgeItem
                                                    item={item}
                                                    size={sizes.mobile}
                                                    ratio={aspectRatios[item.icon]}
                                                    loaded={loaded.has(item.icon)}
                                                    priority={
                                                        categoryIndex === 0 &&
                                                        itemIndex < priorityCount
                                                    }
                                                    onLoad={(e) => handleImageLoad(item.icon, e)}
                                                />
                                            </Link>
                                        );
                                    })}
                                </div>
                            </CategorySlide>
                        ))}
                    </div>

                    <div
                        ref={dotsRef}
                        className="sticky bottom-0 z-10 mt-2 flex justify-center bg-background py-2"
                    >
                        {categories.map((_, index) => (
                            <PagerDot
                                key={index}
                                label={t("gallery.category", { number: index + 1 })}
                                onClick={() => showSlide(scrollRef.current, index)}
                                active={currentCategory === index}
                                className={`h-1.5 ${
                                    currentCategory === index
                                        ? "w-4 bg-primary"
                                        : "w-1.5 bg-muted-foreground/30"
                                }`}
                            />
                        ))}
                    </div>
                </div>

                <TooltipProvider>
                    <div className="hidden flex-col gap-8 lg:flex [@media(max-height:36rem)]:flex">
                        {categories.map((category, categoryIndex) => (
                            <div key={categoryIndex}>
                                <h3 className="text-sm font-medium text-muted-foreground mb-4 text-center">
                                    {phrase(category.name, locale)}
                                </h3>
                                <div className="flex flex-wrap justify-center gap-4">
                                    {category.items.map((item, itemIndex) => {
                                        const sizes = badgeSizes[item.shape ?? "square"];
                                        const url = phrase(item.url, locale);
                                        return (
                                            <Tooltip key={item.icon}>
                                                <TooltipTrigger asChild>
                                                    <Link
                                                        href={url}
                                                        {...(!url.startsWith("/") && {
                                                            target: "_blank",
                                                            rel: "noopener noreferrer",
                                                        })}
                                                        className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-muted/50 transition-colors"
                                                        style={{
                                                            maxWidth: 200,
                                                            width: sizes.container,
                                                        }}
                                                    >
                                                        <BadgeItem
                                                            item={item}
                                                            size={sizes.desktop}
                                                            ratio={aspectRatios[item.icon]}
                                                            loaded={loaded.has(item.icon)}
                                                            priority={
                                                                categoryIndex === 0 &&
                                                                itemIndex < priorityCount
                                                            }
                                                            onLoad={(e) =>
                                                                handleImageLoad(item.icon, e)
                                                            }
                                                            labelClass="text-muted-foreground"
                                                        />
                                                    </Link>
                                                </TooltipTrigger>
                                                <GalleryTooltipContent cert={item} />
                                            </Tooltip>
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </TooltipProvider>
            </div>
        </div>
    );
}
