"use client";

import Image from "next/image";
import Link from "next/link";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

import { FavoriteTip } from "@/components/ui/favorite";
import { PagerDot } from "@/components/ui/pager";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
    darkInvertHueIcons,
    darkInvertIcons,
    isFavoriteTech,
    spokenName,
    techCategories,
} from "@/data/technologies";
import { useMedia } from "@/hooks/media";
import { useDragScroll } from "@/hooks/scroll";
import { usePath, useT } from "@/i18n/provider";
import { showSlide } from "@/lib/gesture";

// Approximate height of one row of tech icons in the carousel
const itemRowHeight = 101;

// Height of the title, the category name, the dots and the link around the icons of the carousel
const carouselOverhead = 114;

const mobileLinkClass =
    "rounded-lg hover:bg-muted/50 transition-colors w-16 h-16 flex items-center justify-center";
const desktopLinkClass = "p-1.5 rounded-lg hover:bg-muted transition-colors";

/**
 * Icon of a technology, inverted or hue-rotated in dark mode when it needs it.
 *
 * @param props - Component props
 * @param props.name - Technology name, used as the alternative text
 * @param props.icon - Path of the icon file
 * @param props.large - When true, renders the larger size used in the mobile carousel
 * @param props.defer - When true, renders an empty box of the same size so that no file is fetched
 * @returns The rendered icon
 */
function TechIcon({
    name,
    icon,
    large,
    defer,
}: {
    name: string;
    icon: string;
    large?: boolean;
    defer?: boolean;
}) {
    const size = large ? 36 : 24;
    const filter = darkInvertIcons.includes(name)
        ? "dark:invert"
        : darkInvertHueIcons.includes(name)
          ? "invert-hue"
          : "";

    if (defer)
        return (
            <span aria-hidden className={large ? "inline-block w-9 h-9" : "inline-block w-6 h-6"} />
        );

    return (
        <Image
            src={icon}
            alt={spokenName(name)}
            width={size}
            height={size}
            className={`${large ? "w-9 h-9" : "w-6 h-6"} ${filter}`}
        />
    );
}

/**
 * Hook to calculate how many tech items fit in the carousel based on viewport height.
 * Mirrors the pattern used in the Projects section, and keeps out the room reserved for the bar.
 *
 * @param ref - Ref to the section content, whose paddings are the room kept for the bar and chevron
 * @returns Number of items shown per category
 */
function useTechCarousel(ref: RefObject<HTMLElement | null>) {
    const [itemsPerCategory, setItemsPerCategory] = useState(6);

    useEffect(() => {
        const calculate = () => {
            const style = ref.current ? getComputedStyle(ref.current) : null;
            const reserved = style
                ? parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
                : 0;
            const availableHeight = window.innerHeight - reserved - carouselOverhead;
            const rows = Math.min(5, Math.max(2, Math.floor(availableHeight / itemRowHeight)));
            setItemsPerCategory(rows * 3);
        };

        calculate();
        window.addEventListener("resize", calculate);
        return () => window.removeEventListener("resize", calculate);
    }, [ref]);

    return itemsPerCategory;
}

/**
 * Technologies section.
 * Displays all technologies organized by category with icons.
 * Narrow screens: carousel with one category at a time showing icons + names.
 * From lg: grid layout with all categories visible, which the preview already shows from 700px, on
 * three columns.
 * Favorite technologies are rendered through FavoriteTip, with a golden tooltip and confetti.
 *
 * @param props - Component props
 * @param props.preview - When true, renders a condensed version for homepage preview (default: false)
 * @returns The rendered technologies section
 */
