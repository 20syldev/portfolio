"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as React from "react";

import { cn } from "@/lib/utils";

// Handlers a trigger runs so that a tap on a touch screen toggles its tooltip
interface TapHandlers {
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
    onClick: (event: React.MouseEvent<HTMLElement>) => void;
}

const TapContext = React.createContext<TapHandlers | null>(null);

/**
 * Provider that configures tooltip behavior for child components.
 *
 * @param props - Radix Tooltip provider props with delayDuration defaulting to 0
 * @returns The rendered tooltip provider
 */
function TooltipProvider({
    delayDuration = 0,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
    return (
        <TooltipPrimitive.Provider
            data-slot="tooltip-provider"
            delayDuration={delayDuration}
            {...props}
        />
    );
}

/**
 * Tooltip root component that wraps content with a provider.
 * A touch screen has no hover, and Radix closes a tooltip on the click that follows a tap, so a
 * tooltip left to itself never stays open there. Unless the caller controls the tooltip, a tap on
 * a trigger that is not a link toggles it, and a tap anywhere else closes it.
 *
 * @param props - Radix Tooltip root props
 * @returns The rendered tooltip root with provider
 */
function Tooltip({
    open: controlled,
    onOpenChange,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Root>) {
    const [open, setOpen] = React.useState(false);
    const touched = React.useRef(false);
    const tapping = React.useRef(false);
    const wasOpen = React.useRef(false);

    const handlers = React.useMemo<TapHandlers>(
        () => ({
            onPointerDown: (event) => {
                touched.current = event.pointerType === "touch";
                wasOpen.current = open;
            },
            onClick: (event) => {
                const tapped = touched.current && !event.currentTarget.matches("a[href]");
                touched.current = false;
                if (!tapped) return;

                // Radix closes the tooltip right after this handler, in the same click
                tapping.current = true;
                setTimeout(() => {
                    tapping.current = false;
                });
                setOpen(!wasOpen.current);
            },
        }),
        [open]
    );

    const handleOpenChange = (next: boolean) => {
        if (tapping.current && !next) return;
        setOpen(next);
        onOpenChange?.(next);
    };

    if (controlled !== undefined) {
        return (
            <TooltipProvider>
                <TooltipPrimitive.Root
                    data-slot="tooltip"
                    open={controlled}
                    onOpenChange={onOpenChange}
                    {...props}
                />
            </TooltipProvider>
        );
    }

    return (
        <TooltipProvider>
            <TapContext.Provider value={handlers}>
                <TooltipPrimitive.Root
                    data-slot="tooltip"
                    open={open}
                    onOpenChange={handleOpenChange}
                    {...props}
                />
            </TapContext.Provider>
        </TooltipProvider>
    );
}

/**
 * Element that displays a tooltip on hover, and on a tap on a touch screen.
 *
 * @param props - Radix Tooltip trigger props
 * @returns The rendered tooltip trigger
 */
function TooltipTrigger({
    onPointerDown,
    onClick,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
    const tap = React.useContext(TapContext);

    return (
        <TooltipPrimitive.Trigger
            data-slot="tooltip-trigger"
            onPointerDown={(event) => {
                onPointerDown?.(event);
                tap?.onPointerDown(event);
            }}
            onClick={(event) => {
                onClick?.(event);
                tap?.onClick(event);
            }}
            {...props}
        />
    );
}

/**
 * Tooltip content popup with animated entrance and no arrow, glazed by popups.css.
 * The card variant is a wider glass card for rich content such as a certification.
 *
 * @param props - Radix Tooltip content props
 * @returns The rendered tooltip content
 */
function TooltipContent({
    className,
    sideOffset = 6,
    children,
    ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
    return (
        <TooltipPrimitive.Portal>
            <TooltipPrimitive.Content
                data-slot="tooltip-content"
                sideOffset={sideOffset}
                className={cn(
                    "animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-fit origin-(--radix-tooltip-content-transform-origin) text-balance",
                    className
                )}
                {...props}
            >
                {children}
            </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
    );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
