import type { Namespace } from "./catalog";

// Messages that every page reads: the header, the footer, the palette and the dialogs it opens
export const siteNamespaces: Namespace[] = [
    "common",
    "contact",
    "dialogs",
    "footer",
    "nav",
    "palette",
    "profile",
];

// Messages of the home page and of its two other tabs
export const homeNamespaces: Namespace[] = ["hero", "home", "parcours", "repositories"];
