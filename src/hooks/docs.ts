"use client";

import { createContext, useContext } from "react";

import { type Doc, docs } from "@/data/docs";

export const DocsContext = createContext<Doc[]>(docs);

/**
 * Reads the docs in the language of the page: the French ones, unless the English layout
 * provides its own.
 *
 * @returns The docs, sorted by category then by order
 */
export function useDocs(): Doc[] {
    return useContext(DocsContext);
}
