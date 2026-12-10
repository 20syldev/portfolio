import { Funnel_Display, Funnel_Sans } from "next/font/google";

const display = Funnel_Display({
    variable: "--font-funnel-display",
    subsets: ["latin"],
    weight: ["600", "700", "800"],
});
const sans = Funnel_Sans({
    variable: "--font-funnel-sans",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

/**
 * Class names that expose the CV font variables.
 * The fonts load here and not in the root layout, so only the CV pages preload them.
 */
export const cvFonts = `${display.variable} ${sans.variable}`;
