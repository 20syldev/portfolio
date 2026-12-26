"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useEffect, useState } from "react";

import { CardDialog } from "@/components/dialogs/card";
import { ProjectCard } from "@/components/ui/project";
import { useApi } from "@/hooks/api";
import { useCard } from "@/hooks/card";
import { useProjects } from "@/hooks/projects";
import { useStatus } from "@/hooks/status";
import { usePath, useT } from "@/i18n/provider";
import { sortByStatus } from "@/lib/projects";

// Row stride in pixels (card height) for row calculation
const cardHeight = 124;

// Phone row stride: a 121px card plus the 16px grid gap
const phoneCardHeight = 137;

/**
 * Hook to calculate optimal grid layout based on viewport.
 * Dynamically adjusts columns and rows for any screen size.
 */
function useProjectGrid() {
    const [grid, setGrid] = useState({ cols: 4, rows: 2, count: 8 });

    useEffect(() => {
        const calculate = () => {
            const width = window.innerWidth;
            const height = window.innerHeight;

            // Columns based on viewport width
            let cols: number;
            let headerOffset: number;
            let rowHeight = cardHeight;

            if (width < 640) {
                // Mobile: single column, offset is the measured chrome around the cards
                cols = 1;
                headerOffset = 172;
                rowHeight = phoneCardHeight;
            } else if (width < 1024) {
                // Tablet (sm/md): 2 columns
                cols = 2;
                headerOffset = 260;
            } else {
                // Desktop (lg+): 4 columns
                cols = 4;
                headerOffset = 272;
            }

            // Rows based on available height
            const availableHeight = height - headerOffset;
            let rows = Math.floor(availableHeight / rowHeight);

            // Clamp rows based on layout
            const maxRows = cols === 1 ? 5 : 4;
            const minRows = cols === 1 ? 3 : 2;
            rows = Math.min(maxRows, Math.max(minRows, rows));

            setGrid({ cols, rows, count: cols * rows });
        };

        calculate();
        window.addEventListener("resize", calculate);
        return () => window.removeEventListener("resize", calculate);
    }, []);

    return grid;
}

/**
 * Projects display section.
 * Dynamic grid that adapts columns and rows based on viewport dimensions. The grid stays hidden
 * until the API answers, so the cards fade in once, already sorted by status.
 *
 * @returns The rendered projects grid section
 */
export function Projects() {
    const t = useT("home");
    const path = usePath();
    const { versions, loading } = useApi();
    const getProjectStatus = useStatus();
    const projects = useProjects();
    const { project: selected, open, close } = useCard();
    const { cols, count } = useProjectGrid();

    const getVersion = (projectId: string): string | undefined => {
        if (!versions) return undefined;
        return versions[projectId];
    };

    const previewProjects = (loading ? projects : sortByStatus(projects, getProjectStatus)).slice(
        0,
        count
    );

    return (
        <>
            <div className="flex flex-col px-4 pt-8 pb-chevron">
                <h2 className="text-2xl font-bold text-center mb-3 lg:mb-5">
                    {t("projects.title")}
                </h2>
                <div className="flex flex-1 min-h-0 flex-col items-center justify-center-safe gap-6 pt-3">
                    <div
                        className={`grid w-full max-w-7xl gap-4 px-2 ${loading ? "invisible" : "stagger-children"}`}
                        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
                    >
                        {previewProjects.map((project, index) => (
                            <ProjectCard
                                key={project.id}
                                project={project}
                                onOpen={open}
                                style={{ "--i": index } as CSSProperties}
                            />
                        ))}
                    </div>
                    <Link
                        href={path("projects")}
                        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                        {t("projects.all")}
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>

            <CardDialog
                project={selected}
                version={selected ? getVersion(selected.id) : undefined}
                status={selected ? getProjectStatus(selected.id) : null}
                onOpenChange={close}
            />
        </>
    );
}
