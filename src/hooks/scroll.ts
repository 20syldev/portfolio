"use client";

import type Lenis from "lenis";
import { CSSProperties, startTransition, useCallback, useEffect, useRef, useState } from "react";

import { useMotionEnabled } from "@/components/utils/motion";
import { useMedia } from "@/hooks/media";
import { usePages } from "@/hooks/pages";
import { Flight, flightSpeed, launchEase, translate } from "@/lib/flight";
import {
    clamp,
    currentTranslate,
    findTouch,
    hasHorizontalScroll,
    isDiscreteWheel,
    isMergedNotch,
    isNewSwipe,
    ownsGesture,
    prefersNoMotion,
    rubberBand,
    settledEvent,
    settleDuration,
    tuning,
} from "@/lib/gesture";

interface ScrollState {
    currentTab: number;
    currentSection: number;
}

interface UseScrollOptions {
    totalTabs: number;
    sections?: number;
    threshold?: number;
    initialTab?: number;
}

/**
 * Measures where a section starts, in layout px so that the zoom of a page still animating in is
 * ignored.
 *
 * @param item - Section to place
 * @returns The distance from the first section in px
 */
function startOf(item: HTMLElement): number {
    return item.offsetTop - (item.parentElement?.firstElementChild as HTMLElement).offsetTop;
}

/**
 * Finds where the first tab rests on a section: centred when it is shorter than the screen, and
 * never closer to the top than its scroll margin, which keeps it clear of the header. The last one
 * rests at the bottom of the page when it cannot be centred.
 *
 * @param item - Section to rest on
 * @param scroller - Scroller of the first tab
 * @returns The scroll offset in px, never past the end of the scroller
 */
function restOf(item: HTMLElement, scroller: HTMLElement): number {
    const margin = parseFloat(getComputedStyle(item).scrollMarginTop) || 0;
    const screen = scroller.clientHeight;
    const rest = startOf(item) - Math.max(margin, (screen - item.offsetHeight) / 2);
    return Math.min(rest, scroller.scrollHeight - screen);
}

/**
 * Finds the section at some height of the first tab.
 *
 * @param list - Parent of the sections
 * @param y - Distance from the first section in px
 * @returns The index of the last section starting there or above, the first one by default
 */
function sectionAt(list: Element, y: number): number {
    const items = Array.from(list.children) as HTMLElement[];
    return Math.max(
        0,
        items.findLastIndex((item) => startOf(item) <= y)
    );
}

// Who drives the gesture, latched once and never flipped mid gesture
type DragMode = "native" | "tab";

/**
 * A touch or trackpad gesture in progress. The identifier is the one of the touch, -1 for a wheel.
 * The mode stays null until the gesture picks its axis, and lengths are in px: the travel already
 * made at that moment, the width of one tab, the translation then, the travel since and the damped
 * translation now. The velocity is in px/ms, the base is the tab the gesture started from and
 * moved turns true once the tabs moved, to swallow the synthetic click.
 */
interface DragState {
    source: "touch" | "wheel";
    id: number;
    startX: number;
    startY: number;
    mode: DragMode | null;
    lockDelta: number;
    base: number;
    page: number;
    startOffset: number;
    delta: number;
    offset: number;
    velocity: number;
    lastTime: number;
    hasHorizontalScroll: boolean;
    moved: boolean;
}

/**
 * What a gesture hands over to the settle of the tabs it was dragging: the duration in ms, the
 * release velocity in px/ms and the translation at release in px. A missing field falls back to
 * the default of the situation.
 */
interface Motion {
    duration?: number;
    velocity?: number;
    from?: number;
}

/**
 * Hook for the tab pager of the home page and the sections of its first tab.
 * A sideways trackpad swipe drags the tabs with rubber band resistance at the edges, as does a
 * finger on every tab but the first, whose carousels keep it. A notched wheel and the keyboard move
 * one tab at a time. The browser scrolls the first tab, its wheel smoothed, while dots and arrow
 * keys go from one section to the next.
 *
 * @param options - Scroll configuration options
 * @param options.totalTabs - Total number of navigable tabs
 * @param options.sections - Number of sections in the first tab (default: 1)
 * @param options.threshold - Minimum notched wheel delta to change tab (default: 50)
 * @param options.initialTab - Initial active tab index (default: 0)
 * @returns Scroll state, element refs and navigation methods
 */
