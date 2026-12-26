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
 * The tag drops the section named at the end of the address, so an inline script forwards with it
 * while the page is being read, and an effect does the same after a client router arrival.
 *
 * @param props - Redirect props
 * @param props.to - Absolute URL or path of the site to forward to
 * @param props.name - Display name of the target
 * @param props.locale - Language of the notice, French by default
 * @returns The rendered redirection notice
 */
export function Redirect({ to, name, locale = "fr" }: RedirectProps) {
    // A target that names a section of its own keeps it
    const section = !to.includes("#");

    useEffect(() => {
        location.replace(section ? to + location.hash : to);
    }, [to, section]);

    const script = `location.replace(${JSON.stringify(to)}${section ? " + location.hash" : ""})`;

    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-2 px-4 text-center">
            <meta httpEquiv="refresh" content={`0;url=${to}`} />
            <p className="text-muted-foreground">
                {locale === "en" ? `Redirecting to ${name}...` : `Redirection vers ${name}...`}
            </p>
            <a href={to} className="text-primary hover:underline">
                {locale === "en" ? "Continue" : "Continuer"}
            </a>
            <script dangerouslySetInnerHTML={{ __html: script }} />
        </main>
    );
}
