"use client";

import { ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import {
    type MouseEvent,
    startTransition,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Cards } from "@/components/sections/cards";
import { Hero } from "@/components/sections/hero";
import { Projects } from "@/components/sections/projects";
import { Technologies } from "@/components/sections/technologies";
import { useNav } from "@/hooks/nav";
import { useScroll } from "@/hooks/scroll";
import { useT } from "@/i18n/provider";

const sections = 4;

const loadRepositories = () =>
    import("@/components/sections/repositories").then((m) => m.Repositories);
const loadParcours = () => import("@/components/sections/parcours").then((m) => m.Parcours);
const Repositories = dynamic(loadRepositories);
const Parcours = dynamic(loadParcours);

/**
 * Tells whether an address is the one of a project card, which opens over the tab it came from.
 *
 * @param path - Pathname to test
 * @returns True for the card addresses of both languages
 */
function isCard(path: string): boolean {
    return /^(\/en)?\/card\//.test(path);
}

/**
 * Determines the active tab index based on the current route path.
 * Maps paths to tab indices for navigation highlighting.
 *
 * @param path - Current pathname from router
 * @param urls - Addresses of the tabs, in the language of the page
 * @returns Tab index (0-based), the first tab for an address that is not a tab
 */
function getTab(path: string, urls: string[]): number {
    const p = path.replace(/\/$/, "");
    return Math.max(
        0,
        urls.findIndex((url) => url.replace(/\/$/, "") === p)
    );
}

/**
 * Keeps the focus where it is on a mouse press, so that the focused page still answers to the
 * keys after a click on a dot or on the chevron.
 *
 * @param e - Mouse press on a control
 */
function keepFocus(e: MouseEvent) {
    e.preventDefault();
}

/**
 * Home page with horizontal tab navigation and vertical section scrolling.
 * Contains Hero, Technologies, Projects, Cards, Projets and Parcours tabs. The Projets and Parcours
 * tabs mount after the first interaction, or at once when the page opens on them. The addresses
 * and titles of the tabs follow the language of the page, as do the anchors of the sections.
 *
 * @returns The rendered home page
 */
export function Home() {
    const pathname = usePathname();
    const mounted = useRef(false);
    const { tabs, urls, titles, anchors } = useNav();
    const t = useT("nav");

    const {
        containerRef,
        tabsRef,
        sectionsRef,
        scrollerRef,
        tabsStyle,
        currentTab,
        currentSection,
        goToTab,
        goToSection,
        syncTab,
    } = useScroll({
        totalTabs: tabs.length,
        sections,
        threshold: 10,
        initialTab: getTab(pathname, urls),
    });

    const [repositoriesReady, setRepositoriesReady] = useState(() => getTab(pathname, urls) === 1);
    useEffect(() => {
        if (repositoriesReady) return;
        if (currentTab > 0) {
            setRepositoriesReady(true);
            return;
        }

        const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart"] as const;
        let cancel = () => {};
        const mount = () => {
            const container = containerRef.current;
            if (
                container?.classList.contains("snap-moving") ||
                container?.hasAttribute("data-scrolling")
            ) {
                const id = setTimeout(mount, 250);
                cancel = () => clearTimeout(id);
                return;
            }
            startTransition(() => setRepositoriesReady(true));
        };
        const start = () => {
            events.forEach((name) => removeEventListener(name, start));
            void loadRepositories();
            if (typeof requestIdleCallback === "function") {
                const id = requestIdleCallback(mount, { timeout: 1500 });
                cancel = () => cancelIdleCallback(id);
            } else {
                const id = setTimeout(mount, 300);
                cancel = () => clearTimeout(id);
            }
        };

        events.forEach((name) => addEventListener(name, start, { passive: true }));
        return () => {
            events.forEach((name) => removeEventListener(name, start));
            cancel();
        };
    }, [currentTab, repositoriesReady, containerRef]);

    const [parcoursReady, setParcoursReady] = useState(() => getTab(pathname, urls) === 2);
    useEffect(() => {
        if (parcoursReady || currentTab < 1) return;

        void loadParcours();
        const id = setTimeout(() => setParcoursReady(true), 800);
        return () => clearTimeout(id);
    }, [currentTab, parcoursReady]);

    useEffect(() => {
        if (!mounted.current) {
            mounted.current = true;
            return;
        }

        const url = urls[currentTab];
        if (location.pathname !== url) history.pushState(null, "", url);

        document.title = titles[currentTab];
    }, [currentTab, titles, urls]);

    useEffect(() => {
        const normalized = pathname.replace(/\/$/, "");
        const index = urls.findIndex((u) => u.replace(/\/$/, "") === normalized);
        if (index !== -1) document.title = titles[index];
    }, [pathname, titles, urls]);

    useEffect(() => {
        const panels = tabsRef.current?.children;
        if (!panels) return;

        Array.from(panels).forEach((panel, index) => {
            (panel as HTMLElement).inert = index !== currentTab;
            (panel as HTMLElement).toggleAttribute("data-away", index !== currentTab);
        });
    }, [currentTab, tabsRef]);

    useEffect(() => {
        if (!mounted.current) return;

        const normalized = pathname.replace(/\/$/, "");
        if (!urls.some((u) => u.replace(/\/$/, "") === normalized)) return;

        syncTab(getTab(pathname, urls));
    }, [pathname, syncTab, urls]);

    useEffect(() => {
        const sync = () => {
            if (isCard(location.pathname)) return;

            syncTab(getTab(location.pathname, urls), true);
        };

        addEventListener("popstate", sync);
        return () => removeEventListener("popstate", sync);
    }, [syncTab, urls]);

    useEffect(() => {
        const scrollToHash = () => {
            const id = location.hash.slice(1);
            if (!id) return;

            const el = document.getElementById(id);
            if (!el) return;

            const rect = el.getBoundingClientRect();
            if (rect.left >= 0 && rect.left < innerWidth) {
                el.scrollIntoView({ behavior: "smooth" });
            }
        };
        setTimeout(scrollToHash, 100);
        addEventListener("hashchange", scrollToHash);
        return () => removeEventListener("hashchange", scrollToHash);
    }, []);

    // Sections go by name and not by element id: a native jump would also shift the pager
    const followAnchor = useCallback(() => {
        const section = anchors.indexOf(location.hash.slice(1)) + 1;
        const home = location.pathname.replace(/\/$/, "") === urls[0].replace(/\/$/, "");
        if (section && home) goToSection(section);
    }, [anchors, urls, goToSection]);

    const visitedRef = useRef<string | null>(null);
    useEffect(() => {
        const from = visitedRef.current;
        visitedRef.current = pathname;

        // A closed card restores the address it was opened from, which asks for no scroll
        if (from && isCard(from)) return;

        // Leaves time for the motion preference to be read and for the smooth scroll to load
        const timer = setTimeout(followAnchor, 100);
        return () => clearTimeout(timer);
    }, [pathname, followAnchor]);

    useEffect(() => {
        const follow = (e: HashChangeEvent) => {
            if (!isCard(new URL(e.oldURL).pathname)) followAnchor();
        };

        addEventListener("hashchange", follow);
        return () => removeEventListener("hashchange", follow);
    }, [followAnchor]);

    const panels = useMemo(
        () => (
            <div ref={tabsRef} role="main" className="snap-tabs" style={tabsStyle}>
                <div ref={scrollerRef} className="snap-tab" tabIndex={-1} data-pages="">
                    <div ref={sectionsRef}>
                        <section className="snap-section relative">
                            <Hero />
                            <button
                                data-chevron=""
                                onClick={() => goToSection(1)}
                                onMouseDown={keepFocus}
                                className="absolute left-1/2 z-10 -translate-x-1/2 animate-float short:hidden"
                                style={{
                                    bottom: "max(1.5rem, env(safe-area-inset-bottom, 1.5rem))",
                                }}
                                aria-label={t("nextSection")}
                            >
                                <ChevronDown className="h-5 w-5 text-foreground" />
                            </button>
                        </section>

                        <section className="snap-section">
                            <Technologies preview />
                        </section>

                        <section className="snap-section">
                            <Projects />
                        </section>

                        <section className="snap-section px-4 pt-8 lg:px-8">
                            <div className="flex flex-1 items-center-safe justify-center">
                                <div className="w-full max-w-6xl xl:max-w-[1400px]">
                                    <Cards />
                                </div>
                            </div>
                            <Footer />
                        </section>
                    </div>
                </div>

                <div className="snap-tab">{repositoriesReady && <Repositories />}</div>

                <div className="snap-tab">
                    {parcoursReady && <Parcours onProjects={() => goToTab(1)} />}
                </div>
            </div>
        ),
        [
            repositoriesReady,
            parcoursReady,
            goToTab,
            goToSection,
            t,
            tabsRef,
            sectionsRef,
            scrollerRef,
            tabsStyle,
        ]
    );

    return (
        <div ref={containerRef} className="snap-container">
            <Nav currentTab={currentTab} tabs={tabs} onTabChange={goToTab} />

            {currentTab === 0 && (
                <div className="fixed right-3 top-1/2 z-50 -translate-y-1/2 hidden sm:flex flex-col gap-4.5">
                    {Array.from({ length: sections }).map((_, index) => (
                        <button
                            key={index}
                            onClick={() => goToSection(index)}
                            onMouseDown={keepFocus}
                            className={`w-2 rounded-full transition-all ${
                                currentSection === index
                                    ? "h-6 bg-primary"
                                    : "h-2 bg-muted-foreground/30"
                            }`}
                            style={{
                                transitionDuration: "0.6s",
                                transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                            }}
                            aria-label={t("section", { number: index + 1 })}
                        />
                    ))}
                </div>
            )}

            {panels}
        </div>
    );
}
