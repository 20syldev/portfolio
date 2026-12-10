"use client";

import { Command as CommandPrimitive } from "cmdk";
import { SearchIcon } from "lucide-react";
import * as React from "react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useSmoothScroll } from "@/hooks/scroll";
import { useSlide } from "@/hooks/slide";
import { useT } from "@/i18n/provider";
import { cn } from "@/lib/utils";

/**
 * Command palette container built on cmdk, drawn straight on the dialog glass by popups.css.
 *
 * @param props - Command primitive props
 * @returns The rendered command container
 */
function Command({ className, ...props }: React.ComponentProps<typeof CommandPrimitive>) {
    return (
        <CommandPrimitive
            data-slot="command"
            className={cn(
                "text-popover-foreground flex h-full w-full flex-col overflow-hidden",
                className
            )}
            {...props}
        />
    );
}

/**
 * Command palette wrapped in a dialog overlay.
 *
 * @param props - Dialog props with optional title, description, className and showCloseButton
 * @returns The rendered command dialog
 */
function CommandDialog({
    title,
    description,
    children,
    className,
    showCloseButton = true,
    filter,
    ...props
}: React.ComponentProps<typeof Dialog> & {
    title?: string;
    description?: string;
    className?: string;
    showCloseButton?: boolean;
    filter?: (value: string, search: string, keywords?: string[]) => number;
}) {
    const t = useT("common");

    return (
        <Dialog {...props}>
            <DialogContent
                data-variant="palette"
                className={cn(
                    "gap-0 overflow-hidden p-1.5 sm:gap-0 sm:p-1.5",
                    "top-[4.75rem] max-w-[calc(100%-1.5rem)] translate-y-0 sm:top-[50%] sm:translate-y-[-50%]",
                    className
                )}
                showCloseButton={showCloseButton}
            >
                <DialogHeader className="sr-only">
                    <DialogTitle>{title ?? t("command.title")}</DialogTitle>
                    <DialogDescription>{description ?? t("command.description")}</DialogDescription>
                </DialogHeader>
                <Command
                    filter={filter}
                    className="[&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5"
                >
                    {children}
                </Command>
            </DialogContent>
        </Dialog>
    );
}

/**
 * Search input field for the command palette with a search icon.
 *
 * @param props - Command input primitive props
 * @returns The rendered command input
 */
function CommandInput({
    className,
    ...props
}: React.ComponentProps<typeof CommandPrimitive.Input>) {
    return (
        <div data-slot="command-input-wrapper" className="flex items-center">
            <SearchIcon className="size-4 shrink-0" />
            <CommandPrimitive.Input
                data-slot="command-input"
                className={cn(
                    "placeholder:text-muted-foreground flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                {...props}
            />
        </div>
    );
}

/**
 * Scrollable list container for command palette items with smooth scrolling and a highlight that slides to the selected item.
 *
 * @param props - Command list primitive props
 * @returns The rendered command list
 */
const CommandList = React.forwardRef<
    HTMLDivElement,
    React.ComponentProps<typeof CommandPrimitive.List>
>(({ className, ...props }, ref) => {
    const { scrollRef } = useSmoothScroll<HTMLDivElement>({ delayed: true });
    const internalRef = React.useRef<HTMLDivElement>(null);
    const [host, setHost] = React.useState<HTMLDivElement | null>(null);

    useSlide(host, "[data-slot='command-item']", "selection");

    // Sync refs using useEffect to avoid mutation during render
    React.useEffect(() => {
        const node = internalRef.current;
        if (!node) return;

        // Set scrollRef
        if ("current" in scrollRef) {
            scrollRef.current = node;
        }

        // Set external ref
        if (typeof ref === "function") {
            ref(node);
        } else if (ref) {
            ref.current = node;
        }

        // Cleanup
        return () => {
            if (typeof ref === "function") {
                ref(null);
            } else if (ref) {
                ref.current = null;
            }
        };
    }, [ref, scrollRef]);

    return (
        <CommandPrimitive.List
            ref={(node) => {
                internalRef.current = node;
                setHost(node);
            }}
            data-slot="command-list"
            data-lenis-prevent
            className={cn(
                "scroll-fade max-h-[300px] overflow-x-hidden overflow-y-auto overscroll-contain",
                className
            )}
            {...props}
        />
    );
});
CommandList.displayName = "CommandList";

/**
 * Empty state message displayed when no command results match.
 *
 * @param props - Command empty primitive props
 * @returns The rendered empty state
 */
function CommandEmpty({ ...props }: React.ComponentProps<typeof CommandPrimitive.Empty>) {
    return (
        <CommandPrimitive.Empty
            data-slot="command-empty"
            className="py-6 text-center text-sm"
            {...props}
        />
    );
}

/**
 * Group container for organizing command palette items with a heading.
 *
 * @param props - Command group primitive props
 * @returns The rendered command group
 */
function CommandGroup({
    className,
    ...props
}: React.ComponentProps<typeof CommandPrimitive.Group>) {
    return (
        <CommandPrimitive.Group
            data-slot="command-group"
            className={cn(
                "text-foreground overflow-hidden py-1 [&_[cmdk-group-heading]]:text-xs",
                className
            )}
            {...props}
        />
    );
}

/**
 * Visual separator line between command palette groups.
 *
 * @param props - Command separator primitive props
 * @returns The rendered separator
 */
function CommandSeparator({
    className,
    ...props
}: React.ComponentProps<typeof CommandPrimitive.Separator>) {
    return (
        <CommandPrimitive.Separator
            data-slot="command-separator"
            className={cn("bg-border -mx-1 h-px", className)}
            {...props}
        />
    );
}

/**
 * Selectable item within the command palette.
 *
 * @param props - Command item primitive props
 * @returns The rendered command item
 */
function CommandItem({ className, ...props }: React.ComponentProps<typeof CommandPrimitive.Item>) {
    return (
        <CommandPrimitive.Item
            data-slot="command-item"
            className={cn(
                "[&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center text-sm outline-hidden select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
                className
            )}
            {...props}
        />
    );
}

/**
 * Keyboard shortcut hint displayed alongside a command item.
 *
 * @param props - Span element props
 * @returns The rendered shortcut text
 */
function CommandShortcut({ className, children, ...props }: React.ComponentProps<"span">) {
    const keys = typeof children === "string" ? children.split(" + ") : [];

    return (
        <span
            data-slot="command-shortcut"
            className={cn("ml-auto hidden items-center gap-1 md:flex", className)}
            {...props}
        >
            {keys.map((key, i) => (
                <React.Fragment key={key}>
                    {i > 0 && <span className="text-[10px] text-muted-foreground">+</span>}
                    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-muted px-1 font-mono text-[11px] font-medium text-muted-foreground shadow-[0_1px_0_1px] shadow-border/50">
                        {key}
                    </kbd>
                </React.Fragment>
            ))}
        </span>
    );
}

export {
    Command,
    CommandDialog,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandShortcut,
    CommandSeparator,
};
