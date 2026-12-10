import { Frame } from "@/components/cv/frame";
import { cvTitle } from "@/components/cv/meta";
import { Sheet } from "@/components/cv/sheet";
import { cvPdf } from "@/data/cv";
import type { Locale } from "@/i18n/config";
import { Messages } from "@/i18n/messages";

/**
 * CV page of a language: the bento sheet rendered on the server, inside the site frame.
 * The same page is printed to the PDF of its language by scripts/cv.ts.
 *
 * @param props - Component props
 * @param props.locale - Language of the page
 * @returns The rendered CV page with the messages it reads
 */
export function CvView({ locale }: { locale: Locale }) {
    return (
        <Messages locale={locale} namespaces={["cv"]}>
            <Frame pdf={cvPdf[locale]} pdfName={`${cvTitle(locale)}.pdf`}>
                <Sheet locale={locale} />
            </Frame>
        </Messages>
    );
}
