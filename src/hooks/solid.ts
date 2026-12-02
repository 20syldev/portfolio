import { type RefObject, useEffect } from "react";

import { settledEvent } from "@/lib/gesture";
import { reachesTop } from "@/lib/scroller";

const threshold = 8;

/**
 * Hook marking a header as solid once content scrolls under it.
 * A scroller is only looked at when it crosses the threshold, since a smooth scroller fires a
 * scroll event on every frame, and once at mount for a page that opened already scrolled by
 * an anchor. That first look waits for the page to be painted, so that reading every scroll
 * offset does not force a layout in the middle of the load. The home pager announces each settle, since a section leaving the screen is not a
 * scroll and a Web Animation never fires transitionend.
 *
 * @param ref - Ref to the header element that receives `data-solid`
 */
export function useSolid(ref: RefObject<HTMLElement | null>) {
    useEffect(() => {
        const header = ref.current;
        if (!header) return;

        const scrolled = new Set<Element>();
        let solid = false;

        const sync = () => {
            let next = false;
            for (const el of scrolled) {
                if (!el.isConnected) {
                    scrolled.delete(el);
                } else if (!el.closest("[inert]") && reachesTop(el)) {
                    next = true;
                    break;
                }
            }

            if (next === solid) return;
            solid = next;
            header.toggleAttribute("data-solid", next);
        };

        const onScroll = (event: Event) => {
            const target = event.target === document ? document.scrollingElement : event.target;
            if (!(target instanceof Element)) return;

            const past = target.scrollTop > threshold;
            if (past === scrolled.has(target)) return;

            if (past) scrolled.add(target);
            else scrolled.delete(target);
            sync();
        };

        let seedTimer: ReturnType<typeof setTimeout> | undefined;
        const seed = requestAnimationFrame(() => {
            seedTimer = setTimeout(() => {
                for (const el of document.querySelectorAll("*")) {
                    if (el.scrollTop > threshold) scrolled.add(el);
                }
                sync();
            }, 0);
        });

        document.addEventListener("scroll", onScroll, { capture: true, passive: true });
        addEventListener(settledEvent, sync);
        addEventListener("resize", sync);

        return () => {
            cancelAnimationFrame(seed);
            clearTimeout(seedTimer);
            document.removeEventListener("scroll", onScroll, true);
            removeEventListener(settledEvent, sync);
            removeEventListener("resize", sync);
        };
    }, [ref]);
}
