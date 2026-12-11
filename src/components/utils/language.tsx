"use client";

import * as React from "react";

import { Notification } from "@/components/ui/notification";
import { redirectKey, rememberLocale } from "@/i18n/choice";
import { useT } from "@/i18n/provider";
import { path } from "@/i18n/routes";
import { linkStyles } from "@/lib/styles";

/**
 * Tells the visitor whom the browser sent to the English site that the choice was automatic, and
 * offers the way back. It only shows on the visit that follows the redirect, and fades out after a
 * while.
 *
 * @returns A dismissible notification with the link to the French site, or null
 */
export function LanguageNotice() {
    const t = useT("common");
    const [shown, setShown] = React.useState(false);
    const [hiding, setHiding] = React.useState(false);

    React.useEffect(() => {
        try {
            if (!sessionStorage.getItem(redirectKey)) return;
            sessionStorage.removeItem(redirectKey);
        } catch {
            return;
        }
        setShown(true);
        const fade = setTimeout(() => setHiding(true), 12000);
        const remove = setTimeout(() => setShown(false), 12500);
        return () => {
            clearTimeout(fade);
            clearTimeout(remove);
        };
    }, []);

    if (!shown) return null;

    return (
        <Notification isHiding={hiding} onDismiss={() => setShown(false)}>
            {t("language.notice")}{" "}
            <a
                href={path("home", "fr")}
                lang="fr"
                hrefLang="fr"
                className={linkStyles}
                onClick={() => rememberLocale("fr")}
            >
                {t("language.back")}
            </a>
        </Notification>
    );
}
