"use client";

import { useT } from "@/i18n/provider";

/**
 * Title and description of the page that serves any missing address.
 * They are part of the page instead of its metadata because the language is only known in the
 * browser: React moves them to the head, and rewrites them once the language is found, which
 * keeps the title from going back to the language written in the HTML.
 *
 * @returns The title and the description, in the language of the messages above
 */
export function MissingMeta() {
    const t = useT("notfound");

    return (
        <>
            <title>{t("metaTitle")}</title>
            <meta name="description" content={t("metaDescription")} />
        </>
    );
}
