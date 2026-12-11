"use client";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Technologies } from "@/components/sections/technologies";
import { useSmoothScroll } from "@/hooks/scroll";
import { useLocale } from "@/i18n/provider";
import { navigation } from "@/lib/nav";

/**
 * Client part of the technologies page: the navigation, the technologies and the footer.
 * It reads its language from the messages provider, so both languages share it.
 *
 * @returns The rendered technologies page
 */
export function Tech() {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();
    const { tabs, urls } = navigation[useLocale()];

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <main className="flex-1 container mx-auto">
                <Technologies />
            </main>
            <Footer />
        </div>
    );
}
