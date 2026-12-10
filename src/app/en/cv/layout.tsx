import { cvFonts } from "@/components/cv/fonts";
import { cvMetadata } from "@/components/cv/meta";

export const metadata = cvMetadata("en");

/**
 * Layout for the English CV section providing page metadata and the CV fonts.
 *
 * @param props - Layout props
 * @param props.children - Page content
 * @returns The page content inside the wrapper that exposes the font variables
 */
export default function CvLayout({ children }: { children: React.ReactNode }) {
    return <div className={cvFonts}>{children}</div>;
}
