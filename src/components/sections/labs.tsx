"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Button } from "@/components/ui/button";
import { labs, totalLabs } from "@/data/achievements";
import { useNav } from "@/hooks/nav";
import { useSmoothScroll } from "@/hooks/scroll";
import { formatDay } from "@/i18n/date";
import { phrase } from "@/i18n/phrase";
import { useLocale, usePath, useT } from "@/i18n/provider";

/**
 * Client part of the labs page: the navigation, the list of codelabs by category and the footer.
 *
 * @returns The rendered labs page
 */
export function Labs() {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const { tabs, urls } = useNav();
    const t = useT("achievements");
    const locale = useLocale();
    const path = usePath();

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <main className="flex-1 container mx-auto px-4 pt-page pb-12">
                <div className="flex flex-col items-center">
                    <div className="w-full max-w-3xl">
                        <div className="mb-8">
                            <Button
                                variant="ghost"
                                size="sm"
                                asChild
                                className="text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <Link href={path("badges")} aria-label={t("labs.back")}>
                                    <ArrowLeft className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>

                        <div className="mb-12 text-center">
                            <h1 className="mb-2 text-4xl font-bold">{t("labs.title")}</h1>
                            <p className="text-xl text-muted-foreground">
                                {t("labs.subtitle", { count: totalLabs })}
                            </p>
                        </div>

                        <div className="flex flex-col gap-8">
                            {labs.map((category, index) => (
                                <div key={index}>
                                    <h3 className="text-sm font-medium text-muted-foreground mb-3">
                                        {phrase(category.name, locale)}
                                    </h3>
                                    <div className="flex flex-col gap-1">
                                        {category.items.map((item) => (
                                            <a
                                                key={item.url}
                                                href={item.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center justify-between gap-4 px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors group"
                                            >
                                                <span className="text-sm leading-tight">
                                                    {item.name}
                                                </span>
                                                <div className="flex items-center shrink-0">
                                                    <span className="text-xs text-muted-foreground">
                                                        {formatDay(item.date, locale)}
                                                    </span>
                                                    <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:ml-4 group-hover:opacity-100 transition-all" />
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
