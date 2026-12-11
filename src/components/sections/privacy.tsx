"use client";

import { Scale } from "lucide-react";

import { ContactLink } from "@/components/dialogs/contact";
import { Notice, rich, type Tags } from "@/components/sections/notice";
import { profile } from "@/data/profile";
import { useT } from "@/i18n/provider";

/**
 * Renders an external link of the privacy policy, which opens in a new tab.
 *
 * @param href - Address of the link
 * @param className - Classes of the link
 * @param text - Text of the link
 * @returns The rendered link
 */
function external(href: string, className: string, text: string) {
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {text}
        </a>
    );
}

const underline = "underline hover:text-foreground transition-colors";
const code = "text-xs bg-muted px-1 py-0.5 rounded";

const tags: Tags = {
    contact: (text) => <ContactLink>{text}</ContactLink>,
    bold: (text) => <strong className="text-foreground">{text}</strong>,
    api: (text) => (
        <code className={code}>
            {external("https://api.sylvain.sh", "hover:text-foreground transition-colors", text)}
        </code>
    ),
    alias: (text) => <code className={code}>{text}</code>,
    render: (text) => external("https://render.com", underline, text),
    policy: (text) =>
        external(
            "https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement",
            underline,
            text
        ),
};

/**
 * Privacy policy page, shared by both languages through the messages provider.
 *
 * @returns The rendered privacy policy page
 */
export function Privacy() {
    const t = useT("privacy");

    return (
        <Notice
            back={t("back")}
            other={t("other")}
            otherRoute="legal"
            icon={<Scale className="h-4 w-4" />}
            title={t("title")}
        >
            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("data.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("data.text")}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("storage.title")}</h2>
                <p className="text-sm text-muted-foreground">{rich(t("storage.text"), tags)}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("third.title")}</h2>
                <div className="text-sm text-muted-foreground space-y-2">
                    <p>{rich(t("third.fonts"), tags)}</p>
                    <p>{rich(t("third.api"), tags)}</p>
                </div>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("hosting.title")}</h2>
                <p className="text-sm text-muted-foreground">{rich(t("hosting.text"), tags)}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("links.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("links.text")}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("analytics.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("analytics.text")}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("rights.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("rights.text")}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("contact.title")}</h2>
                <p className="text-sm text-muted-foreground">
                    {rich(t("contact.text", { email: profile.links.email }), tags)}
                </p>
            </section>
        </Notice>
    );
}
