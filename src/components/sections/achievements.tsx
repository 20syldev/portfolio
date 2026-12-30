"use client";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Gallery } from "@/components/ui/gallery";
import {
    certifications,
    completionBadges,
    gdevBadges,
    totalCertifications,
    totalCompletionBadges,
    totalGdevBadges,
} from "@/data/achievements";
import { useNav } from "@/hooks/nav";
import { useSmoothScroll } from "@/hooks/scroll";
import { usePath, useT } from "@/i18n/provider";

type Kind = "certifications" | "badges" | "completion";

const galleries = {
    certifications: { categories: certifications, count: totalCertifications },
    badges: { categories: gdevBadges, count: totalGdevBadges },
    completion: { categories: completionBadges, count: totalCompletionBadges },
} as const;

const related: Record<Kind, [Kind, Kind]> = {
    certifications: ["badges", "completion"],
    badges: ["certifications", "completion"],
    completion: ["certifications", "badges"],
};

/**
 * Client part of the pages that show a gallery of badges: the navigation, the gallery with the
 * links to the two other galleries, and the footer.
 *
 * @param props - Component props
 * @param props.kind - Gallery to show: certifications, badges or completion
 * @returns The rendered gallery page
 */
export function Achievements({ kind }: { kind: Kind }) {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>({ nested: true });
    const { tabs, urls } = useNav();
    const t = useT("achievements");
    const path = usePath();
    const { categories, count } = galleries[kind];

    return (
        <div ref={scrollRef} className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
            <Nav currentTab={-1} tabs={tabs} links={urls} />
            <main className="flex-1 container mx-auto px-4 pt-page pb-12">
                <Gallery
                    categories={categories}
                    title={t(`${kind}.title`)}
                    subtitle={t(`${kind}.subtitle`, { count })}
                    relatedPages={related[kind].map((page) => ({
                        label: t(`related.${page}`),
                        href: path(page),
                        count: galleries[page].count,
                    }))}
                />
            </main>
            <Footer />
        </div>
    );
}
