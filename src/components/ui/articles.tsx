import { Newspaper } from "lucide-react";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { type Article, type WrittenArticle } from "@/data/articles";
import type { Locale } from "@/i18n/config";
import { formatLongDay, formatMonth } from "@/i18n/date";
import { phrase } from "@/i18n/phrase";

/**
 * Heading of a group of articles: its title, the role held on them and their number.
 *
 * @param props - Component props
 * @param props.title - Name of the group
 * @param props.note - Line clarifying the role held on these articles
 * @param props.count - Number of articles in the group
 * @returns The rendered heading
 */
export function ArticleHeading({
    title,
    note,
    count,
}: {
    title: string;
    note: string;
    count: number;
}) {
    return (
        <div className="mb-3 flex items-center justify-between gap-3">
            <div>
                <h2 className="text-lg font-semibold">{title}</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">{note}</p>
            </div>
            <Badge variant="secondary" className="mr-4 text-xs shrink-0">
                {count}
            </Badge>
        </div>
    );
}

/**
 * Renders the blog articles I wrote as cards with their cover, newest first.
 *
 * @param props - Component props
 * @param props.articles - Articles to display
 * @param props.locale - Language of the page, which picks the texts and writes the dates
 * @param props.reading - Writes the reading time of an article from its number of minutes
 * @returns The rendered cards
 */
export function ArticleCards({
    articles,
    locale,
    reading,
}: {
    articles: WrittenArticle[];
    locale: Locale;
    reading: (minutes: number) => string;
}) {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            {articles.map((article) => (
                <a
                    key={article.date}
                    href={phrase(article.url, locale)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col overflow-hidden rounded-lg border transition-colors hover:border-ring"
                >
                    <span className="flex h-36 items-center justify-center border-b bg-muted/40">
                        <Image
                            src={article.cover}
                            alt=""
                            width={104}
                            height={104}
                            className="size-26 object-contain"
                        />
                    </span>
                    <span className="flex flex-1 flex-col gap-2 px-4 py-3.5">
                        <span className="text-sm font-medium leading-snug group-hover:text-primary transition-colors">
                            {phrase(article.title, locale)}
                        </span>
                        <span className="text-xs leading-relaxed text-muted-foreground">
                            {phrase(article.description, locale)}
                        </span>
                        <span className="mt-auto flex justify-between gap-3 pt-1.5 text-xs text-muted-foreground">
                            <time dateTime={article.date}>
                                {formatLongDay(article.date, locale)}
                            </time>
                            <span>{reading(article.minutes[locale])}</span>
                        </span>
                    </span>
                </a>
            ))}
        </div>
    );
}

/**
 * Renders the list of blog articles laid out for Zenetys, newest first.
 *
 * @param props - Component props
 * @param props.articles - Articles to display
 * @param props.locale - Language of the page, which picks the titles and writes the dates
 * @returns The rendered article list
 */
export function ArticleList({ articles, locale }: { articles: Article[]; locale: Locale }) {
    return (
        <div className="rounded-lg border overflow-hidden">
            <div className="divide-y divide-border">
                {articles.map((article) => (
                    <a
                        key={article.url}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        hrefLang={locale === "fr" ? undefined : "fr"}
                        className="group flex items-start gap-2.5 px-4 py-3 hover:bg-muted/30 transition-colors"
                    >
                        <Newspaper className="h-4 w-4 shrink-0 mt-0.5 text-muted-foreground" />
                        <span className="flex-1 min-w-0 text-sm font-medium leading-snug group-hover:text-primary transition-colors">
                            {phrase(article.title, locale)}
                        </span>
                        <time
                            dateTime={article.date}
                            className="text-xs text-muted-foreground shrink-0 pt-0.5"
                        >
                            {formatMonth(article.date.slice(0, 7), locale)}
                        </time>
                    </a>
                ))}
            </div>
        </div>
    );
}
