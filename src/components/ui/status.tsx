import { Construction, RefreshCw, Sparkles, Wrench } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { type ProjectStatus } from "@/hooks/status";
import { useT } from "@/i18n/provider";

export type { ProjectStatus };

interface StatusBadgeProps {
    status: ProjectStatus;
    github?: string;
    npm?: string;
    name?: string;
    variant?: "absolute" | "inline";
}

const icons = {
    new: Sparkles,
    patched: Wrench,
    updated: RefreshCw,
    wip: Construction,
};

/**
 * Displays a colored badge indicating the project status (new, patched, updated, wip).
 *
 * @param props - Component props
 * @param props.status - Project status to display
 * @param props.github - Optional GitHub URL for linking the badge to the latest release
 * @param props.npm - Optional npm URL, preferred over the GitHub one for the link
 * @param props.name - Optional project name, added to the accessible name of the link
 * @param props.variant - Display variant: "absolute" for overlay positioning, "inline" for flow (default: "absolute")
 * @returns The rendered status badge, or null if no status
 */
export function StatusBadge({ status, github, npm, name, variant = "absolute" }: StatusBadgeProps) {
    const t = useT("projects");
    if (!status) return null;

    const Icon = icons[status];
    const label = t(`status.${status}`);
    const href = npm ?? (github ? `${github}/releases/latest` : undefined);

    const badge = (
        <Badge data-status={status} className="gap-2 text-xs h-5 border-0">
            <Icon className="h-3 w-3" />
            {label}
        </Badge>
    );

    const linked = href ? (
        <a
            href={href}
            aria-label={name ? t("status.link", { status: label, name }) : undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex"
            onClick={(e) => e.stopPropagation()}
        >
            {badge}
        </a>
    ) : (
        badge
    );

    if (variant === "inline") return linked;
    return <div className="absolute right-2 -top-[13px]">{linked}</div>;
}
