import type { Metadata } from "next";

// Icons and manifest of the site, which both languages share
export const icons: Metadata["icons"] = {
    icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
};

export const manifest = "/site.webmanifest";
