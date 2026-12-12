"use client";

import {
    Award,
    BadgeCheck,
    BookOpen,
    Briefcase,
    ChartBar,
    Construction,
    FileText,
    FileUser,
    FolderOpen,
    GraduationCap,
    Home,
    Keyboard,
    Languages,
    LayoutList,
    Monitor,
    Moon,
    MousePointer2,
    Newspaper,
    RefreshCw,
    Smile,
    Sparkles,
    Sun,
    Trophy,
    Type,
    UserRound,
    Wrench,
    Zap,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import * as React from "react";
import ReactDOM from "react-dom";

import { Badge } from "@/components/ui/badge";
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/components/ui/command";
import { useCommand } from "@/components/utils/command";
import { useCursor } from "@/components/utils/cursor";
import { useFont } from "@/components/utils/font";
import { useMotion } from "@/components/utils/motion";
import { formatShortcut, getShortcut } from "@/data/shortcuts";
import { useDocs } from "@/hooks/docs";
import { useProjects } from "@/hooks/projects";
import { type ProjectStatus, useStatus } from "@/hooks/status";
import { useVeilles } from "@/hooks/veille";
import { rememberLocale } from "@/i18n/choice";
import type { Locale } from "@/i18n/config";
import { useLocale, usePath, useT } from "@/i18n/provider";
import { localize } from "@/i18n/routes";
import { getCategoryName, hasHelpPage } from "@/lib/docs";
import { projectPath, sortByStatus } from "@/lib/projects";
import { cn } from "@/lib/utils";

const statusIcon: Record<Exclude<ProjectStatus, null>, React.ElementType> = {
    new: Sparkles,
    patched: Wrench,
    updated: RefreshCw,
    wip: Construction,
};

type CommandItemConfig = {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    action: () => void;
    value?: string;
    keywords?: string[];
    shortcut?: string;
};

/**
 * Split a message that holds a comma-separated list of search keywords.
 *
 * @param list - Keywords separated by commas
 * @returns The keywords, without the spaces around them
 */
function words(list: string): string[] {
    return list.split(",").map((word) => word.trim());
}

/**
 * Normalize a string for accent-insensitive comparison.
 * Strips diacritics and lowercases.
 */
function normalize(str: string): string {
    return str
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

/**
 * Custom filter for the command palette.
 * Prioritizes exact matches on value (name/title) over keyword matches.
 *
 * @param value - The item value (name/title) to match against
 * @param search - The current search query
 * @param keywords - Optional additional keywords for the item
 * @returns Score between 0 (no match) and 1 (exact match)
 */
function commandFilter(value: string, search: string, keywords?: string[]): number {
    const v = normalize(value);
    const s = normalize(search);

    if (!s) return 1;

    // Exact match on value
    if (v === s) return 1;

    // Value starts with search
    if (v.startsWith(s)) return 0.9;

    // Any word in value starts with search
    const valueWords = v.split(/\s+/);
    if (valueWords.some((word) => word.startsWith(s))) return 0.85;

    // Value contains search as substring
    if (v.includes(s)) return 0.75;

    // Check keywords
    if (keywords && keywords.length > 0) {
        const kw = keywords.map(normalize).join(" ");
        if (kw.includes(s)) return 0.5;
    }

    return 0;
}

/**
 * Tooltip card shown on hover for command items with rich data.
 *
 * @param props - Tooltip content props
 * @param props.title - Item title
 * @param props.description - Item description
 * @param props.tags - Optional tag list
 * @returns The rendered tooltip content
 */
type HoverPreview = {
    title: string;
    description?: string;
    tags?: string[];
    rect: DOMRect;
} | null;

function CommandPreviewCard({ preview }: { preview: HoverPreview }) {
    if (!preview) return null;

    const { title, description, tags, rect } = preview;

    return ReactDOM.createPortal(
        <div
            data-slot="command-preview"
            className="fixed z-[200] w-[220px] animate-in fade-in-0 zoom-in-95 duration-150 hidden md:block"
            style={{
                top: rect.top,
                left: rect.right + 8,
            }}
        >
            <div className="flex flex-col gap-2 p-4">
                <p className="font-medium text-sm leading-tight">{title}</p>
                {description && (
                    <p className="text-xs text-muted-foreground line-clamp-3">{description}</p>
                )}
                {tags && tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                        {tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-[10px] py-0">
                                {tag}
                            </Badge>
                        ))}
                        {tags.length > 3 && (
                            <Badge variant="outline" className="text-[10px] py-0">
                                +{tags.length - 3}
                            </Badge>
                        )}
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}

/**
 * Command palette dialog rendered as a portal over the page.
 * Loaded on first open, its item lists pull in the docs, projects and veille indexes.
 *
 * @param props - Component props
 * @param props.onContact - Opens the contact dialog
 * @param props.onShortcuts - Opens the shortcuts dialog
 * @returns The rendered command palette
 */
export function Palette({
    onContact,
    onShortcuts,
}: {
    onContact: () => void;
    onShortcuts: () => void;
}) {
    const t = useT("palette");
    const path = usePath();
    const locale = useLocale();
    const projects = useProjects();
    const veilles = useVeilles();
    const docs = useDocs();
    const pathname = usePathname();
    const { open, setOpen, query, setQuery } = useCommand();
    const [search, setSearch] = React.useState("");
    const [scrolled, setScrolled] = React.useState(false);
    const [hoverPreview, setHoverPreview] = React.useState<HoverPreview>(null);
    const scrollReadyRef = React.useRef(false);
    const router = useRouter();
    const { theme, setTheme } = useTheme();
    const { enabled: cursorEnabled, setEnabled: setCursorEnabled } = useCursor();
    const { setDialogOpen: setFontDialogOpen } = useFont();
    const { enabled: motionEnabled, setEnabled: setMotionEnabled } = useMotion();
    const getProjectStatus = useStatus();

    /**
     * Clears the search, the starting query and the hover preview whenever the palette closes,
     * whichever way it closes, and opens on the starting query when a page gave one.
     * Also manages scroll readiness to ignore cmdk's initial scrollIntoView calls, enabling scroll
     * detection after a short delay once the dialog opens.
     */
    React.useEffect(() => {
        if (!open) {
            setScrolled(false);
            setSearch("");
            setQuery("");
            setHoverPreview(null);
            scrollReadyRef.current = false;
            return;
        }
        setSearch(query);
        const timer = setTimeout(() => {
            scrollReadyRef.current = true;
        }, 150);
        return () => {
            clearTimeout(timer);
            scrollReadyRef.current = false;
        };
    }, [open, query, setQuery]);

    /**
     * Opens straight in the large two-column layout from tablet width up, so the palette never
     * changes size once it is on screen.
     */
    React.useLayoutEffect(() => {
        if (open && matchMedia("(min-width: 768px)").matches) setScrolled(true);
    }, [open]);

    const scroll = React.useCallback(() => {
        if (scrollReadyRef.current) {
            setScrolled(true);
            if ("ontouchstart" in window) {
                (document.activeElement as HTMLElement)?.blur();
            }
        }
    }, []);

    const runCommand = React.useCallback(
        (command: () => void) => {
            setOpen(false);
            command();
        },
        [setOpen]
    );

    const otherLocale: Locale = locale === "fr" ? "en" : "fr";

    const navigationItems: CommandItemConfig[] = [
        { label: t("nav.home"), icon: Home, action: () => router.push(path("home")) },
        {
            label: t("nav.projects"),
            icon: LayoutList,
            action: () => router.push(path("projects")),
        },
        { label: t("nav.docs"), icon: BookOpen, action: () => router.push(path("help")) },
        {
            label: t("nav.technologies"),
            icon: Wrench,
            action: () => router.push(path("technologies")),
        },
        {
            label: t("nav.stats"),
            icon: ChartBar,
            action: () => router.push(path("stats")),
            keywords: words(t("keywords.stats")),
        },
    ];

    const profilItems: CommandItemConfig[] = [
        { label: t("profile.about"), icon: UserRound, action: onContact },
        {
            label: t("profile.career"),
            icon: GraduationCap,
            action: () => router.push(path("career")),
            keywords: words(t("keywords.career")),
        },
        {
            label: t("profile.cv"),
            icon: FileUser,
            action: () => router.push(path("cv")),
            keywords: words(t("keywords.cv")),
        },
    ];

    const languageItems: CommandItemConfig[] = [
        {
            label: t("language.name"),
            icon: Languages,
            action: () => {
                rememberLocale(otherLocale);
                window.location.assign(
                    localize(pathname, otherLocale, (id, kind) => {
                        if (kind === "project") return projects.some((p) => p.id === id);
                        if (kind === "watch") return veilles.some((v) => v.id === id);
                        return hasHelpPage(id, docs);
                    })
                );
            },
            keywords: words(t("keywords.language")),
        },
    ];

    const shortcutsCommandItem = (
        <CommandItem
            key="shortcuts"
            value={`${t("shortcuts.full")} ${t("shortcuts.short")}`}
            onSelect={() => runCommand(onShortcuts)}
        >
            <Keyboard className="mr-2 h-4 w-4 max-md:hidden" />
            <Zap className="mr-2 h-4 w-4 md:hidden" />
            <span className="max-md:hidden">{t("shortcuts.full")}</span>
            <span className="md:hidden">{t("shortcuts.short")}</span>
            <CommandShortcut>{formatShortcut(getShortcut("shortcuts")!.keys)}</CommandShortcut>
        </CommandItem>
    );

    const themeShortcut = formatShortcut(getShortcut("theme")!.keys);

    const personnalisationItems: CommandItemConfig[] = [
        ...(!(
            typeof window !== "undefined" &&
            ("ontouchstart" in window || navigator.maxTouchPoints > 0)
        )
            ? [
                  {
                      label: cursorEnabled ? t("cursor.disable") : t("cursor.enable"),
                      icon: MousePointer2,
                      action: () => setCursorEnabled(!cursorEnabled),
                      shortcut: formatShortcut(getShortcut("cursor")!.keys),
                  } satisfies CommandItemConfig,
              ]
            : []),
        {
            label: motionEnabled ? t("motion.disable") : t("motion.enable"),
            icon: Sparkles,
            action: () => setMotionEnabled(!motionEnabled),
            keywords: words(t("keywords.motion")),
            shortcut: formatShortcut(getShortcut("motion")!.keys),
        },
        {
            label: t("font"),
            icon: Type,
            action: () => setFontDialogOpen(true),
            value: t("font"),
            keywords: words(t("keywords.font")),
            shortcut: formatShortcut(getShortcut("font")!.keys),
        },
        ...(theme !== "light"
            ? [
                  {
                      label: t("theme.light"),
                      icon: Sun,
                      action: () => setTheme("light"),
                      shortcut: themeShortcut,
                  },
              ]
            : []),
        ...(theme !== "dark"
            ? [
                  {
                      label: t("theme.dark"),
                      icon: Moon,
                      action: () => setTheme("dark"),
                      shortcut: themeShortcut,
                  },
              ]
            : []),
        ...(theme !== "system"
            ? [
                  {
                      label: t("theme.system"),
                      icon: Monitor,
                      action: () => setTheme("system"),
                      shortcut: themeShortcut,
                  },
              ]
            : []),
    ];

    const realisationsItems: CommandItemConfig[] = [
        {
            label: t("achievements.certifications"),
            icon: Award,
            action: () => router.push(path("certifications")),
            keywords: words(t("keywords.certifications")),
        },
        {
            label: t("achievements.badges"),
            icon: BadgeCheck,
            action: () => router.push(path("badges")),
            keywords: words(t("keywords.badges")),
        },
        {
            label: t("achievements.completion"),
            icon: Trophy,
            action: () => router.push(path("completion")),
            keywords: words(t("keywords.completion")),
        },
    ];

    const renderItems = (items: CommandItemConfig[]) =>
        items.map((item) => (
            <CommandItem
                key={item.label}
                value={item.value}
                keywords={item.keywords}
                onSelect={() => runCommand(item.action)}
            >
                <item.icon className="mr-2 h-4 w-4" />
                {item.label}
                {item.shortcut && <CommandShortcut>{item.shortcut}</CommandShortcut>}
            </CommandItem>
        ));

    // Max projects to balance the scrolled two-column layout
    const maxRecentProjects =
        personnalisationItems.length +
        profilItems.length +
        realisationsItems.length +
        languageItems.length -
        navigationItems.length +
        3;

    const handleHover = (
        e: React.MouseEvent,
        data: { title: string; description?: string; tags?: string[] }
    ) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setHoverPreview({ ...data, rect });
    };

    const clearHover = () => setHoverPreview(null);

    const recentProjectItems = sortByStatus(projects, getProjectStatus)
        .slice(0, maxRecentProjects)
        .map((project) => {
            const status = getProjectStatus(project.id);
            const Icon = status ? statusIcon[status] : FolderOpen;
            return (
                <CommandItem
                    key={project.id}
                    value={project.name}
                    keywords={[project.description, ...project.tags]}
                    onSelect={() => runCommand(() => router.push(projectPath(project, locale)))}
                    onMouseEnter={(e) =>
                        handleHover(e, {
                            title: project.name,
                            description: project.longDescription || project.description,
                            tags: project.tags,
                        })
                    }
                    onMouseLeave={clearHover}
                >
                    <Icon className="mr-2 h-4 w-4" />
                    <span className="min-w-0 truncate">{project.name}</span>
                    <span className="ml-2 min-w-0 shrink-4 text-xs text-muted-foreground truncate">
                        {project.tags.join(", ")}
                    </span>
                </CommandItem>
            );
        });

    const pageItems = (
        <>
            <CommandItem
                value={t("page.projects")}
                keywords={words(t("keywords.page.projects"))}
                onSelect={() => runCommand(() => router.push(path("projects")))}
            >
                <Briefcase className="mr-2 h-4 w-4" />
                {t("page.projects")}
                <span className="ml-2 text-xs text-muted-foreground">{t("page.projects.tag")}</span>
            </CommandItem>
            <CommandItem
                value={t("page.articles")}
                keywords={words(t("keywords.page.articles"))}
                onSelect={() => runCommand(() => router.push(path("articles")))}
            >
                <Newspaper className="mr-2 h-4 w-4" />
                {t("page.articles")}
                <span className="ml-2 text-xs text-muted-foreground">{t("page.articles.tag")}</span>
            </CommandItem>
            <CommandItem
                value={t("page.watch")}
                keywords={words(t("keywords.page.watch"))}
                onSelect={() => runCommand(() => router.push(path("watch")))}
            >
                <Newspaper className="mr-2 h-4 w-4" />
                {t("page.watch")}
                <span className="ml-2 text-xs text-muted-foreground">Node.js</span>
            </CommandItem>
        </>
    );

    const docItems = docs.map((doc) => (
        <CommandItem
            key={doc.id}
            value={doc.title}
            keywords={[doc.description, doc.category, ...words(t("keywords.docs"))]}
            onSelect={() =>
                runCommand(() => router.push(`${path("help")}${doc.category}/${doc.slug}`))
            }
            onMouseEnter={(e) =>
                handleHover(e, {
                    title: doc.title,
                    description: doc.description,
                    tags: [getCategoryName(doc.category, locale)],
                })
            }
            onMouseLeave={clearHover}
        >
            <FileText className="mr-2 h-4 w-4" />
            <span className="min-w-0 truncate">{doc.title}</span>
            <span className="ml-2 min-w-0 shrink-4 text-xs text-muted-foreground truncate">
                {getCategoryName(doc.category, locale)}
            </span>
        </CommandItem>
    ));

    const veilleItems = veilles.map((veille) => (
        <CommandItem
            key={veille.id}
            value={veille.title}
            keywords={[
                veille.description,
                ...(veille.keywords || []),
                ...words(t("keywords.watch")),
            ]}
            onSelect={() => runCommand(() => router.push(`${path("watch")}${veille.id}`))}
            onMouseEnter={(e) =>
                handleHover(e, {
                    title: veille.title,
                    description: veille.description,
                    tags: veille.keywords,
                })
            }
            onMouseLeave={clearHover}
        >
            <Newspaper className="mr-2 h-4 w-4" />
            <span className="min-w-0 truncate">{veille.title}</span>
            <span className="ml-2 min-w-0 shrink-4 text-xs text-muted-foreground truncate">
                {veille.keywords?.slice(0, 3).join(", ") || ""}
            </span>
        </CommandItem>
    ));

    const remainingProjectItems = projects
        .filter((p) => getProjectStatus(p.id) === null)
        .map((project) => (
            <CommandItem
                key={project.id}
                value={project.name}
                keywords={[project.description, ...project.tags]}
                onSelect={() => runCommand(() => router.push(projectPath(project, locale)))}
                onMouseEnter={(e) =>
                    handleHover(e, {
                        title: project.name,
                        description: project.longDescription || project.description,
                        tags: project.tags,
                    })
                }
                onMouseLeave={clearHover}
            >
                <FolderOpen className="mr-2 h-4 w-4" />
                <span className="min-w-0 truncate">{project.name}</span>
                <span className="ml-2 min-w-0 shrink-4 text-xs text-muted-foreground truncate">
                    {project.tags.slice(0, 3).join(", ")}
                </span>
            </CommandItem>
        ));

    return (
        <>
            <CommandDialog
                open={open}
                onOpenChange={(value: boolean) => {
                    setOpen(value);
                    if (!value) {
                        setSearch("");
                        setHoverPreview(null);
                    }
                }}
                filter={commandFilter}
                className={cn(scrolled && "md:max-w-[calc(100%-6rem)] lg:max-w-4xl")}
            >
                <CommandInput
                    placeholder={t("placeholder")}
                    value={search}
                    onValueChange={setSearch}
                />
                <CommandList
                    onScroll={scroll}
                    className={cn(
                        "max-md:transition-[max-height] max-md:duration-300",
                        scrolled && "!max-h-[min(500px,calc(100dvh-8rem))]"
                    )}
                >
                    <CommandEmpty>
                        {normalize(search).includes("sylvain") ? (
                            <span className="flex items-center justify-center gap-2">
                                <Smile className="h-4 w-4" />
                                {t("hello")}
                            </span>
                        ) : (
                            t("empty")
                        )}
                    </CommandEmpty>

                    {search.length > 0 ? (
                        <CommandGroup>
                            {renderItems(navigationItems)}
                            {shortcutsCommandItem}
                            {renderItems(personnalisationItems)}
                            {renderItems(profilItems)}
                            {renderItems(realisationsItems)}
                            {renderItems(languageItems)}
                            {recentProjectItems}
                            {pageItems}
                            {docItems}
                            {veilleItems}
                            {remainingProjectItems}
                        </CommandGroup>
                    ) : (
                        <div
                            data-slot="command-columns"
                            data-layout={scrolled ? "columns" : "single"}
                        >
                            <div data-slot="command-column">
                                <div data-slot="command-panel">
                                    <CommandGroup heading={t("group.navigation")}>
                                        {renderItems(navigationItems)}
                                    </CommandGroup>
                                </div>
                                <CommandSeparator />
                                <div data-slot="command-panel">
                                    <CommandGroup heading={t("group.featured")}>
                                        {recentProjectItems}
                                        <CommandItem
                                            onSelect={() =>
                                                runCommand(() => router.push(path("projects")))
                                            }
                                        >
                                            <FolderOpen className="mr-2 h-4 w-4" />
                                            {t("all")}
                                        </CommandItem>
                                    </CommandGroup>
                                </div>
                            </div>
                            <div data-slot="command-column">
                                <CommandSeparator />
                                <div data-slot="command-panel">
                                    <CommandGroup heading={t("group.customization")}>
                                        {shortcutsCommandItem}
                                        {renderItems(personnalisationItems)}
                                    </CommandGroup>
                                </div>
                                <CommandSeparator />
                                <div data-slot="command-panel">
                                    <CommandGroup heading={t("group.profile")}>
                                        {renderItems(profilItems)}
                                    </CommandGroup>
                                </div>
                                <CommandSeparator />
                                <div data-slot="command-panel">
                                    <CommandGroup heading={t("group.achievements")}>
                                        {renderItems(realisationsItems)}
                                    </CommandGroup>
                                </div>
                                <CommandSeparator />
                                <div data-slot="command-panel">
                                    <CommandGroup heading={t("group.language")}>
                                        {renderItems(languageItems)}
                                    </CommandGroup>
                                </div>
                            </div>
                        </div>
                    )}
                </CommandList>
            </CommandDialog>
            <CommandPreviewCard preview={hoverPreview} />
        </>
    );
}
