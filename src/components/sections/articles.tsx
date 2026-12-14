"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { ArticleCards, ArticleHeading, ArticleList } from "@/components/ui/articles";
import { Button } from "@/components/ui/button";
import { articles, blog, written } from "@/data/articles";
import { useNav } from "@/hooks/nav";
import { useSmoothScroll } from "@/hooks/scroll";
import { useLocale, usePath, useT } from "@/i18n/provider";

/**
 * Dedicated page of the Zenetys blog articles: the ones I wrote as cards, then the ones formatted
 * and integrated for the company site. The formatted ones only exist in French, so the English page
 * translates their titles and says so, while the written ones link to their English version.
 *
 * @returns The rendered articles page
 */
export function Articles() {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const { tabs, urls } = useNav();
    const path = usePath();
    const locale = useLocale();
    const t = useT("articles");

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />

            <main className="flex-1 container mx-auto max-w-4xl px-4 pt-page pb-12">
                <div className="mb-8 flex items-center justify-between">
                    <Link href={path("projects")}>
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label={t("back")}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <a href={blog} target="_blank" rel="noopener noreferrer">
                        <Button
                            variant="ghost"
                            size="sm"
                            aria-label={t("blog")}
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            <ExternalLink className="h-4 w-4" />
                        </Button>
                    </a>
                </div>

                <div className="mb-8 text-center">
                    <h1 className="mb-2 text-4xl font-bold">{t("title")}</h1>
                    <p className="text-xl text-muted-foreground">{t("subtitle")}</p>
                </div>

                <section className="mb-10">
                    <ArticleHeading
                        title={t("written.title")}
                        note={t("written.note")}
                        count={written.length}
                    />
                    <ArticleCards
                        articles={written}
                        locale={locale}
                        reading={(minutes) => t("reading", { minutes })}
                    />
                </section>

                <section>
                    <ArticleHeading
                        title={t("layout.title")}
                        note={t("note")}
                        count={articles.length}
                    />
                    <ArticleList articles={articles} locale={locale} />
                </section>
            </main>
            <Footer />
        </div>
    );
}
