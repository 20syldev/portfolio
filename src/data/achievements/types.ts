import type { Phrase } from "@/i18n/phrase";

/**
 * A certification or badge. Its type is a language-neutral id, its label is read from the
 * achievements messages, and its date is an ISO day (YYYY-MM-DD) written by formatDay. Its name and
 * its address are phrases: one string when both languages read them the same, one string per
 * language otherwise (a name Google translated, a link to a page of this site).
 */
export interface Certification {
    name: Phrase;
    icon: string;
    url: Phrase;
    level?: "Advanced" | "Intermediate" | "Introductory";
    type?: "course" | "exam" | "workshop" | "event";
    provider: "anthropic" | "google" | "cisco";
    date?: string;
    shape?: "round" | "rectangle";
    counter?: number;
}

export interface CertificationCategory {
    name: Phrase;
    items: Certification[];
}
