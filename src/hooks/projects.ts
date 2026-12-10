"use client";

import { createContext, useContext } from "react";

import { type Project, projects } from "@/data/projects";

export const ProjectsContext = createContext<Project[]>(projects);

/**
 * Reads the projects in the language of the page: the French ones, unless the English layout
 * provides its own.
 *
 * @returns The projects, in their curated order
 */
export function useProjects(): Project[] {
    return useContext(ProjectsContext);
}
