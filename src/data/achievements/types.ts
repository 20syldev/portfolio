/**
 * A certification or badge. Its type is a language-neutral id, its label is read from the
 * achievements messages, and its date is an ISO day (YYYY-MM-DD) written by formatDay.
 */
export interface Certification {
    name: string;
    icon: string;
    url: string;
    level?: "Advanced" | "Intermediate" | "Introductory";
    type?: "course" | "exam" | "workshop" | "event";
    provider: "anthropic" | "google" | "cisco";
    date?: string;
    shape?: "round" | "rectangle";
    counter?: number;
}

export interface CertificationCategory {
    name: string;
    items: Certification[];
}
