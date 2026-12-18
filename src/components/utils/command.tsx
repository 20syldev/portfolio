"use client";

import { Search } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";

import { LazyContactDialog, LazyShortcutsDialog, preloadDialogs } from "@/components/dialogs/lazy";
import { Button } from "@/components/ui/button";
import { useCursor } from "@/components/utils/cursor";
import { useFont } from "@/components/utils/font";
import { useMotion } from "@/components/utils/motion";
import { useXray } from "@/components/utils/xray";
import { useOnce } from "@/hooks/once";
import { useLocale, useT } from "@/i18n/provider";
import { switchLanguage } from "@/lib/language";

const loadPalette = () => import("@/components/utils/palette").then((m) => m.Palette);

const Palette = dynamic(loadPalette, { ssr: false });

/**
 * Context for sharing command dialog state
 */
const CommandContext = React.createContext<{
    open: boolean;
    setOpen: (open: boolean | ((prev: boolean) => boolean)) => void;
    query: string;
    setQuery: (query: string) => void;
} | null>(null);

/**
 * Hook to access command dialog state
 */
export function useCommand() {
    const context = React.useContext(CommandContext);
    if (!context) {
        throw new Error("useCommand must be used within a CommandProvider");
    }
    return context;
}

/**
 * Provider for command dialog state, with the text the palette opens on
 */
export function CommandProvider({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");

    const setOpenWrapper = React.useCallback((value: boolean | ((prev: boolean) => boolean)) => {
        if (typeof value === "function") {
            setOpen(value);
        } else {
            setOpen(value);
        }
    }, []);

    return (
        <CommandContext.Provider value={{ open, setOpen: setOpenWrapper, query, setQuery }}>
            {children}
        </CommandContext.Provider>
    );
}

/**
 * Search button that opens the command dialog.
 * Starts fetching the palette on hover or focus so it is ready by the time of the click.
 *
 * @returns The rendered search button
 */
export function SearchButton() {
    const t = useT("palette");
    const { setOpen } = useCommand();

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(true)}
            onPointerEnter={loadPalette}
            onFocus={loadPalette}
            aria-label={t("search")}
            className="h-9 w-9"
        >
            <Search className="h-4 w-4" />
        </Button>
    );
}

/**
 * Global keyboard shortcuts and dialogs of the command palette.
 * Stays in the initial bundle for the shortcuts; the palette and the dialogs load on first use,
 * or in advance at the first touch, key press or wheel turn so the first opening does not wait:
 * the palette is even mounted closed by then, so its first opening is no longer a first mount.
 *
 * @returns The rendered shortcut listener and lazy dialogs
 */
export function CommandMenu() {
    const { open, setOpen } = useCommand();
    const [contactOpen, setContactOpen] = React.useState(false);
    const [shortcutsOpen, setShortcutsOpen] = React.useState(false);
    const { resolvedTheme, setTheme } = useTheme();
    const { enabled: cursorEnabled, setEnabled: setCursorEnabled } = useCursor();
    const { dialogOpen: fontDialogOpen, setDialogOpen: setFontDialogOpen } = useFont();
    const { enabled: motionEnabled, setEnabled: setMotionEnabled } = useMotion();
    const { enabled: xrayEnabled, setEnabled: setXrayEnabled } = useXray();
    const pathname = usePathname();
    const locale = useLocale();
    const [warmed, setWarmed] = React.useState(false);
    const paletteLoaded = useOnce(open || warmed);

    const toggleTheme = React.useCallback(
        () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
        [resolvedTheme, setTheme]
    );

    React.useEffect(() => {
        const events = ["pointerdown", "keydown", "wheel"] as const;
        const warm = () => {
            events.forEach((name) => removeEventListener(name, warm));
            void loadPalette();
            preloadDialogs();
            setWarmed(true);
        };
        events.forEach((name) => addEventListener(name, warm, { passive: true }));
        return () => events.forEach((name) => removeEventListener(name, warm));
    }, []);

    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((prevOpen) => !prevOpen);
                return;
            }
            if (e.altKey) {
                switch (e.key) {
                    case "/":
                    case ":":
                        e.preventDefault();
                        setShortcutsOpen((prev) => !prev);
                        break;
                    case "c":
                        e.preventDefault();
                        setCursorEnabled(!cursorEnabled);
                        break;
                    case "p":
                        e.preventDefault();
                        setFontDialogOpen(!fontDialogOpen);
                        break;
                    case "t":
                        e.preventDefault();
                        toggleTheme();
                        break;
                    case "l":
                        e.preventDefault();
                        if (!e.repeat) void switchLanguage(pathname, locale);
                        break;
                    case "m":
                        e.preventDefault();
                        setMotionEnabled(!motionEnabled);
                        break;
                    case "x":
                        e.preventDefault();
                        setXrayEnabled(!xrayEnabled);
                        break;
                }
            }
        };

        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, [
        setOpen,
        cursorEnabled,
        setCursorEnabled,
        fontDialogOpen,
        setFontDialogOpen,
        motionEnabled,
        setMotionEnabled,
        toggleTheme,
        pathname,
        locale,
        xrayEnabled,
        setXrayEnabled,
    ]);

    return (
        <>
            {paletteLoaded && (
                <Palette
                    onContact={() => setContactOpen(true)}
                    onShortcuts={() => setShortcutsOpen(true)}
                />
            )}
            <LazyContactDialog open={contactOpen} onOpenChange={setContactOpen} />
            <LazyShortcutsDialog
                open={shortcutsOpen}
                onOpenChange={setShortcutsOpen}
                actions={{
                    cursor: () => setCursorEnabled(!cursorEnabled),
                    font: () => setFontDialogOpen(true),
                    theme: toggleTheme,
                    language: () => void switchLanguage(pathname, locale),
                    motion: () => setMotionEnabled(!motionEnabled),
                    xray: () => setXrayEnabled(!xrayEnabled),
                    command: () => setOpen(true),
                }}
            />
        </>
    );
}
