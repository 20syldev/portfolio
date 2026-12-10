import type { Metadata } from "next";
import {
    DM_Sans,
    Fira_Code,
    Fredoka,
    Inter,
    Lexend,
    Montserrat,
    Outfit,
    Plus_Jakarta_Sans,
    Poppins,
    Raleway,
} from "next/font/google";
import { preconnect } from "react-dom";

import { ThemeProvider } from "@/components/provider";
import { CommandProvider } from "@/components/utils/command";
import { experience, siteDescription } from "@/data/schema";
import { Messages } from "@/i18n/messages";
import "./globals.css";

const outfit = Outfit({
    variable: "--font-outfit",
    subsets: ["latin"],
    weight: "variable",
});

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
    weight: "variable",
    preload: false,
});

const lexend = Lexend({
    variable: "--font-lexend",
    subsets: ["latin"],
    weight: "variable",
    preload: false,
});

const montserrat = Montserrat({
    variable: "--font-montserrat",
    subsets: ["latin"],
    weight: "variable",
    style: ["normal", "italic"],
    preload: false,
});

const raleway = Raleway({
    variable: "--font-raleway",
    subsets: ["latin"],
    weight: "variable",
    style: ["normal", "italic"],
    preload: false,
});

const dm = DM_Sans({
    variable: "--font-dm",
    subsets: ["latin"],
    weight: "variable",
    style: ["normal", "italic"],
    preload: false,
});

const jakarta = Plus_Jakarta_Sans({
    variable: "--font-jakarta",
    subsets: ["latin"],
    weight: "variable",
    style: ["normal", "italic"],
    preload: false,
});

const poppins = Poppins({
    variable: "--font-poppins",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
    style: ["normal", "italic"],
    preload: false,
});

const fredoka = Fredoka({
    variable: "--font-fredoka",
    subsets: ["latin"],
    weight: "variable",
    preload: false,
});

const fira = Fira_Code({
    variable: "--font-fira-code",
    subsets: ["latin"],
    weight: "variable",
    preload: false,
});

export const metadata: Metadata = {
    metadataBase: new URL("https://sylvain.sh"),
    title: "Sylvain L. - Développeur Full-Stack",
    description: siteDescription,
    keywords: ["développeur", "full-stack", "web", "react", "node.js", "javascript"],
    authors: [{ name: "Sylvain L." }],
    alternates: {
        canonical: "/",
    },
    icons: {
        icon: [
            { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
            { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
        ],
        apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    },
    manifest: "/site.webmanifest",
    openGraph: {
        title: "Sylvain L. - Développeur Full-Stack",
        description: experience,
        url: "https://sylvain.sh",
        siteName: "Sylvain L.",
        locale: "fr_FR",
        type: "website",
        images: [{ url: "/images/card.png" }],
    },
    twitter: {
        card: "summary_large_image",
        title: "Sylvain L. - Développeur Full-Stack",
        description: experience,
        images: ["/images/card.png"],
    },
};

/**
 * Root layout wrapping the entire application with theme provider and fonts.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The rendered root HTML layout
 */
export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    preconnect("https://api.sylvain.sh", { crossOrigin: "anonymous" });

    return (
        <html lang="fr" suppressHydrationWarning>
            <body
                className={`${outfit.variable} ${inter.variable} ${lexend.variable} ${montserrat.variable} ${raleway.variable} ${dm.variable} ${jakarta.variable} ${poppins.variable} ${fredoka.variable} ${fira.variable} font-sans antialiased`}
                suppressHydrationWarning
            >
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <CommandProvider>
                        <Messages locale="fr" namespaces={["footer"]}>
                            {children}
                        </Messages>
                    </CommandProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
