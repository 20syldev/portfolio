"use client";

import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import Link from "next/link";

import { RandomButton } from "@/components/dialogs/random";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Button } from "@/components/ui/button";
import type { Doc } from "@/data/docs";
import { useNav } from "@/hooks/nav";
import { useSmoothScroll } from "@/hooks/scroll";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { getCategoryName } from "@/lib/docs";

interface ListingProps {
    category: string;
    docs: Doc[];
    subcategories?: string[];
}

/**
 * Category listing page showing all docs in a given category, in the language of the page.
 *
 * @param props - Component props
 * @param props.category - The category name
 * @param props.docs - Array of docs in this category
 * @param props.subcategories - Optional array of subcategory names
 * @returns The rendered category listing page
 */
export function Listing({ category, docs, subcategories = [] }: ListingProps) {
    const t = useT("help");
    const path = usePath();
    const locale = useLocale();
    const { tabs, urls } = useNav();
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const totalItems = docs.length + subcategories.length;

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
                        <Link href={path("help")} aria-label={t("back.docs")}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <RandomButton />
                </div>
                <div className="mb-12 text-center">
                    <h1 className="mb-2 text-4xl font-bold">{getCategoryName(category, locale)}</h1>
                    <p className="text-xl text-muted-foreground">
                        {t(totalItems > 1 ? "listing.count.other" : "listing.count.one", {
                            count: totalItems,
                        })}
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {subcategories.map((subcat) => (
                        <Link
                            key={`${category}-${subcat}`}
                            href={`${path("help")}${category}/${subcat}`}
                            className="flex flex-col gap-3 border p-6 card-hover"
                        >
                            <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-primary" />
                                <span className="text-sm font-medium">
                                    {getCategoryName(subcat, locale)}
                                </span>
                            </div>
                            <span className="line-clamp-2 text-xs text-muted-foreground">
                                {t("listing.subcategory", { name: subcat })}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-primary">
                                {t("listing.browse")}
                                <ArrowRight className="h-3 w-3" />
                            </div>
                        </Link>
                    ))}
                    {docs.map((doc) => (
                        <Link
                            key={doc.id}
                            href={`${path("help")}${doc.category}/${doc.slug}`}
                            className="flex flex-col gap-3 border p-6 card-hover"
                        >
                            <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-primary" />
                                <span className="text-sm font-medium">{doc.title}</span>
                            </div>
                            <span className="line-clamp-2 text-xs text-muted-foreground">
                                {doc.description}
                            </span>
                            <div className="flex items-center gap-1 text-xs text-primary">
                                {t("listing.read")}
                                <ArrowRight className="h-3 w-3" />
                            </div>
                        </Link>
                    ))}
                </div>
            </main>

            <Footer />
        </div>
    );
}
