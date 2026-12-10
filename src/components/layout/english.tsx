"use client";

import type { ReactNode } from "react";

import { translatedProjects } from "@/data/translated";
import { ProjectsContext } from "@/hooks/projects";

/**
 * Gives the projects with their English text to the client components below it.
 * It is the only client module that reads the English data, and only the English layout renders
 * it, so that data stays out of the bundles of the French pages.
 *
 * @param props - Component props
 * @param props.children - Subtree that reads the projects
 * @returns The subtree wrapped in the provider
 */
export function EnglishProjects({ children }: { children: ReactNode }) {
    return (
        <ProjectsContext.Provider value={translatedProjects}>{children}</ProjectsContext.Provider>
    );
}
