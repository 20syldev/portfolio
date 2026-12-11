"use client";

import { Dot, Github, Linkedin, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as React from "react";

import { LazyContactDialog } from "@/components/dialogs/lazy";
import { Button } from "@/components/ui/button";
import { profile } from "@/data/profile";
import { rememberLocale } from "@/i18n/choice";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { localize } from "@/i18n/routes";

/**
 * Site footer.
 * Displays copyright and social media links.
 *
 * @example
 * // To keep the footer at the bottom of the page:
 * <div className="flex flex-col h-dvh overflow-y-auto scrollbar-none">
 *     <Nav />
 *     <main className="flex-1 container mx-auto px-4 pt-page pb-12">
 *       {content}
 *     </main>
 *     <Footer />
 * </div>
 *
 * @returns The rendered footer
 */
export function Footer() {
    const t = useT("footer");
    const path = usePath();
    const locale = useLocale();
    const pathname = usePathname();
    const other = locale === "fr" ? "en" : "fr";
    const currentYear = new Date().getFullYear();
    const [contactOpen, setContactOpen] = React.useState(false);

    return (
        <footer className="mt-8 border-t py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] bg-background">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                    <div className="flex flex-col items-center gap-1 md:items-start">
                        <p className="text-sm text-muted-foreground">
                            &copy; {currentYear}
                            <Link
                                href={path("home")}
                                className="transition-colors hover:text-foreground ml-1"
                            >
                                sylvain.sh
                            </Link>
                            . {t("rights")}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            <Link
                                href={path("legal")}
                                className="transition-colors hover:text-foreground"
                            >
                                {t("legal")}
                            </Link>
                            <Dot className="h-3 w-3 text-muted-foreground inline" />
                            <Link
                                href={path("privacy")}
                                className="transition-colors hover:text-foreground"
                            >
                                {t("privacy")}
                            </Link>
                            <Dot className="h-3 w-3 text-muted-foreground inline" />
                            <a
                                href="https://status.sylvain.sh"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="transition-colors hover:text-foreground"
                            >
                                {t("status")}
                            </a>
                            <Dot className="h-3 w-3 text-muted-foreground inline" />
                            <a
                                href={localize(pathname, other)}
                                onClick={() => rememberLocale(other)}
                                lang={other}
                                hrefLang={other}
                                title={t("languageTitle")}
                                className="transition-colors hover:text-foreground"
                            >
                                {t("language")}
                            </a>
                        </p>
                    </div>
                    <div className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <a
                                href={profile.links.github}
                                aria-label={t("github")}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Github className="h-5 w-5" />
                            </a>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <a
                                href={profile.links.linkedin}
                                aria-label="LinkedIn"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Linkedin className="h-5 w-5" />
                            </a>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setContactOpen(true)}
                            aria-label={t("contact")}
                            className="text-muted-foreground hover:text-foreground"
                        >
                            <UserRound className="h-5 w-5" />
                        </Button>
                    </div>
                </div>
            </div>
            <LazyContactDialog open={contactOpen} onOpenChange={setContactOpen} />
        </footer>
    );
}
