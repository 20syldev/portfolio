"use client";

import { RefObject, useEffect, useRef, useState } from "react";

// What a scrolling panel hides, cut being the height in px of its part lying under the floor
interface Fade {
    above: boolean;
    more: boolean;
    cut: number;
}

// Hidden height in px under which nothing counts as left to scroll
const slack = 2;

/**
 * Follows what a panel that scrolls on its own still hides, so that its edges can fade.
 * The panel ends for the reader at its own bottom or at the top of the floor, whichever comes first.
 *
 * @param floorRef - Element stuck to the bottom of the screen, right after the panel
 * @returns The ref of the panel, whose only child is its content, and what the panel hides
 */
export function useFade<T extends HTMLElement>(floorRef: RefObject<HTMLElement | null>) {
    const ref = useRef<T>(null);
    const [fade, setFade] = useState<Fade>({
        above: false,
        more: false,
        cut: 0,
    });

    useEffect(() => {
        const panel = ref.current;
        const content = panel?.firstElementChild;
        const floor = floorRef.current;
        if (!panel || !content || !floor) return;

        const measure = () => {
            const box = panel.getBoundingClientRect();
            const limit = floor.getBoundingClientRect().top;
            const hidden = content.getBoundingClientRect().bottom - Math.min(box.bottom, limit);
            const next = {
                above: panel.scrollTop > slack,
                more: hidden > slack,
                cut: Math.max(0, Math.round(box.bottom - limit)),
            };

            setFade((prev) =>
                prev.above === next.above && prev.more === next.more && prev.cut === next.cut
                    ? prev
                    : next
            );
        };

        const observer = new ResizeObserver(measure);
        observer.observe(panel);
        observer.observe(content);

        // Captured, because neither the page container nor the panel lets its scroll event bubble
        document.addEventListener("scroll", measure, { capture: true, passive: true });
        window.addEventListener("resize", measure);

        return () => {
            observer.disconnect();
            document.removeEventListener("scroll", measure, { capture: true });
            window.removeEventListener("resize", measure);
        };
    }, [floorRef]);

    return { ref, ...fade };
}
