"use client";

import { useEffect } from "react";

import type { Locale } from "@/i18n/config";

interface RedirectProps {
    to: string;
    name: string;
    locale?: Locale;
}

/**
 * Page body of a redirection. The static HTML carries a meta refresh with no delay, which robots
 * and visitors without scripts follow, and a visible link for the case where it is not followed.
 * A script forwards visitors who arrive through the client router, where the tag is not read.
 *
 * @param props - Redirect props
 * @param props.to - Absolute URL or path of the site to forward to
 * @param props.name - Display name of the target
 * @param props.locale - Language of the notice, French by default
 * @returns The rendered redirection notice
 */
export function Redirect({ to, name, locale = "fr" }: RedirectProps) {
    useEffect(() => {
        location.replace(to);
    }, [to]);

    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-2 px-4 text-center">
            <meta httpEquiv="refresh" content={`0;url=${to}`} />
            <p className="text-muted-foreground">
                {locale === "en" ? `Redirecting to ${name}...` : `Redirection vers ${name}...`}
            </p>
            <a href={to} className="text-primary hover:underline">
                {locale === "en" ? "Continue" : "Continuer"}
            </a>
        </main>
    );
}