export function useScroll({
    totalTabs,
    sections = 1,
    threshold = 50,
    initialTab = 0,
}: UseScrollOptions) {
    const [state, setState] = useState<ScrollState>({
        currentTab: initialTab,
        currentSection: 0,
    });

    const containerRef = useRef<HTMLDivElement>(null);
    const tabsRef = useRef<HTMLDivElement>(null);
    const sectionsRef = useRef<HTMLDivElement>(null);

    // Section a programmatic scroll is heading to, so that the ones it passes are not reported
    const headingRef = useRef<number | null>(null);

    // Offset a programmatic smooth scroll is heading to (px), null once the screen can be trusted
    const glideRef = useRef<number | null>(null);

    // Section in the middle of the first tab and how far past its rest, kept through a resize
    const seatRef = useRef({ index: 0, share: 0 });
    const dragRef = useRef<DragState | null>(null);
    const frameRef = useRef<number | null>(null);
    const wheelTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const clickGuardRef = useRef(Number.NEGATIVE_INFINITY);
    const targetRef = useRef({ tab: initialTab, section: 0 });
    const flightRef = useRef<Flight | null>(null);
    const stepRef = useRef({ time: Number.NEGATIVE_INFINITY, dir: 0 });
    const pendingTabRef = useRef<number | null>(null);

    const [tabsStyle] = useState<CSSProperties>(() => ({
        transform: `translate3d(-${initialTab * 100}vw, 0, 0)`,
    }));

    const reducedMotion = useMedia("(prefers-reduced-motion: reduce)");
    const { scrollRef: scrollerRef, scrollTo } = useSmoothScroll<HTMLDivElement>({
        enabled: !reducedMotion,
        lerp: tuning.smoothing,
        wheelMultiplier: tuning.wheelShare,
    });

    const isFlying = useCallback(() => !!flightRef.current, []);

    const settleMoving = useCallback(() => {
        if (flightRef.current && !flightRef.current.done) return;
        if (dragRef.current?.mode === "tab") return;
        containerRef.current?.classList.remove("snap-moving");
    }, []);

    const dropFlight = useCallback(() => {
        const flight = flightRef.current;
        if (!flight) return;

        if (flight.timer) clearTimeout(flight.timer);
        flight.anim.cancel();
        flightRef.current = null;
    }, []);

    const grab = useCallback(() => {
        const el = tabsRef.current;
        if (!flightRef.current || !el) return;

        const position = currentTranslate(el);
        dropFlight();
        el.style.transform = translate(position);
    }, [dropFlight]);

    const settle = useCallback(
        (index: number, previous: number, motion?: Motion): boolean => {
            const el = tabsRef.current;
            const container = containerRef.current;
            if (!el || !container) return false;

            const page = container.clientWidth;
            const to = -index * page;
            const flight = flightRef.current;

            let from = motion?.from ?? -previous * page;
            let velocity = motion?.velocity;
            if (flight) {
                from = currentTranslate(el);
                velocity = flightSpeed(flight);
                dropFlight();
            }

            el.style.transform = `translate3d(-${index * 100}vw, 0, 0)`;

            const distance = Math.abs(to - from);
            const duration =
                motion?.duration ??
                (prefersNoMotion() ? 0 : flight ? settleDuration(distance, page) : tuning.duration);
            if (duration <= 0 || distance < 0.5) return false;

            const launch =
                velocity === undefined
                    ? (distance / duration) * tuning.keyStart
                    : velocity * Math.sign(to - from);
            const ease = launchEase(launch, duration, distance);
            const anim = el.animate(
                [{ transform: translate(from) }, { transform: translate(to) }],
                {
                    duration,
                    easing: `cubic-bezier(${ease.join(", ")})`,
                }
            );

            const next: Flight = { anim, from, to, duration, ease, done: false, timer: null };
            flightRef.current = next;
            next.timer = setTimeout(() => {
                if (flightRef.current !== next) return;
                next.done = true;
                settleMoving();
            }, duration * tuning.visualEnd);
            anim.onfinish = () => {
                if (flightRef.current !== next) return;
                if (next.timer) clearTimeout(next.timer);
                flightRef.current = null;
                settleMoving();
                window.dispatchEvent(new Event(settledEvent));
            };
            return true;
        },
        [settleMoving, dropFlight]
    );

    const takeSeat = useCallback((top: number, scroller: HTMLElement) => {
        const list = sectionsRef.current;
        if (!list) return;

        const index = sectionAt(list, top + scroller.clientHeight / 2);
        const item = list.children[index] as HTMLElement;
        seatRef.current = { index, share: (top - restOf(item, scroller)) / item.offsetHeight };
    }, []);

    const glideTo = useCallback(
        (top: number, glide: boolean, heading: number | null = null) => {
            const scroller = scrollerRef.current;
            if (!scroller) return;

            const to = clamp(top, 0, scroller.scrollHeight - scroller.clientHeight);
            const moving = glide && !prefersNoMotion() && Math.abs(to - scroller.scrollTop) > 1;
            headingRef.current = moving ? heading : null;
            glideRef.current = moving ? to : null;
            takeSeat(to, scroller);
            scrollTo(to, 0, moving);
        },
        [scrollerRef, scrollTo, takeSeat]
    );

    const scrollToSection = useCallback(
        (section: number, glide: boolean) => {
            const item = sectionsRef.current?.children[section] as HTMLElement | undefined;
            const scroller = scrollerRef.current;
            if (item && scroller) glideTo(restOf(item, scroller), glide, section);
        },
        [scrollerRef, glideTo]
    );

    const syncSection = useCallback((section: number) => {
        const target = targetRef.current;
        if (target.tab !== 0 || section < 0) return;
        if (headingRef.current !== null && headingRef.current !== section) return;

        headingRef.current = null;
        targetRef.current = { tab: 0, section };
        setState((prev) =>
            prev.currentSection === section ? prev : { ...prev, currentSection: section }
        );
    }, []);

    usePages(scrollerRef, sectionsRef, syncSection);

    // For the sections the observer saw go by while they were not to be reported
    const readSection = useCallback(() => {
        const scroller = scrollerRef.current;
        const list = sectionsRef.current;
        if (!scroller || !list) return;

        syncSection(sectionAt(list, scroller.scrollTop + scroller.clientHeight / 2));
    }, [scrollerRef, syncSection]);

    // Another input takes over from a glide, whose target is no longer to be waited for
    const takeOver = useCallback(() => {
        glideRef.current = null;
        if (headingRef.current === null) return;

        headingRef.current = null;
        readSection();
    }, [readSection]);

    const commit = useCallback(
        (tab: number, section: number, motion?: Motion) => {
            const clampedTab = clamp(tab, 0, totalTabs - 1);
            const clampedSection = clampedTab === 0 ? clamp(section, 0, sections - 1) : 0;
            const previous = targetRef.current;
            targetRef.current = { tab: clampedTab, section: clampedSection };
            pendingTabRef.current = null;

            const flying = settle(clampedTab, previous.tab, motion);

            // A drag released on the tab it started from leaves the reading position alone
            if (clampedTab === 0 && (!motion || previous.tab !== 0)) {
                scrollToSection(clampedSection, previous.tab === 0);
            }

            if (flying) containerRef.current?.classList.add("snap-moving");
            else {
                settleMoving();
                if (!isFlying()) window.dispatchEvent(new Event(settledEvent));
            }

            startTransition(() =>
                setState((prev) =>
                    prev.currentTab === clampedTab && prev.currentSection === clampedSection
                        ? prev
                        : { currentTab: clampedTab, currentSection: clampedSection }
                )
            );
        },
        [totalTabs, sections, settle, settleMoving, isFlying, scrollToSection]
    );

    const allowStep = useCallback((dir: number) => {
        const now = performance.now();
        const last = stepRef.current;
        if (now - last.time < (dir === last.dir ? tuning.chain : tuning.reverse)) return false;

        stepRef.current = { time: now, dir };
        return true;
    }, []);

    const goToTab = useCallback(
        (tab: number) => {
            if (tab !== 0 && tab === targetRef.current.tab) return;
            commit(tab, 0);
        },
        [commit]
    );

    const goToSection = useCallback((section: number) => commit(0, section), [commit]);

    const syncTab = useCallback(
        (tab: number, force = false) => {
            if (tab === targetRef.current.tab) {
                pendingTabRef.current = null;
                return;
            }
            if (isFlying() && !force) {
                pendingTabRef.current = tab;
                return;
            }
            commit(tab, 0);
        },
        [commit, isFlying]
    );

    const stepTab = useCallback(
        (forward: boolean) => {
            const step = forward ? 1 : -1;
            const next = targetRef.current.tab + step;
            if (next < 0 || next >= totalTabs || !allowStep(step * 2)) return;
            commit(next, 0);
        },
        [commit, allowStep, totalTabs]
    );

    // A section taller than the screen is read through before the next one
    const stepSection = useCallback(
        (forward: boolean) => {
            const scroller = scrollerRef.current;
            const list = sectionsRef.current;
            if (!scroller || !list) return;

            // Measured from where a glide will end, so that a press made on the way is not lost
            const from = glideRef.current ?? scroller.scrollTop;
            const height = scroller.clientHeight;
            const section = sectionAt(list, from + height / 2);
            const item = list.children[section] as HTMLElement;
            const step = forward ? 1 : -1;
            const next = section + step;
            const inRange = next >= 0 && next < sections;
            const rest = restOf(item, scroller);
            const bottom = startOf(item) + item.offsetHeight - height;
            const left = forward ? Math.max(bottom, rest) - from : from - rest;

            if (left > (inRange ? tuning.readSlack : tuning.scrollSlack)) {
                takeOver();
                glideTo(from + step * Math.min(left, height * tuning.pageShare), true);
                return;
            }

            if (!inRange || !allowStep(step)) return;
            commit(0, next);
        },
        [commit, allowStep, sections, scrollerRef, takeOver, glideTo]
    );

    // The keys a focused scroller would take, for a page where nothing holds the focus
    const scrollPage = useCallback(
        (key: string, shift: boolean) => {
            const scroller = scrollerRef.current;
            if (!scroller) return;

            const from = glideRef.current ?? scroller.scrollTop;
            const back = key === "PageUp" || (key === " " && shift);
            const distance = scroller.clientHeight * tuning.pageShare;
            let to = from + (back ? -distance : distance);
            if (key === "Home") to = 0;
            if (key === "End") to = scroller.scrollHeight;

            takeOver();
            glideTo(to, true);
        },
        [scrollerRef, takeOver, glideTo]
    );

    const navRef = useRef({ commit, stepTab, grab });
    useEffect(() => {
        navRef.current = { commit, stepTab, grab };
    });

    useEffect(() => {
        // A first tab left out of view goes back to its top, ready to slide in again
        const settled = () => {
            const tab = pendingTabRef.current;
            if (tab !== null) navRef.current.commit(tab, 0);
            else if (targetRef.current.tab !== 0) scrollToSection(0, false);
        };

        addEventListener(settledEvent, settled);
        return () => removeEventListener(settledEvent, settled);
    }, [scrollToSection]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let padLocked = false;
        let padRecent: number[] = [];
        let padPeak = 0;
        let lastWheel = Number.NEGATIVE_INFINITY;

        const cancelFrame = () => {
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = null;
            }
        };

        const write = (drag: DragState) => {
            if (tabsRef.current) tabsRef.current.style.transform = translate(drag.offset);
        };

        const flush = () => {
            frameRef.current = null;
            const drag = dragRef.current;
            if (drag) write(drag);
        };

        const schedule = () => {
            if (frameRef.current === null) frameRef.current = requestAnimationFrame(flush);
        };

        const isActive = (drag: DragState | null): boolean => drag?.mode === "tab";

        const finish = (drag: DragState, tab: number, velocity?: number) => {
            cancelFrame();
            dragRef.current = null;
            if (drag.moved && drag.source === "touch") clickGuardRef.current = performance.now();

            const remaining = Math.abs(-tab * drag.page - drag.offset);
            const duration = prefersNoMotion() ? 0 : settleDuration(remaining, drag.page);

            // Changing tab resets the section, same as a step to the next tab
            const section = tab === drag.base ? targetRef.current.section : 0;
            navRef.current.commit(tab, section, { duration, velocity, from: drag.offset });
        };

        const abort = () => {
            container.classList.remove("snap-pending");
            const drag = dragRef.current;
            if (!drag) return;
            if (!isActive(drag)) {
                cancelFrame();
                dragRef.current = null;
                return;
            }
            finish(drag, drag.base);
        };

        const lockAxis = (drag: DragState, deltaX: number, deltaY: number) => {
            const sideways = Math.abs(deltaX) > Math.abs(deltaY) * tuning.axisBias;
            const tabs = tabsRef.current;
            const page = container.clientWidth;

            container.classList.remove("snap-pending");

            // The vertical axis belongs to the browser, as does a sideways scroller
            if (!sideways || drag.hasHorizontalScroll || !tabs || page <= 0) {
                drag.mode = "native";
                return;
            }

            drag.mode = "tab";
            drag.lockDelta = drag.source === "touch" ? deltaX : 0;
            drag.page = page;

            navRef.current.grab();
            drag.startOffset = currentTranslate(tabs);
            drag.offset = drag.startOffset;
            drag.base = clamp(Math.round(-drag.startOffset / page), 0, totalTabs - 1);
            write(drag);

            container.classList.add("snap-moving");
        };

        const track = (drag: DragState, delta: number) => {
            const now = performance.now();
            const raw = now - drag.lastTime;
            if (raw <= 0) return;

            const dt = drag.source === "wheel" ? Math.max(raw, tuning.pad.minDt) : raw;
            const instant = (delta - drag.delta) / dt;
            drag.velocity = raw > tuning.flickIdle ? instant : drag.velocity * 0.7 + instant * 0.3;
            drag.lastTime = now;
        };

        const applyDelta = (drag: DragState, delta: number) => {
            const raw = drag.startOffset + delta;
            const min = -clamp(drag.base + 1, 0, totalTabs - 1) * drag.page;
            const max = -clamp(drag.base - 1, 0, totalTabs - 1) * drag.page;

            drag.delta = delta;
            drag.offset =
                raw > max
                    ? max + rubberBand(raw - max, drag.page)
                    : raw < min
                      ? min + rubberBand(raw - min, drag.page)
                      : raw;
            drag.moved = true;
            schedule();
        };

        const release = (drag: DragState) => {
            const idle = performance.now() - drag.lastTime > tuning.flickIdle;
            const velocity = idle ? 0 : drag.velocity;

            // A trackpad swipe may have grabbed a page in flight: only what the fingers did counts
            const dist = drag.source === "wheel" ? drag.delta : drag.offset + drag.base * drag.page;

            const flick =
                Math.abs(velocity) > tuning.flickVelocity &&
                Math.abs(dist) > tuning.flickDistance &&
                Math.sign(velocity) === Math.sign(dist);
            const ratio = drag.source === "touch" ? tuning.commitRatio : tuning.pad.earlyRatio;
            const dragged = Math.abs(dist) > drag.page * ratio;

            let target = drag.base;
            if (flick || dragged) target = drag.base + (dist < 0 ? 1 : -1);
            target = clamp(target, 0, totalTabs - 1);

            finish(drag, target, velocity);
        };

        const start = (
            source: DragState["source"],
            id: number,
            target: Element | null
        ): DragState =>
            ({
                source,
                id,
                startX: 0,
                startY: 0,
                mode: null,
                lockDelta: 0,
                base: 0,
                page: 0,
                startOffset: 0,
                delta: 0,
                offset: 0,
                velocity: 0,
                lastTime: performance.now(),
                hasHorizontalScroll: hasHorizontalScroll(target, container),
                moved: false,
            }) satisfies DragState;

        const handleTouchStart = (e: TouchEvent) => {
            if (document.body.classList.contains("hole-active")) return;

            // A second finger means pinch or zoom, hand the gesture back
            if (e.touches.length > 1) {
                abort();
                return;
            }

            // The draggable logo and friends drive their own gesture
            if (ownsGesture(e.target as Element, container)) return;

            abort();

            // The first tab holds carousels, a finger there never takes the tabs
            if (targetRef.current.tab === 0) return;

            const touch = e.touches[0];
            const drag = start("touch", touch.identifier, e.target as Element);
            drag.startX = touch.clientX;
            drag.startY = touch.clientY;
            dragRef.current = drag;
            container.classList.add("snap-pending");
        };

        const handleTouchMove = (e: TouchEvent) => {
            const drag = dragRef.current;
            if (!drag || drag.source !== "touch") return;
            if (document.body.classList.contains("hole-active") || e.touches.length > 1) {
                abort();
                return;
            }

            const touch = findTouch(e.touches, drag.id);
            if (!touch) return;

            const deltaX = touch.clientX - drag.startX;
            const deltaY = touch.clientY - drag.startY;

            if (!drag.mode) {
                if (
                    Math.abs(deltaX) < tuning.directionLock &&
                    Math.abs(deltaY) < tuning.directionLock
                )
                    return;
                lockAxis(drag, deltaX, deltaY);
            }

            // Latched to the browser: never hijack
            if (!isActive(drag)) return;

            const delta = deltaX - drag.lockDelta;
            track(drag, delta);
            applyDelta(drag, delta);
        };

        // On the later tabs a swipe that drags the pager also holds their content still
        const handleHeldTouchMove = (e: TouchEvent) => {
            handleTouchMove(e);
            if (!isActive(dragRef.current)) return;

            if (e.cancelable) e.preventDefault();
            e.stopPropagation();
        };

        const handleTouchEnd = (e: TouchEvent) => {
            const drag = dragRef.current;
            if (!drag || drag.source !== "touch") return;
            if (!findTouch(e.changedTouches, drag.id)) return;
            container.classList.remove("snap-pending");

            if (!isActive(drag)) {
                dragRef.current = null;
                return;
            }
            release(drag);
        };

        const handleTouchCancel = () => abort();

        const endWheelGesture = () => {
            wheelTimeoutRef.current = null;
            padLocked = false;
            padRecent = [];
            padPeak = 0;

            const drag = dragRef.current;
            if (!drag || drag.source !== "wheel") return;
            if (isActive(drag)) release(drag);
            else dragRef.current = null;
        };

        const restartWheelIdle = () => {
            if (wheelTimeoutRef.current) clearTimeout(wheelTimeoutRef.current);
            wheelTimeoutRef.current = setTimeout(endWheelGesture, tuning.pad.silence);
        };

        const handleNotch = (e: WheelEvent) => {
            const absX = Math.abs(e.deltaX);
            if (absX <= Math.abs(e.deltaY) * 1.5 || absX <= threshold) return;
            if (hasHorizontalScroll(e.target as Element, container)) return;

            e.preventDefault();
            navRef.current.stepTab(e.deltaX > 0);
        };

        const lockPad = () => {
            padLocked = true;
            padRecent = [];
        };

        const commitEarly = (drag: DragState, e: WheelEvent) => {
            // The direction is what the fingers did, never where the page was grabbed
            const target = clamp(drag.base + (drag.delta < 0 ? 1 : -1), 0, totalTabs - 1);
            if (target === drag.base) return;

            const travelled = Math.abs(drag.delta) / drag.page;
            const size = Math.abs(e.deltaX);
            padPeak = Math.max(padPeak, size);

            const early = travelled >= tuning.pad.earlyRatio;
            const peaked = travelled >= tuning.pad.peakMin && size <= padPeak * tuning.pad.peakDrop;
            if (!early && !peaked) return;

            const speed = clamp(
                Math.abs(drag.velocity),
                tuning.pad.launchMin,
                tuning.pad.launchMax
            );
            lockPad();
            finish(drag, target, speed * Math.sign(drag.delta));
        };

        const handlePan = (e: WheelEvent) => {
            let drag = dragRef.current;

            if (!drag) {
                drag = start("wheel", -1, e.target as Element);
                dragRef.current = drag;
                padPeak = 0;
            }

            let delta: number;
            if (drag.mode) {
                delta = drag.delta - e.deltaX * tuning.pad.follow;
            } else {
                // Accumulate first, so one tiny event cannot lock the axis
                drag.startX -= e.deltaX;
                drag.startY -= e.deltaY;
                const travelX = Math.abs(drag.startX);
                const travelY = Math.abs(drag.startY);
                if (travelX < tuning.pad.lock && travelY < tuning.pad.lock) return;

                // The first tab scrolls under the same gesture, so only a clear swipe takes over
                if (targetRef.current.tab === 0) {
                    if (travelX <= travelY * 2) {
                        drag.mode = "native";
                        return;
                    }
                    if (travelX < tuning.sidewaysLock) return;
                }
                lockAxis(drag, drag.startX, drag.startY);
                delta = drag.startX * tuning.pad.follow;
            }

            if (!isActive(drag)) return;
            e.preventDefault();

            track(drag, delta);
            applyDelta(drag, delta);
            commitEarly(drag, e);
        };

        const handleLocked = (e: WheelEvent) => {
            const size = Math.max(Math.abs(e.deltaX), Math.abs(e.deltaY));

            if (!isNewSwipe(padRecent, size)) {
                padRecent.push(size);
                if (padRecent.length > tuning.pad.reaccelWindow) padRecent.shift();
                e.preventDefault();
                return;
            }

            padLocked = false;
            padRecent = [];
            handlePan(e);
        };

        // A wheel over the header or the dots still scrolls the first tab
        const forwardWheel = (e: WheelEvent) => {
            const scroller = scrollerRef.current;
            if (!scroller || targetRef.current.tab !== 0) return;
            if (scroller.contains(e.target as Node)) return;
            if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;

            const line = e.deltaMode === 0 ? 1 : 40;
            const share = prefersNoMotion() ? 1 : tuning.wheelShare;
            const from = glideRef.current ?? scroller.scrollTop;
            takeOver();
            glideTo(from + e.deltaY * line * share, true);
        };

        const handleWheel = (e: WheelEvent) => {
            // Pinch to zoom arrives as a wheel event with the ctrl key down
            if (e.ctrlKey) return;

            const drag = dragRef.current;
            if (drag?.source === "touch") return;

            if (document.body.classList.contains("hole-active")) {
                e.preventDefault();
                return;
            }

            const now = performance.now();
            const gap = now - lastWheel;
            lastWheel = now;
            restartWheelIdle();
            forwardWheel(e);

            if (padLocked) handleLocked(e);
            else if (!drag && (isDiscreteWheel(e, gap) || isMergedNotch(e))) handleNotch(e);
            else handlePan(e);
        };

        const handleClick = (e: MouseEvent) => {
            if (performance.now() - clickGuardRef.current < tuning.clickGuard) {
                e.preventDefault();
                e.stopPropagation();
            }
        };

        const scroller = scrollerRef.current;

        // A wheel or a finger elsewhere does not stop the scroll of the first tab
        const interrupt = (e: Event) => {
            if (scroller?.contains(e.target as Node)) takeOver();
        };

        const arrive = () => {
            headingRef.current = null;
            glideRef.current = null;
            readSection();
        };

        const laterTabs = Array.from(tabsRef.current?.children ?? []).slice(1) as HTMLElement[];

        container.addEventListener("touchstart", handleTouchStart, { passive: true });
        container.addEventListener("touchmove", handleTouchMove, { passive: true });
        laterTabs.forEach((tab) =>
            tab.addEventListener("touchmove", handleHeldTouchMove, { passive: false })
        );
        container.addEventListener("touchend", handleTouchEnd, { passive: true });
        container.addEventListener("touchcancel", handleTouchCancel, { passive: true });
        container.addEventListener("wheel", handleWheel, { passive: false });
        container.addEventListener("wheel", interrupt, { passive: true, capture: true });
        container.addEventListener("touchstart", interrupt, { passive: true, capture: true });
        scroller?.addEventListener("scrollend", arrive);
        container.addEventListener("click", handleClick, true);

        return () => {
            container.removeEventListener("touchstart", handleTouchStart);
            container.removeEventListener("touchmove", handleTouchMove);
            laterTabs.forEach((tab) => tab.removeEventListener("touchmove", handleHeldTouchMove));
            container.removeEventListener("touchend", handleTouchEnd);
            container.removeEventListener("touchcancel", handleTouchCancel);
            container.removeEventListener("wheel", handleWheel);
            container.removeEventListener("wheel", interrupt, true);
            container.removeEventListener("touchstart", interrupt, true);
            scroller?.removeEventListener("scrollend", arrive);
            container.removeEventListener("click", handleClick, true);

            cancelFrame();
            if (wheelTimeoutRef.current) {
                clearTimeout(wheelTimeoutRef.current);
                wheelTimeoutRef.current = null;
            }
            dragRef.current = null;
            container.classList.remove("snap-moving");
        };
    }, [threshold, totalTabs, scrollerRef, takeOver, glideTo, readSection]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let timer: ReturnType<typeof setTimeout> | undefined;

        const rest = () => container.removeAttribute("data-scrolling");
        const handleScroll = () => {
            if (!container.hasAttribute("data-scrolling")) {
                container.setAttribute("data-scrolling", "");
            }
            clearTimeout(timer);
            timer = setTimeout(rest, tuning.scrollRest);
        };

        container.addEventListener("scroll", handleScroll, { capture: true, passive: true });
        return () => {
            clearTimeout(timer);
            container.removeEventListener("scroll", handleScroll, true);
            rest();
        };
    }, []);

    // A resize moves the sections under the screen, the reading position follows them
    useEffect(() => {
        const scroller = scrollerRef.current;
        const list = sectionsRef.current;
        if (!scroller || !list) return;

        let width = scroller.clientWidth;
        let height = scroller.clientHeight;
        let timer: ReturnType<typeof setTimeout> | undefined;
        let frame = 0;

        // Not once resized and before the reseat, the position is then the clamped one
        const note = () => {
            if (scroller.clientWidth !== width || scroller.clientHeight !== height) return;
            takeSeat(scroller.scrollTop, scroller);
        };

        const handleScroll = () => {
            scroller.toggleAttribute("data-scrolled", scroller.scrollTop > 0);
            clearTimeout(timer);
            timer = setTimeout(note, tuning.scrollRest);
        };

        // The content follows the window a moment later, so the same seat is restored twice
        let kept: typeof seatRef.current | null = null;
        let lateTimer: ReturnType<typeof setTimeout> | undefined;

        const reseat = () => {
            if (!kept) return;

            const { index, share } = kept;
            const item = list.children[index] as HTMLElement;
            glideTo(restOf(item, scroller) + share * item.offsetHeight, false);
        };

        const reseatLast = () => {
            reseat();
            kept = null;
        };

        // A frame later, once Lenis has measured the new height
        const observer = new ResizeObserver(() => {
            if (scroller.clientWidth === width && scroller.clientHeight === height) return;

            width = scroller.clientWidth;
            height = scroller.clientHeight;
            kept ??= seatRef.current;

            cancelAnimationFrame(frame);
            clearTimeout(lateTimer);
            frame = requestAnimationFrame(reseat);
            lateTimer = setTimeout(reseatLast, tuning.scrollRest);
        });

        observer.observe(scroller);
        scroller.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            observer.disconnect();
            scroller.removeEventListener("scroll", handleScroll);
            clearTimeout(timer);
            clearTimeout(lateTimer);
            cancelAnimationFrame(frame);
        };
    }, [scrollerRef, takeSeat, glideTo]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                dragRef.current ||
                e.altKey ||
                document.querySelector("[role='dialog']") ||
                document.body.classList.contains("hole-active")
            )
                return;

            switch (e.key) {
                case "ArrowDown":
                case "ArrowUp":
                    e.preventDefault();
                    if (targetRef.current.tab === 0) stepSection(e.key === "ArrowDown");
                    break;
                case "ArrowRight":
                case "ArrowLeft":
                    // A focused sideways scroller keeps them to scroll itself
                    if (hasHorizontalScroll(document.activeElement, document.body)) break;

                    e.preventDefault();
                    stepTab(e.key === "ArrowRight");
                    break;
                case "PageDown":
                case "PageUp":
                case "Home":
                case "End":
                case " ":
                    // A focused element keeps its own keys, as do the browser shortcuts
                    if (
                        document.activeElement !== document.body ||
                        targetRef.current.tab !== 0 ||
                        e.ctrlKey ||
                        e.metaKey
                    )
                        break;

                    e.preventDefault();
                    scrollPage(e.key, e.shiftKey);
                    break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [stepSection, stepTab, scrollPage]);

    useEffect(() => dropFlight, [dropFlight]);

    return {
        containerRef,
        tabsRef,
        sectionsRef,
        scrollerRef,
        tabsStyle,
        currentTab: state.currentTab,
        currentSection: state.currentSection,
        goToTab,
        goToSection,
        syncTab,
    };
}

