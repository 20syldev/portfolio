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
import type { ReactNode } from "react";
import { preconnect } from "react-dom";

import { ThemeProvider } from "@/components/provider";
import { CommandProvider } from "@/components/utils/command";
import type { Namespace } from "@/i18n/catalog";
import type { Locale } from "@/i18n/config";
import { Messages } from "@/i18n/messages";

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

interface ShellProps {
    lang: Locale;
    namespaces: Namespace[];
    children: ReactNode;
}

/**
 * Document shell shared by the root layouts of every language and by the global 404 page.
 * It writes the html and body elements, loads the fonts, and wraps the page in the theme, the
 * command palette and the messages of the namespaces it needs.
 *
 * @param props - Shell props
 * @param props.lang - Language of the document
 * @param props.namespaces - Message namespaces the whole site reads
 * @param props.children - Page content
 * @returns The rendered document
 */
export function Shell({ lang, namespaces, children }: ShellProps) {
    preconnect("https://api.sylvain.sh", { crossOrigin: "anonymous" });

    return (
        <html lang={lang} suppressHydrationWarning>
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
                        <Messages locale={lang} namespaces={namespaces}>
                            {children}
                        </Messages>
                    </CommandProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
