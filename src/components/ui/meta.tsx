import { Archive, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { Project } from "@/data/projects";
import { type ProjectStatus } from "@/hooks/status";
import { useT } from "@/i18n/provider";

type ProjectLike = Pick<Project, "name" | "archived" | "paused" | "github" | "npm">;

interface MetaProps {
    version?: string | null;
    released?: boolean;
    status?: ProjectStatus | null;
    project?: ProjectLike | null;
}

/**
 * Unified component for project metadata badges.
 * Centralizes version, status and project flags with consistent spacing.
 *
 * @param props - Component props
 * @param props.version - Optional version string to display
 * @param props.released - Whether the version is a release, which links the badges to it
 * @param props.status - Optional project status badge
 * @param props.project - Optional project for archived/paused flags
 * @returns The rendered metadata badges
 */
export function Meta({ version, released = false, status, project }: MetaProps) {
    const t = useT("projects");
    const npm = released ? project?.npm : undefined;
    const github = released ? project?.github : undefined;

    return (
        <div className="flex items-center gap-1">
            {version &&
                (npm || github ? (
                    <a
                        href={npm ?? `${github}/releases/latest`}
                        aria-label={t("meta.version", { version, name: project?.name ?? "" })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <Badge variant="outline" className="text-xs h-5">
                            {version}
                        </Badge>
                    </a>
                ) : (
                    <Badge variant="outline" className="text-xs h-5">
                        {version}
                    </Badge>
                ))}
            <StatusBadge
                status={status ?? null}
                github={github}
                npm={npm}
                name={project?.name}
                variant="inline"
            />
            <MetaBadges project={project} />
        </div>
    );
}

interface MetaBadgesProps {
    project: ProjectLike | null | undefined;
    variant?: "full" | "compact";
}

/**
 * Renders status badges for archived/paused projects.
 * - full: Badge with icon and text (for headers/dialogs)
 * - compact: Icon-only badge with tooltip (for grid cards)
 *
 * @param props - Component props
 * @param props.project - Project with archived/paused flags
 * @param props.variant - Display mode: "full" or "compact" (default: "full")
 * @returns The rendered badges, or null if project has no flags
 */
export function MetaBadges({ project, variant = "full" }: MetaBadgesProps) {
    const t = useT("projects");
    if (!project?.archived && !project?.paused) return null;

    const { archived, paused } = project;

    if (variant === "compact") {
        return (
            <div className="flex items-center gap-2">
                {archived && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Badge variant="secondary" className="text-xs">
                                <Archive className="h-3 w-3" />
                            </Badge>
                        </TooltipTrigger>
                        <TooltipContent>{t("meta.archived.tooltip")}</TooltipContent>
                    </Tooltip>
                )}
                {paused && (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Badge data-status="paused" className="text-xs bg-amber-500/10">
                                <Clock className="h-3 w-3" />
                            </Badge>
                        </TooltipTrigger>
                        <TooltipContent>{t("meta.paused.tooltip")}</TooltipContent>
                    </Tooltip>
                )}
            </div>
        );
    }

    return (
        <>
            {archived && (
                <Badge variant="secondary" className="text-xs gap-1">
                    <Archive className="h-2.5 w-2.5" />
                    {t("meta.archived")}
                </Badge>
            )}
            {paused && (
                <Badge
                    variant="secondary"
                    data-status="paused"
                    className="text-xs bg-amber-500/10 gap-1"
                >
                    <Clock className="h-2.5 w-2.5" />
                    {t("meta.paused")}
                </Badge>
            )}
        </>
    );
}