export function Technologies({ preview }: { preview?: boolean }) {
    const t = useT("home");
    const path = usePath();
    const contentRef = useRef<HTMLDivElement>(null);
    const itemsPerCategory = useTechCarousel(contentRef);

    // The width from which the preview shows its grid, the same as in its classes below
    const wide = useMedia("(min-width: 43.75rem)");
    const deferGrid = preview && !wide;
    const mobileCategories = preview ? techCategories.slice(0, 4) : techCategories;
    const [currentCategory, setCurrentCategory] = useState(0);
    const scrollRef = useRef<HTMLDivElement>(null);
    useDragScroll(scrollRef);

    const handleScroll = useCallback(() => {
        if (!scrollRef.current) return;
        const { scrollLeft, offsetWidth, scrollWidth } = scrollRef.current;
        const maxScroll = scrollWidth - offsetWidth;
        if (maxScroll <= 0) return;
        const scrollProgress = scrollLeft / maxScroll;
        const newIndex = Math.round(scrollProgress * (mobileCategories.length - 1));
        if (newIndex !== currentCategory && newIndex >= 0 && newIndex < mobileCategories.length) {
            setCurrentCategory(newIndex);
        }
    }, [currentCategory, mobileCategories.length]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    return (
        <div
            ref={contentRef}
            className={`flex min-h-full flex-col items-center px-4 ${preview ? "pt-4 pb-chevron" : "pt-page pb-20"}`}
        >
            <div className="w-full max-w-4xl flex-1 flex flex-col justify-center-safe">
                <h2 className="text-2xl font-bold text-center mb-6 lg:mb-8">
                    {t("technologies.title")}
                </h2>

                <div className={`flex flex-col ${preview ? "min-[43.75rem]:hidden" : "lg:hidden"}`}>
                    <div
                        ref={scrollRef}
                        data-lenis-prevent-horizontal
                        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain scrollbar-hide -mx-4 px-4"
                    >
                        {mobileCategories.map((category) => (
                            <div
                                key={category.id}
                                className="flex-shrink-0 w-full snap-center snap-always px-2"
                            >
                                <h3 className="text-sm font-medium text-muted-foreground mb-4 text-center">
                                    {t(`category.${category.id}`)}
                                </h3>
                                <div className="grid grid-cols-3">
                                    {(preview
                                        ? category.items.slice(0, itemsPerCategory - 1)
                                        : category.items
                                    ).map((tech) => (
                                        <div
                                            key={tech.name}
                                            className="flex flex-col items-center gap-1.5 p-2"
                                        >
                                            {isFavoriteTech(tech.name) ? (
                                                <FavoriteTip
                                                    name={tech.name}
                                                    href={tech.url}
                                                    className={mobileLinkClass}
                                                    label={spokenName(tech.name)}
                                                >
                                                    <TechIcon {...tech} large />
                                                </FavoriteTip>
                                            ) : (
                                                <a
                                                    href={tech.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={mobileLinkClass}
                                                    aria-label={spokenName(tech.name)}
                                                >
                                                    <TechIcon {...tech} large />
                                                </a>
                                            )}
                                            <span className="text-xs text-muted-foreground text-center leading-tight">
                                                {tech.name}
                                            </span>
                                        </div>
                                    ))}
                                    {preview && category.items.length > itemsPerCategory - 1 && (
                                        <div className="flex flex-col items-center gap-1.5 p-2">
                                            <Link
                                                href={path("technologies")}
                                                className="w-16 h-16 flex items-center justify-center rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                                            >
                                                <span className="text-sm font-medium text-muted-foreground">
                                                    +
                                                    {category.items.length - (itemsPerCategory - 1)}
                                                </span>
                                            </Link>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-center mt-2">
                        {mobileCategories.map((_, index) => (
                            <PagerDot
                                key={index}
                                label={t("technologies.page", { number: index + 1 })}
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
                    <div
                        className={`hidden gap-4 lg:columns-4 ${preview ? "min-[43.75rem]:block min-[43.75rem]:columns-3" : "lg:block"}`}
                    >
                        {techCategories.map((category) => (
                            <div
                                key={category.id}
                                className="bg-muted/30 rounded-xl p-4 border border-border/50 break-inside-avoid mb-4"
                            >
                                <h3 className="text-sm font-medium text-muted-foreground mb-3 text-center">
                                    {t(`category.${category.id}`)}
                                </h3>
                                <div className="flex flex-wrap justify-center gap-1.5">
                                    {category.items.map((tech) =>
                                        isFavoriteTech(tech.name) ? (
                                            <FavoriteTip
                                                key={tech.name}
                                                name={tech.name}
                                                href={tech.url}
                                                className={desktopLinkClass}
                                            >
                                                <TechIcon {...tech} defer={deferGrid} />
                                            </FavoriteTip>
                                        ) : (
                                            <Tooltip key={tech.name}>
                                                <TooltipTrigger asChild>
                                                    <a
                                                        href={tech.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={desktopLinkClass}
                                                    >
                                                        <TechIcon {...tech} defer={deferGrid} />
                                                    </a>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>{tech.name}</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        )
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </TooltipProvider>
            </div>
        </div>
    );
}
