import { type RefObject, useEffect, useRef } from "react";

/**
 * Hook following the sections of a tab scrolled by the browser. It reports the one crossing the
 * middle of the screen and marks the ones out of view so that they rest.
 *
 * @param scrollerRef - Scroller of the tab
 * @param sectionsRef - Parent of the sections
 * @param onSection - Called with the index of the section in the middle of the screen
 */
export function usePages(
    scrollerRef: RefObject<HTMLDivElement | null>,
    sectionsRef: RefObject<HTMLDivElement | null>,
    onSection: (index: number) => void
) {
    const report = useRef(onSection);
    useEffect(() => {
        report.current = onSection;
    });

    useEffect(() => {
        const root = scrollerRef.current;
        const list = sectionsRef.current;
        if (!root || !list) return;

        const items = Array.from(list.children);

        // Two sections cross the middle at once when their shared edge lies on it
        const crossing = new Set<number>();

        const middle = new IntersectionObserver(
            (entries) => {
                for (const { target, isIntersecting } of entries) {
                    if (isIntersecting) crossing.add(items.indexOf(target));
                    else crossing.delete(items.indexOf(target));
                }
                if (crossing.size) report.current(Math.max(...crossing));
            },
            { root, rootMargin: "-50% 0px -50% 0px" }
        );

        // The negative margin leaves out a section that only touches the edge of the screen
        const away = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    entry.target.toggleAttribute("data-away", !entry.isIntersecting);
                }
            },
            { root, rootMargin: "-1px 0px" }
        );

        items.forEach((item) => {
            middle.observe(item);
            away.observe(item);
        });

        return () => {
            middle.disconnect();
            away.disconnect();
        };
    }, [scrollerRef, sectionsRef]);
}