interface UseSmoothScrollOptions {
    enabled?: boolean;
    delayed?: boolean;
    delayDuration?: number;
    lerp?: number;
    wheelMultiplier?: number;
}

/**
 * Hook that adds Lenis smooth scrolling to a container element.
 * Lenis is imported on first use, so pages that never scroll a container do not download it.
 * Supports both immediate and delayed initialization modes. Lenis watches the element marked
 * `data-scroll-content` for size changes, else the first child, so a page whose first child is a
 * fixed header must mark the wrapper that holds the real content. A shifted wheel over a sideways
 * scroller is left to the browser.
 *
 * @param options - Configuration options
 * @param options.enabled - Whether smooth scrolling is active (default: true)
 * @param options.delayed - Delay initialization for animated elements (default: false)
 * @param options.delayDuration - Delay duration in ms when delayed is true (default: 250)
 * @param options.lerp - Share of the way covered each frame, replaces the timed easing
 * @param options.wheelMultiplier - Share of the wheel delta applied (default: 1)
 * @returns Object containing the container ref and scrollTo function
 */
export function useSmoothScroll<T extends HTMLElement>({
    enabled = true,
    delayed = false,
    delayDuration = 250,
    lerp,
    wheelMultiplier,
}: UseSmoothScrollOptions = {}) {
    const containerRef = useRef<T>(null);
    const lenisRef = useRef<Lenis | null>(null);
    const rafIdRef = useRef<number | null>(null);
    const observerRef = useRef<ResizeObserver | null>(null);
    const motion = useMotionEnabled();
    const active = enabled && motion;

    useEffect(() => {
        if (!active) {
            // Cleanup when disabled
            if (rafIdRef.current) {
                cancelAnimationFrame(rafIdRef.current);
                rafIdRef.current = null;
            }
            observerRef.current?.disconnect();
            observerRef.current = null;
            if (lenisRef.current) {
                lenisRef.current.destroy();
                lenisRef.current = null;
            }
            return;
        }

        let cancelled = false;
        const host = containerRef.current;

        // Seen on the way down, before the instance of any nested scroller reads the event
        const keepShifted = (e: WheelEvent) => {
            if (!e.shiftKey || !hasHorizontalScroll(e.target as Element, document.body)) return;
            Object.assign(e, { lenisStopPropagation: true });
        };
        host?.addEventListener("wheel", keepShifted, { capture: true, passive: true });

        const initializeLenis = async () => {
            if (!containerRef.current) return;

            const container = containerRef.current;
            const content = (container.querySelector(":scope > [data-scroll-content]") ??
                container.firstElementChild) as HTMLElement | null;

            if (!content) return;

            const { default: LenisClass } = await import("lenis");
            if (cancelled || !containerRef.current) return;

            lenisRef.current = new LenisClass({
                wrapper: container,
                content: content,
                ...(lerp === undefined
                    ? {
                          duration: 1.2,
                          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
                      }
                    : { lerp }),
                wheelMultiplier,
                infinite: false,
                smoothWheel: true,
                syncTouch: false,
                overscroll: delayed ? false : undefined,
                prevent: () =>
                    document.body.classList.contains("hole-active") ||
                    !!container.closest(".snap-moving, .snap-pending"),
            });

            function raf(time: number) {
                lenisRef.current?.raf(time);
                rafIdRef.current = requestAnimationFrame(raf);
            }

            rafIdRef.current = requestAnimationFrame(raf);

            // Reading scrollHeight in the frame loop forced a layout per frame
            let firstObservation = true;
            observerRef.current = new ResizeObserver(() => {
                // Always fires on observe, and Lenis has just measured itself
                if (firstObservation) {
                    firstObservation = false;
                    return;
                }
                lenisRef.current?.resize();
            });
            observerRef.current.observe(container);
            observerRef.current.observe(content);
        };

        // Delay initialization if delayed mode is enabled
        const timeoutId = delayed ? setTimeout(initializeLenis, delayDuration) : null;

        if (!delayed) {
            initializeLenis();
        }

        return () => {
            cancelled = true;
            host?.removeEventListener("wheel", keepShifted, { capture: true });
            if (timeoutId) clearTimeout(timeoutId);
            if (rafIdRef.current) {
                cancelAnimationFrame(rafIdRef.current);
                rafIdRef.current = null;
            }
            observerRef.current?.disconnect();
            observerRef.current = null;
            if (lenisRef.current) {
                lenisRef.current.destroy();
                lenisRef.current = null;
            }
        };
    }, [active, delayed, delayDuration, lerp, wheelMultiplier]);

    // Without Lenis the move is a jump unless a glide is asked for
    const scrollTo = useCallback(
        (target: string | HTMLElement | number, offset = 0, glide?: boolean) => {
            if (lenisRef.current) {
                lenisRef.current.scrollTo(target, { offset, immediate: glide === false });
                return;
            }

            const container = containerRef.current;
            if (!container) return;

            let top = target;
            if (typeof top !== "number") {
                const element =
                    typeof top === "string" ? document.querySelector<HTMLElement>(top) : top;
                if (!element) return;

                top =
                    element.getBoundingClientRect().top -
                    container.getBoundingClientRect().top +
                    container.scrollTop;
            }

            container.scrollTo({ top: top + offset, behavior: glide ? "smooth" : "auto" });
        },
        []
    );

    return { scrollRef: containerRef, scrollTo };
}

