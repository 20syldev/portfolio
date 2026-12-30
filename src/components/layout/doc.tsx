"use client";

import { Documentation } from "@/components/detail/documentation";
import { Badge } from "@/components/ui/badge";
import { Links } from "@/components/ui/links";
import { Meta } from "@/components/ui/meta";
import { Skeleton } from "@/components/ui/skeleton";
import type { ContentImage, Project } from "@/data/projects";
import { useApi } from "@/hooks/api";
import { useStatus } from "@/hooks/status";

interface DocProps {
    project: Project;
    content: string;
    images: ContentImage[];
}

/**
 * Full-page project documentation layout with header, sidebar navigation and markdown content.
 *
 * @param props - Component props
 * @param props.project - Project data
 * @param props.content - Markdown content to render
 * @param props.images - Images placed in the content, resolved at build time
 * @returns The rendered documentation page
 */
export function Doc({ project, content, images }: DocProps) {
    const { versions, released, loading } = useApi();
    const getProjectStatus = useStatus();
    const version = versions?.[project.id];

    const header = (
        <>
            <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold">{project.name}</h1>
                        {loading && <Skeleton className="h-5 w-10" />}
                        <Meta
                            version={version}
                            released={released[project.id]}
                            status={getProjectStatus(project.id)}
                            project={project}
                        />
                    </div>
                    <p className="text-muted-foreground">{project.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                                {tag}
                            </Badge>
                        ))}
                    </div>
                </div>
                <Links project={project} className="hidden sm:flex flex-wrap gap-2" />
            </div>
            {/* Mobile links */}
            <Links project={project} className="flex sm:hidden flex-wrap gap-2 mt-4" />
        </>
    );

    return <Documentation header={header} content={content} images={images} />;
}
