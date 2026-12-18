import {
    Eye,
    Keyboard,
    Languages,
    MousePointer2,
    Palette,
    Search,
    Sparkles,
    Type,
} from "lucide-react";

export type ShortcutConfig = {
    id: "cursor" | "font" | "theme" | "language" | "motion" | "xray" | "shortcuts" | "command";
    keys: string[];
    icon: React.ComponentType<{ className?: string }>;
};

export const shortcuts: ShortcutConfig[] = [
    { id: "cursor", keys: ["Alt", "C"], icon: MousePointer2 },
    { id: "font", keys: ["Alt", "P"], icon: Type },
    { id: "theme", keys: ["Alt", "T"], icon: Palette },
    { id: "language", keys: ["Alt", "L"], icon: Languages },
    { id: "motion", keys: ["Alt", "M"], icon: Sparkles },
    { id: "xray", keys: ["Alt", "X"], icon: Eye },
    { id: "shortcuts", keys: ["Alt", "/"], icon: Keyboard },
    { id: "command", keys: ["Ctrl", "K"], icon: Search },
];

/**
 * Format keys array into display string, e.g. ["Alt", "C"] -> "Alt + C"
 */
export function formatShortcut(keys: string[]): string {
    return keys.join(" + ");
}

/**
 * Find a shortcut config by id.
 */
export function getShortcut(id: string): ShortcutConfig | undefined {
    return shortcuts.find((s) => s.id === id);
}
