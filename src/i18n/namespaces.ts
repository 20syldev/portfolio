import type { Namespace } from "./catalog";

// Messages that every page reads: the header, the footer, the palette and the dialogs it opens,
// which include the contact dialog and the training it shows
export const siteNamespaces: Namespace[] = [
    "common",
    "contact",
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
