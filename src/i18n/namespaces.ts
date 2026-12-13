import type { Namespace } from "./catalog";

/**
 * Messages that every page reads.
 * They are the header, the footer, the palette and the dialogs it opens, which include the contact
 * dialog and the training it shows, and the labels of the documentation pages (project pages,
 * help, tech watch).
 */
export const siteNamespaces: Namespace[] = [
    "common",
    "contact",
    "detail",
    "dialogs",
    "footer",
    "nav",
    "palette",
    "parcours",
    "profile",
    "projects",
];

// Messages of the home page and of its two other tabs
export const homeNamespaces: Namespace[] = ["achievements", "hero", "home", "repositories"];
