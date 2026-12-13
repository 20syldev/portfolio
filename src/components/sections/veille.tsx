"use client";

import Link from "next/link";
import { useState } from "react";

import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Veille as VeilleEntry } from "@/data/veille";
import { useSmoothScroll } from "@/hooks/scroll";
import { useVeilles } from "@/hooks/veille";
import { usePath, useT } from "@/i18n/provider";

/**
 * Filters of the veille list.
 * They are told apart by id, and match the keywords that the veilles carry, in French, in English
 * and in code.
 */
const filters = [
    {
        id: "frontend",
        keywords: [
            "Frontend",
            "UI",
            "Composants",
            "Components",
            "SPA",
            "Accessibilit\u00e9",
            "Accessibility",
            "React",
            "Vue.js",
            "Radix UI",
            "Next.js",
            "Vercel",
        ],
    },
    {
        id: "backend",
        keywords: ["Backend", "Node.js", "Server", "Runtime", "Microsoft"],
    },
    {
        id: "javascript",
        keywords: ["JavaScript", "TypeScript", "Typage", "Typing"],
    },
    {
        id: "frameworks",
        keywords: ["Framework", "React", "Vue.js", "Next.js", "Node.js"],
    },
] as const;

type FilterId = (typeof filters)[number]["id"];

/**
 * Card of a single veille, linking to its article page.
 *
 * @param props - Component props
 * @param props.veille - The veille to display
 * @param props.className - Classes put on the link, to place the card in a grid
 * @returns The rendered veille card
 */
export function VeilleCard({ veille, className }: { veille: VeilleEntry; className?: string }) {
    const path = usePath();

    return (
        <Link href={`${path("watch")}${veille.id}`} className={className}>
            <Card className="h-full transition-colors hover:border-primary">
                <CardHeader>
                    <CardTitle>{veille.title}</CardTitle>
                    <CardDescription>{veille.description}</CardDescription>
                </CardHeader>
                <CardContent>
                    {veille.keywords && (
                        <div className="flex flex-wrap gap-1.5">
                            {veille.keywords.map((keyword) => (
                                <Badge key={keyword} variant="outline" className="text-xs">
                                    {keyword}
                                </Badge>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>
        </Link>
    );
}

/**
 * Tech Watch page content.
 * Displays the list of veille cards with category filters.
 *
 * @returns The rendered veille section
 */
export function Veille() {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const t = useT("watch");
    const veilles = useVeilles();
    const [activeFilters, setActiveFilters] = useState<FilterId[]>([]);

    const filtered =
        activeFilters.length === 0
            ? veilles
            : veilles.filter((v) =>
                  activeFilters.some((f) => {
                      const gf = filters.find((g) => g.id === f);
                      return gf?.keywords.some((k) => v.keywords?.includes(k));
                  })
              );

    function toggleFilter(id: FilterId) {
        setActiveFilters((prev) =>
            prev.includes(id) ? prev.filter((k) => k !== id) : [...prev, id]
        );
    }

    return (
        <div
            ref={scrollRef}
            className="h-dvh overflow-y-auto overflow-x-hidden scrollbar-none flex flex-col"
        >
            <div data-lenis-prevent-horizontal className="px-4 pt-page pb-12 flex-1">
                <div className="container mx-auto max-w-4xl">
                    <div className="mb-8 text-center">
                        <h1 className="mb-2 text-4xl font-bold">{t("page.title")}</h1>
                        <p className="text-xl text-muted-foreground">{t("page.subtitle")}</p>
                    </div>

                    {/* Category filters */}
                    <div className="flex flex-wrap justify-center gap-1.5 mb-5">
                        {filters.map(({ id }) => (
                            <button key={id} onClick={() => toggleFilter(id)}>
                                <Badge
                                    variant={activeFilters.includes(id) ? "default" : "outline"}
                                    className="cursor-pointer text-xs"
                                >
                                    {t(`filter.${id}`)}
                                </Badge>
                            </button>
                        ))}
                    </div>

                    {/* Results */}
                    {filtered.length === 0 ? (
                        <p className="text-center text-muted-foreground py-12">{t("page.empty")}</p>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2">
                            {filtered.map((veille, index) => (
                                <VeilleCard
                                    key={veille.id}
                                    veille={veille}
                                    className={
                                        filtered.length % 2 !== 0 && index === filtered.length - 1
                                            ? "md:col-span-2 md:mx-auto md:w-[50%] md:max-w-[calc(50%-0.75rem)]"
                                            : ""
                                    }
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <Footer />
        </div>
    );
}
