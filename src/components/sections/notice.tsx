"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Button } from "@/components/ui/button";
import { useSmoothScroll } from "@/hooks/scroll";
import { useLocale, usePath } from "@/i18n/provider";
import type { Route } from "@/i18n/routes";
import { navigation } from "@/lib/nav";

export type Tags = Record<string, (text: string) => ReactNode>;

const tag = /<(\w+)>(.*?)<\/\1>/g;

/**
 * Turns a message with tags into text and elements.
 * A tag such as `<bold>text</bold>` is handed to the function of the same name in `tags`, so
 * the translation decides where the element sits and the page decides what the element is.
 *
 * @param message - Message that may hold tags without attributes or nesting
 * @param tags - Element to render for each tag name
 * @returns The text and the elements, in the order of the message
 */
export function rich(message: string, tags: Tags): ReactNode[] {
    const parts: ReactNode[] = [];
    let last = 0;

    for (const match of message.matchAll(tag)) {
        if (match.index > last) parts.push(message.slice(last, match.index));
        parts.push(<Fragment key={match.index}>{tags[match[1]](match[2])}</Fragment>);
        last = match.index + match[0].length;
    }
    if (last < message.length) parts.push(message.slice(last));

    return parts;
}

interface NoticeProps {
    back: string;
    other: string;
    otherRoute: Route;
    icon: ReactNode;
    title: string;
    children: ReactNode;
}

/**
 * Frame of the legal pages: the navigation, the link back to the home page, the link to the
 * other legal page, the title and the footer.
 *
 * @param props - Component props
 * @param props.back - Label of the link to the home page
 * @param props.other - Label of the link to the other legal page
 * @param props.otherRoute - Route of the other legal page
 * @param props.icon - Icon of the link to the other legal page
 * @param props.title - Title of the page
 * @param props.children - Sections of the page
 * @returns The rendered page
 */
export function Notice({ back, other, otherRoute, icon, title, children }: NoticeProps) {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const { tabs, urls } = navigation[useLocale()];
    const path = usePath();

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />

            <main className="flex-1 container mx-auto max-w-3xl px-4 pt-page pb-12">
                <div className="mb-8 flex items-center justify-between">
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                        <Link href={path("home")} aria-label={back}>
                            <ArrowLeft className="h-4 w-4" />
                        </Link>
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        asChild
                        className="text-muted-foreground hover:text-foreground transition-colors gap-1.5"
                    >
                        <Link href={path(otherRoute)} aria-label={other}>
                            {icon}
                        </Link>
                    </Button>
                </div>

                <div className="mb-12 text-center">
                    <h1 className="mb-2 text-4xl font-bold">{title}</h1>
                </div>

                <div className="space-y-8">{children}</div>
            </main>

            <Footer />
        </div>
    );
}
