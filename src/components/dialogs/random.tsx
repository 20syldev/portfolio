"use client";

import { Dices, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import type { Doc } from "@/data/docs";
import { useDocs } from "@/hooks/docs";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { getCategoryName } from "@/lib/docs";
import { random } from "@/lib/utils";

/**
 * Pick a random documentation entry that has content.
 *
 * @param docs - The docs to pick from, in the language of the page
 * @param exclude - ID of the doc to exclude (avoids re-picking the current one)
 * @returns A randomly selected doc entry that has content
 */
function pickRandomDoc(docs: Doc[], exclude?: string) {
    const withContent = docs.filter((d) => d.hasContent && d.id !== exclude);
    return random.pick(withContent);
}

/**
 * Button that opens a dialog suggesting a random documentation page.
 * Allows re-rolling for another suggestion or navigating to the selected doc.
 *
 * @returns The rendered random button with dialog
 */
export function RandomButton() {
    const t = useT("dialogs");
    const path = usePath();
    const locale = useLocale();
    const docs = useDocs();
    const [open, setOpen] = useState(false);
    const [doc, setDoc] = useState(() => pickRandomDoc(docs));

    const reroll = useCallback(() => setDoc((prev) => pickRandomDoc(docs, prev.id)), [docs]);

    const handleOpen = useCallback(() => {
        setDoc((prev) => pickRandomDoc(docs, prev.id));
        setOpen(true);
    }, [docs]);

    return (
        <>
            <Button
                variant="ghost"
                size="sm"
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label={t("random.title")}
                onClick={handleOpen}
            >
                <Dices className="h-4 w-4" />
            </Button>
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{t("random.title")}</DialogTitle>
                        <DialogDescription>{t("random.description")}</DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-4">
                        <div data-slot="dialog-panel" className="p-4">
                            <div className="flex items-start justify-between gap-4">
                                <p className="font-medium">{doc.title}</p>
                                <span className="px-2.5 py-0.5 text-xs rounded-full bg-muted text-muted-foreground">
                                    {getCategoryName(doc.category, locale)}
                                </span>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">{doc.description}</p>
                        </div>

                        <div className="flex gap-2">
                            <Button variant="outline" className="flex-1" onClick={reroll}>
                                <Dices className="h-4 w-4 mr-2" />
                                {t("random.again")}
                            </Button>
                            <Button asChild className="flex-1">
                                <Link href={`${path("help")}${doc.category}/${doc.slug}`}>
                                    <ExternalLink className="h-4 w-4 mr-2" />
                                    {t("random.read")}
                                </Link>
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
