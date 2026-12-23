"use client";

import { type ReactNode, useEffect } from "react";

import { translatedDocs, translatedProjects, translatedVeilles } from "@/data/translated";
import { DocsContext } from "@/hooks/docs";
import { ProjectsContext } from "@/hooks/projects";
import { VeillesContext } from "@/hooks/veille";
import { rememberEnglishVisit } from "@/i18n/choice";

/**
 * Gives the projects, the veilles and the docs with their English text to the client components
 * below it.
 * It is the only client module that reads the English data, and only the English layout renders
 * it, so that data stays out of the bundles of the French pages. It also notes that the tab has
 * shown the English site.
 *
 * @param props - Component props
 * @param props.children - Subtree that reads the projects, the veilles and the docs
 * @returns The subtree wrapped in the providers
 */
export function EnglishData({ children }: { children: ReactNode }) {
    useEffect(rememberEnglishVisit, []);

    return (
        <ProjectsContext.Provider value={translatedProjects}>
            <VeillesContext.Provider value={translatedVeilles}>
                <DocsContext.Provider value={translatedDocs}>{children}</DocsContext.Provider>
            </VeillesContext.Provider>
        </ProjectsContext.Provider>
    );
}
