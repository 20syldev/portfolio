"use client";

import { ShieldCheck } from "lucide-react";

import { ContactLink } from "@/components/dialogs/contact";
import { Notice, rich, type Tags } from "@/components/sections/notice";
import { profile } from "@/data/profile";
import { useT } from "@/i18n/provider";

/**
 * Renders an external link of the legal notice.
 *
 * @param href - Address of the link
 * @param text - Text of the link
 * @returns The rendered link
 */
function external(href: string, text: string) {
    return (
        <a href={href} className="underline hover:text-foreground transition-colors">
            {text}
        </a>
    );
}

const tags: Tags = {
    contact: (text) => <ContactLink>{text}</ContactLink>,
    site: (text) => external("https://github.com", text),
    support: (text) => external("https://support.github.com", text),
    render: (text) => external("https://render.com", text),
    porkbun: (text) => external("https://porkbun.com", text),
    domain: (text) => external("https://sylvain.sh", text),
};

/**
 * Legal notice page, shared by both languages through the messages provider.
 *
 * @returns The rendered legal notice page
 */
export function Legal() {
    const t = useT("legal");
    const email = { email: profile.links.email };

    return (
        <Notice
            back={t("back")}
            other={t("other")}
            otherRoute="privacy"
            icon={<ShieldCheck className="h-4 w-4" />}
            title={t("title")}
        >
            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("editor.title")}</h2>
                <div className="text-sm text-muted-foreground space-y-1">
                    <p>{t("editor.name")}</p>
                    <p>{t("editor.director")}</p>
                    <p>{rich(t("editor.email", email), tags)}</p>
                </div>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("host.title")}</h2>
                <div className="text-sm text-muted-foreground space-y-1">
                    <p>{t("host.name")}</p>
                    <p>{t("host.postal")}</p>
                    <p>{rich(t("host.address"), tags)}</p>
                    <p>{rich(t("host.contact"), tags)}</p>
                </div>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("api.title")}</h2>
                <div className="text-sm text-muted-foreground space-y-1">
                    <p>{rich(t("api.text"), tags)}</p>
                </div>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("domain.title")}</h2>
                <div className="text-sm text-muted-foreground space-y-1">
                    <p>{rich(t("domain.registrar"), tags)}</p>
                    <p>{rich(t("domain.main"), tags)}</p>
                </div>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("property.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("property.text")}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("liability.title")}</h2>
                <p className="text-sm text-muted-foreground">{t("liability.text")}</p>
            </section>

            <section className="space-y-3">
                <h2 className="text-xl font-semibold">{t("contact.title")}</h2>
                <p className="text-sm text-muted-foreground">
                    {rich(t("contact.text", email), tags)}
                </p>
            </section>
        </Notice>
    );
}
