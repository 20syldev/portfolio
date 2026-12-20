import { BookCheck, Box, Boxes, ExternalLink, Github, Newspaper, Package } from "lucide-react";
import Link from "next/link";
import React from "react";

import { Button } from "@/components/ui/button";
import type { Project } from "@/data/projects";
import { usePath, useT } from "@/i18n/provider";

interface LinksProps {
    project: Project;
    className?: string;
    extra?: React.ReactNode;
}

/**
 * Renders external link buttons (GitHub, Demo, Article, NPM, crates.io, Launchpad, Guide complet) for a project.
 *
 * @param props - Component props
 * @param props.project - Project with optional github, demo, article, npm, crates, launchpad and docs fields
 * @param props.className - Optional wrapper class
 * @param props.extra - Optional extra button(s) appended after the project links
 * @returns The rendered link buttons
 */
export function Links({ project, className, extra }: LinksProps) {
    const t = useT("projects");
    const path = usePath();

    return (
        <div className={className ?? "flex flex-wrap gap-2"}>
            {project.github && (
                <Button asChild size="sm" variant="outline">
                    <a href={project.github} target="_blank" rel="noopener noreferrer">
                        <Github className="mr-2 h-4 w-4" />
                        GitHub
                    </a>
                </Button>
            )}
            {project.demo && (
                <Button asChild size="sm" variant="default">
                    <a href={project.demo} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        {t("links.demo")}
                    </a>
                </Button>
            )}
            {project.article && (
                <Button asChild size="sm" variant="outline">
                    <a href={project.article} target="_blank" rel="noopener noreferrer">
                        <Newspaper className="mr-2 h-4 w-4" />
                        {t("links.article")}
                    </a>
                </Button>
            )}
            {project.npm && (
                <Button asChild size="sm" variant="outline">
                    <a href={project.npm} target="_blank" rel="noopener noreferrer">
                        <Package className="mr-2 h-4 w-4" />
                        NPM
                    </a>
                </Button>
            )}
            {project.crates && (
                <Button asChild size="sm" variant="outline">
                    <a href={project.crates} target="_blank" rel="noopener noreferrer">
                        <Boxes className="mr-2 h-4 w-4" />
                        crates.io
                    </a>
                </Button>
            )}
            {project.launchpad && (
                <Button asChild size="sm" variant="outline">
                    <a href={project.launchpad} target="_blank" rel="noopener noreferrer">
                        <Box className="mr-2 h-4 w-4" />
                        Launchpad
                    </a>
                </Button>
            )}
            {project.docs && (
                <Button asChild size="sm" variant="default">
                    <Link href={`${path("help")}${project.docs}`}>
                        <BookCheck className="mr-2 h-4 w-4" />
                        {t("links.docs")}
                    </Link>
                </Button>
            )}
            {extra}
        </div>
    );
}
