"use client";

import { createContext, useContext } from "react";

import { type Veille, veilles } from "@/data/veille";

export const VeillesContext = createContext<Veille[]>(veilles);

/**
 * Reads the veilles in the language of the page: the French ones, unless the English layout
 * provides its own.
 *
 * @returns The veilles, in their curated order
 */
export function useVeilles(): Veille[] {
    return useContext(VeillesContext);
}
