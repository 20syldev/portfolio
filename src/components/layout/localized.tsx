"use client";

import type { ReactNode } from "react";

import { useLocale } from "@/i18n/provider";

interface LocalizedProps {
    fr: ReactNode;
    en: ReactNode;
}

/**
 * Picks the French or the English version of a page from the language of the messages above it.
 * Both versions are written on the server, because the language of a missing address is only
 * known in the browser.
 *
 * @param props - Component props
 * @param props.fr - Version shown for the French addresses
 * @param props.en - Version shown under /en
 * @returns The version that matches the language
 */
export function Localized({ fr, en }: LocalizedProps) {
    return useLocale() === "en" ? en : fr;
}