/**
 * Hook for drag-to-scroll functionality on carousels.
 * Enables mouse drag scrolling with grab cursor.
 * On touch devices, the carousel follows the finger and moves by exactly one slide per swipe,
 * whatever the speed, and a horizontal swipe never scrolls the page.
 *
 * @param ref - Ref to the scrollable element.
 * @param snap - Whether to snap to items on mouse release (default: true, for carousels).
 */
export function useDragScroll<T extends HTMLElement>(ref: React.RefObject<T | null>, snap = true) {
    const isDragging = useRef(false);
    const startX = useRef(0);
    const scrollStart = useRef(0);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let restoreTimer: ReturnType<typeof setTimeout> | undefined;

        const slideStops = () => {
            const box = el.getBoundingClientRect();
            const max = el.scrollWidth - el.clientWidth;
            return Array.from(el.children).map((child) => {
                const rect = child.getBoundingClientRect();
                const center = rect.left - box.left + el.scrollLeft + rect.width / 2;
                return clamp(center - el.clientWidth / 2, 0, max);
            });
        };

        const nearestStop = (stops: number[], position: number) =>
            stops.reduce(
                (best, stop, i) =>
                    Math.abs(stop - position) < Math.abs(stops[best] - position) ? i : best,
                0
            );

        const settleOn = (left: number) => {
            clearTimeout(restoreTimer);
            el.style.scrollSnapType = "none";
            el.scrollTo({ left, behavior: "smooth" });
            restoreTimer = setTimeout(() => {
                el.style.scrollSnapType = "";
            }, 700);
        };

        const handleMouseDown = (e: MouseEvent) => {
            if (e.button !== 0) return;
            clearTimeout(restoreTimer);
            isDragging.current = true;
            startX.current = e.pageX;
            scrollStart.current = el.scrollLeft;
            el.style.cursor = "grabbing";
            el.style.userSelect = "none";
            if (snap) el.style.scrollSnapType = "none";
        };

        const handleMouseMove = (e: MouseEvent) => {
            if (!isDragging.current) return;
            if (e.buttons === 0) {
                handleMouseUp();
                return;
            }
            e.preventDefault();
            const delta = e.pageX - startX.current;
            el.scrollLeft = scrollStart.current - delta;
        };

        const handleMouseUp = () => {
            if (!isDragging.current) return;
            isDragging.current = false;
            el.style.cursor = "grab";
            el.style.userSelect = "";

            if (snap) {
                const stops = slideStops();
                const target = nearestStop(stops, el.scrollLeft);
                settleOn(stops[target]);
            }
        };

        const handleHide = () => {
            if (document.hidden) handleMouseUp();
        };

        const handleDragStart = (e: DragEvent) => e.preventDefault();

        let touchStartX = 0;
        let touchStartY = 0;
        let touchStartScroll = 0;
        let touchLastX = 0;
        let touchLastTime = 0;
        let touchSpeed = 0;
        let touchDirection: "x" | "y" | null = null;

        const handleTouchStart = (e: TouchEvent) => {
            const touch = e.touches[0];
            touchStartX = touch.clientX;
            touchStartY = touch.clientY;
            touchStartScroll = el.scrollLeft;
            touchLastX = touch.clientX;
            touchLastTime = performance.now();
            touchSpeed = 0;
            touchDirection = null;
            clearTimeout(restoreTimer);
            el.style.scrollSnapType = snap ? "none" : "";
        };

        const handleTouchMove = (e: TouchEvent) => {
            const touch = e.touches[0];
            const dx = Math.abs(touch.clientX - touchStartX);
            const dy = Math.abs(touch.clientY - touchStartY);

            if (!touchDirection && (dx > 10 || dy > 10)) {
                touchDirection = dx > dy ? "x" : "y";
            }

            if (touchDirection === "x") {
                e.stopPropagation();
                if (snap) {
                    const max = el.scrollWidth - el.clientWidth;
                    el.scrollLeft = clamp(touchStartScroll + touchStartX - touch.clientX, 0, max);
                }
            }

            const now = performance.now();
            const dt = now - touchLastTime;
            if (dt > 0) {
                const instant = (touchLastX - touch.clientX) / dt;
                touchSpeed = dt > tuning.flickIdle ? instant : touchSpeed * 0.7 + instant * 0.3;
            }
            touchLastX = touch.clientX;
            touchLastTime = now;
        };

        const handleTouchEnd = () => {
            if (!snap) return;

            if (touchDirection !== "x") {
                el.style.scrollSnapType = "";
                return;
            }

            const stops = slideStops();
            const base = nearestStop(stops, touchStartScroll);
            const travel = el.scrollLeft - touchStartScroll;
            const pitch =
                Math.abs(stops[Math.min(base + 1, stops.length - 1)] - stops[base]) ||
                el.clientWidth;
            const idle = performance.now() - touchLastTime > tuning.flickIdle;
            const speed = idle ? 0 : touchSpeed;
            const flick =
                Math.abs(speed) > tuning.flickVelocity &&
                Math.abs(travel) > tuning.flickDistance &&
                Math.sign(speed) === Math.sign(travel);
            const dragged = Math.abs(travel) > pitch * tuning.commitRatio;

            let target = base;
            if (flick || dragged) target = base + (travel > 0 ? 1 : -1);
            target = clamp(target, 0, stops.length - 1);

            settleOn(stops[target]);
        };

        const updateOverflowState = () => {
            const overflows = el.scrollWidth > el.clientWidth;
            if (overflows) {
                el.style.cursor = "grab";
                el.style.touchAction = snap ? "pan-y" : "pan-x pan-y";
                el.addEventListener("mousedown", handleMouseDown);
                el.addEventListener("dragstart", handleDragStart);
                el.addEventListener("touchstart", handleTouchStart, { passive: true });
                el.addEventListener("touchmove", handleTouchMove, { passive: true });
                el.addEventListener("touchend", handleTouchEnd, { passive: true });
                el.addEventListener("touchcancel", handleTouchEnd, { passive: true });
                window.addEventListener("mousemove", handleMouseMove);
                window.addEventListener("mouseup", handleMouseUp);
            } else {
                el.style.cursor = "";
                el.style.touchAction = "";
                el.removeEventListener("mousedown", handleMouseDown);
                el.removeEventListener("dragstart", handleDragStart);
                el.removeEventListener("touchstart", handleTouchStart);
                el.removeEventListener("touchmove", handleTouchMove);
                el.removeEventListener("touchend", handleTouchEnd);
                el.removeEventListener("touchcancel", handleTouchEnd);
                window.removeEventListener("mousemove", handleMouseMove);
                window.removeEventListener("mouseup", handleMouseUp);
            }
        };

        window.addEventListener("blur", handleMouseUp);
        document.addEventListener("visibilitychange", handleHide);

        updateOverflowState();
        const observer = new ResizeObserver(updateOverflowState);
        observer.observe(el);

        return () => {
            observer.disconnect();
            clearTimeout(restoreTimer);
            window.removeEventListener("blur", handleMouseUp);
            document.removeEventListener("visibilitychange", handleHide);
            el.removeEventListener("mousedown", handleMouseDown);
            el.removeEventListener("dragstart", handleDragStart);
            el.removeEventListener("touchstart", handleTouchStart);
            el.removeEventListener("touchmove", handleTouchMove);
            el.removeEventListener("touchend", handleTouchEnd);
            el.removeEventListener("touchcancel", handleTouchEnd);
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [ref, snap]);
}
