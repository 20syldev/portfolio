"use client";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Gallery } from "@/components/ui/gallery";
import {
    completionBadges,
    totalCertifications,
    totalCompletionBadges,
    totalGdevBadges,
} from "@/data/achievements";
import { useSmoothScroll } from "@/hooks/scroll";
import { tabs, urls } from "@/lib/nav";

/**
 * Client part of the completion page: the navigation, the gallery and the footer.
 *
 * @returns The rendered completion page
 */
export function Completion() {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>();

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <main className="flex-1 container mx-auto px-4 pt-page pb-12">
                <Gallery
                    categories={completionBadges}
                    title="Complétion"
                    subtitle={`${totalCompletionBadges} badges de complétion Google Cloud`}
                    relatedPages={[
                        {
                            label: "Certifications",
                            href: "/certifications",
                            count: totalCertifications,
                        },
                        { label: "Badges", href: "/badges", count: totalGdevBadges },
                    ]}
                />
            </main>
            <Footer />
        </div>
    );
}
