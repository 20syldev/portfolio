import { type RefObject, useEffect } from "react";

import { settledEvent } from "@/lib/gesture";
import { reachesTop } from "@/lib/scroller";

const threshold = 8;

// Least time between two looks at a moving scroller (ms)
const interval = 100;

/**
 * Hook marking a header as solid once content scrolls under it.
 * A smooth scroller fires a scroll event on every frame and each look at it forces a layout, so
 * moving scrollers are read at most ten times a second, and once at mount for a page that opened
 * already scrolled by an anchor. That first look waits for the page to be painted, so that reading
 * every scroll offset does not force a layout in the middle of the load. The home pager announces
 * each settle, since a tab leaving the screen is not a scroll and a Web Animation never fires
 * transitionend.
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

        const moved = new Set<Element>();
        let checkTimer: ReturnType<typeof setTimeout> | undefined;

        const check = () => {
            checkTimer = undefined;
            let changed = false;
            for (const el of moved) {
                const past = el.scrollTop > threshold;
                if (past === scrolled.has(el)) continue;

                if (past) scrolled.add(el);
                else scrolled.delete(el);
                changed = true;
            }
            moved.clear();
            if (changed) sync();
        };

        const onScroll = (event: Event) => {
            const target = event.target === document ? document.scrollingElement : event.target;
            if (!(target instanceof Element)) return;

            moved.add(target);
            checkTimer ??= setTimeout(check, interval);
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
            clearTimeout(checkTimer);
            document.removeEventListener("scroll", onScroll, true);
            removeEventListener(settledEvent, sync);
            removeEventListener("resize", sync);
        };
    }, [ref]);
}
