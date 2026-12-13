"use client";

import { useState } from "react";

import { ContactDialog } from "@/components/dialogs/contact";
import { usePath } from "@/i18n/provider";

/**
 * Contact dialog that opens by itself over the home page.
 * Closing it puts the address of the home page in place of its own, without a navigation: the
 * home page under the dialog stays mounted, where a route change would mount it again and look
 * like a reload. The close button takes the focus first.
 *
 * @returns The rendered contact dialog
 */
export function Contact() {
    const path = usePath();
    const [open, setOpen] = useState(true);

    return (
        <ContactDialog
            open={open}
            autoFocusClose
            onOpenChange={(value) => {
                setOpen(value);
                if (!value) history.replaceState(null, "", path("home"));
            }}
        />
    );
}
