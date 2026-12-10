"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { Project } from "@/data/projects";
import { useProjects } from "@/hooks/projects";
import type { Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/provider";
import { navigation } from "@/lib/nav";

// Instance that opened the card shown by the URL, among the lists mounted on a page
let owner: symbol | null = null;

/**
 * Reads the title of the tab shown at the current URL.
 *
 * @param locale - Language of the page
 * @returns The title, or null if the URL is not the one of a tab
 */
function tabTitle(locale: Locale): string | null {
    const { urls, titles } = navigation[locale];
    const path = location.pathname.replace(/\/$/, "");
    const index = urls.findIndex((url) => url.replace(/\/$/, "") === path);
    return index === -1 ? null : titles[index];
}

/**
 * Builds the shareable URL of a project card.
 *
 * @param id - The unique project identifier
 * @param locale - Language of the page, which the card address keeps
 * @returns The card pathname
 */
function cardPath(id: string, locale: Locale): string {
    return locale === "en" ? `/en/card/${id}/` : `/card/${id}/`;
}

/**
 * Extracts the project identifier out of a pathname.
 *
 * @param path - The pathname to read
 * @returns The project identifier, or null if the path is not a card URL
 */
function cardId(path: string): string | null {
    return path.match(/^(?:\/en)?\/card\/([^/]+)\/?$/)?.[1] ?? null;
}

/**
 * Keeps the opened project card in sync with the browser URL.
 * Opening a card pushes its shareable /card/<id> URL, closing it restores the
 * previous location, and back/forward navigation reopens or closes the card.
 *
 * When several lists are mounted at once, only the one that opened a card reopens it on forward
 * navigation, while leaving a card URL closes it in every list.
 *
 * @param initialProjectId - Project identifier opened from a /card/<id> URL
 * @returns The opened project with its open and close handlers
 */
export function useCard(initialProjectId?: string) {
    const locale = useLocale();
    const projects = useProjects();
    const [project, setProject] = useState<Project | null>(
        () => projects.find((p) => p.id === initialProjectId) ?? null
    );
    const origin = useRef<{ path: string; title: string } | null>(null);
    const pushed = useRef(false);
    const self = useRef(Symbol());

    const open = useCallback(
        (next: Project) => {
            owner = self.current;
            origin.current = {
                path: location.pathname + location.search + location.hash,
                title: document.title,
            };
            history.pushState(null, "", cardPath(next.id, locale));
            pushed.current = true;
            setProject(next);
        },
        [locale]
    );

    const close = useCallback(() => {
        setProject(null);

        // Drop the entry pushed on open, otherwise leave the shared link behind
        if (pushed.current) {
            pushed.current = false;
            history.back();
        } else if (cardId(location.pathname)) {
            history.replaceState(null, "", navigation[locale].urls[1]);
        }
    }, [locale]);

    // Follow back and forward navigation between a card URL and its origin
    useEffect(() => {
        if (initialProjectId) owner = self.current;

        function sync() {
            const id = cardId(location.pathname);
            if (id && owner !== self.current) return;

            pushed.current = !!id && !!origin.current;
            setProject(projects.find((p) => p.id === id) ?? null);
        }

        addEventListener("popstate", sync);
        return () => removeEventListener("popstate", sync);
    }, [initialProjectId, projects]);

    // Mirror the card metadata in the tab title while it stays open
    useEffect(() => {
        if (!project) return;

        const previous = origin.current?.title ?? navigation[locale].titles[1];
        document.title = `${project.name} - Sylvain L.`;

        return () => {
            document.title = tabTitle(locale) ?? previous;
        };
    }, [project, locale]);

    return { project, open, close };
}
