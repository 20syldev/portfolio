"use client";

import type { ReactNode } from "react";

import { translatedProjects, translatedVeilles } from "@/data/translated";
import { ProjectsContext } from "@/hooks/projects";
import { VeillesContext } from "@/hooks/veille";

/**
 * Gives the projects and the veilles with their English text to the client components below it.
 * It is the only client module that reads the English data, and only the English layout renders
 * it, so that data stays out of the bundles of the French pages.
 *
 * @param props - Component props
 * @param props.children - Subtree that reads the projects and the veilles
 * @returns The subtree wrapped in the providers
 */
export function EnglishData({ children }: { children: ReactNode }) {
    return (
        <ProjectsContext.Provider value={translatedProjects}>
            <VeillesContext.Provider value={translatedVeilles}>{children}</VeillesContext.Provider>
        </ProjectsContext.Provider>
    );
}
