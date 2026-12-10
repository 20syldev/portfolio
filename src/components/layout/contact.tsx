"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ContactDialog } from "@/components/dialogs/contact";
import { usePath } from "@/i18n/provider";

/**
 * Contact dialog that opens by itself over the home page.
 * Closing it goes back to the home page of the language, and the close button takes the focus
 * first.
 *
 * @returns The rendered contact dialog
 */
export function Contact() {
    const router = useRouter();
    const path = usePath();
    const [open, setOpen] = useState(true);

    return (
        <ContactDialog
            open={open}
            autoFocusClose
            onOpenChange={(value) => {
                setOpen(value);
                if (!value) router.push(path("home"));
            }}
        />
    );
}
