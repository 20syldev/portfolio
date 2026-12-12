"use client";

import { ArrowLeft, BookOpen } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { RandomButton } from "@/components/dialogs/random";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Doc } from "@/data/docs";
import { useDocs } from "@/hooks/docs";
import { useNav } from "@/hooks/nav";
import { useOverflow } from "@/hooks/overflow";
import { useSmoothScroll } from "@/hooks/scroll";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { getCategoryName, getDocCategories } from "@/lib/docs";
import { random } from "@/lib/utils";

/**
 * Displays doc titles on a single line with overflow truncation.
 * Uses useOverflow to measure, truncate and show a "+X" counter.
 *
 * @param props - Component props
 * @param props.docs - List of docs to display
 * @returns The rendered tag row
 */
function DocPreview({ docs: items }: { docs: Doc[] }) {
    const [shuffled, setShuffled] = useState<Doc[] | null>(null);
    const [skeletonWidths] = useState(() =>
        [0, 1, 2].map(() => 32 + Math.floor(Math.random() * 148))
    );
    const containerRef = useOverflow<HTMLDivElement>(shuffled?.length ?? 0);
    const itemsRef = useRef(items);

    useEffect(() => {
        setShuffled(random.shuffle(itemsRef.current));
    }, []);

    if (!shuffled) {
        return (
            <div className="flex flex-nowrap gap-2 overflow-hidden">
                {skeletonWidths.map((width, i) => (
                    <Skeleton key={i} suppressHydrationWarning className="h-6" style={{ width }} />
                ))}
            </div>
        );
    }

    return (
        <div ref={containerRef} className="flex flex-nowrap gap-2 overflow-hidden">
            {shuffled.map((doc) => (
                <span
                    key={doc.id}
                    data-item
                    className="px-2.5 py-1 text-xs rounded-full bg-muted text-muted-foreground whitespace-nowrap"
                >
                    {doc.title}
                </span>
            ))}
            <span
                data-counter
                className="px-2.5 py-1 text-xs rounded-full bg-muted text-primary font-medium whitespace-nowrap"
                style={{ display: "none" }}
            />
        </div>
    );
}

/**
 * Help landing page listing all documentation categories, in the language of the page.
 *
 * @returns The rendered help landing page
 */
export function Help() {
    const t = useT("help");
    const path = usePath();
    const locale = useLocale();
    const docs = useDocs();
    const { tabs, urls } = useNav();
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const categories = getDocCategories(docs);

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />

            <main className="flex-1 container mx-auto px-4 pt-page pb-12">
                <div className="mb-8 flex items-center justify-between">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Link href={path("home")} aria-label={t("back.home")}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <RandomButton />
                </div>
                <div className="mb-12 text-center">
                    <h1 className="mb-2 text-4xl font-bold">{t("landing.title")}</h1>
                    <p className="text-lg text-muted-foreground">
                        {t(docs.length > 1 ? "landing.count.other" : "landing.count.one", {
                            count: docs.length,
                        })}
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
                    {categories.map((category) => {
                        const categoryDocs = docs.filter((d) => d.category === category);
                        return (
                            <Link
                                key={category}
                                href={`${path("help")}${category}`}
                                className="flex flex-col gap-3 border p-6 card-hover min-w-0"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <BookOpen className="h-5 w-5 text-primary" />
                                        <span className="text-lg font-medium">
                                            {getCategoryName(category, locale)}
                                        </span>
                                    </div>
                                    <span className="text-sm font-medium text-muted-foreground">
                                        {categoryDocs.length}
                                    </span>
                                </div>
                                <DocPreview docs={categoryDocs} />
                            </Link>
                        );
                    })}
                </div>
            </main>

            <Footer />
        </div>
    );
}
