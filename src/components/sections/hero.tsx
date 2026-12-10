"use client";

import { FileUser, Github, Linkedin } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { preload } from "react-dom";

import { Button } from "@/components/ui/button";
import { Name } from "@/components/ui/name";
import { Rotating } from "@/components/ui/rotating";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFont } from "@/components/utils/font";
import { profile } from "@/data/profile";
import { useKonami, useMultiTap } from "@/hooks/konami";
import { useDraggablePhysics } from "@/hooks/physics";
import { useSparkle } from "@/hooks/sparkle";
import { usePath, useT } from "@/i18n/provider";

const loadVortex = () => import("@/components/utils/vortex");

const Vortex = dynamic(() => loadVortex().then((m) => m.Vortex), { ssr: false });
const Result = dynamic(() => loadVortex().then((m) => m.Result), { ssr: false });

const avatarSet = "/avatar-120.webp 1x, /avatar.webp 2x";

// Variants of the description and the words each one puts in the slots of the template
const descriptionVariants = [1, 2, 3] as const;
const descriptionSlots = [1, 2, 3, 4, 5] as const;

/**
 * Simplified hero section.
 * Displays logo, name, description and 3 icons (GitHub, LinkedIn, CV).
 *
 * @returns The rendered hero section
 */
export function Hero() {
    preload("/avatar.webp", { as: "image", imageSrcSet: avatarSet, fetchPriority: "high" });
    const t = useT("hero");
    const p = useT("profile");
    const path = usePath();
    const variants = useMemo(
        () =>
            descriptionVariants.map((variant) =>
                descriptionSlots.map((slot) => p(`description.${variant}.${slot}`))
            ),
        [p]
    );
    const { setDialogOpen } = useFont();
    const { theme, resolvedTheme, setTheme } = useTheme();
    const themeRef = useRef(theme);
    const resolvedThemeRef = useRef(resolvedTheme);
    const setThemeRef = useRef(setTheme);
    const [sucked, setSucked] = useState(false);
    const suckedRef = useRef(false);
    const [previousTheme, setPreviousTheme] = useState<string | undefined>(undefined);
    const [previousResolvedTheme, setPreviousResolvedTheme] = useState<string | undefined>(
        undefined
    );

    useEffect(() => {
        themeRef.current = theme;
        resolvedThemeRef.current = resolvedTheme;
        setThemeRef.current = setTheme;
    }, [theme, resolvedTheme, setTheme]);
    const [singularity, setSingularity] = useState({ cx: 0, cy: 0 });

    const triggerHole = useCallback((rect: DOMRect) => {
        if (suckedRef.current) return;
        if (document.body.classList.contains("no-motion")) return;
        suckedRef.current = true;
        setPreviousTheme(themeRef.current);
        setPreviousResolvedTheme(resolvedThemeRef.current);
        setSingularity({
            cx: rect.left + rect.width / 2,
            cy: rect.top + rect.height / 2,
        });
        setSucked(true);
        loadVortex().then((m) => m.collapseHole(rect));
    }, []);

    const handleAllEdges = useCallback(
        (rect: DOMRect): boolean => {
            triggerHole(rect);
            return true;
        },
        [triggerHole]
    );

    const {
        ref: logoRef,
        isDragging,
        isVisible,
        settle,
        impulse,
    } = useDraggablePhysics({
        circular: true,
        onAllEdges: handleAllEdges,
    });
    useSparkle(logoRef, isDragging);

    useEffect(() => {
        if (isDragging) loadVortex();
    }, [isDragging]);

    useMultiTap(logoRef);

    const { shakeTargetRef } = useKonami();

    useEffect(() => {
        shakeTargetRef.current = {
            ready: () =>
                isVisible.current &&
                !suckedRef.current &&
                !document.body.classList.contains("no-motion"),
            nudge: (x, y, progress, force) => {
                const strength = (3 + progress * 5) * force;
                impulse.current?.(x * strength, y * strength, x * (1 + progress * 4));
            },
            launch: (x, y, force) => impulse.current?.(x * 5 * force, y * 5 * force, x * 10),
        };
        return () => {
            shakeTargetRef.current = null;
        };
    }, [shakeTargetRef, impulse, isVisible]);

    useEffect(() => {
        const onTouch = (e: TouchEvent) => {
            if (e.touches.length < 5 || suckedRef.current) return;
            const logo = logoRef.current;
            if (!logo) return;
            const rect = logo.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const r = Math.min(rect.width, rect.height) / 2;
            const touchesLogo = Array.from(e.touches).some((t) => {
                const dx = t.clientX - cx;
                const dy = t.clientY - cy;
                return dx * dx + dy * dy <= r * r;
            });
            if (touchesLogo) triggerHole(rect);
        };
        window.addEventListener("touchstart", onTouch, { passive: true });
        return () => window.removeEventListener("touchstart", onTouch);
    }, [logoRef, triggerHole]);

    const handleExpanded = useCallback(() => {
        setThemeRef.current(resolvedThemeRef.current === "dark" ? "light" : "dark");
    }, []);

    const handleReset = useCallback(() => {
        suckedRef.current = false;
        setSucked(false);
        if (previousTheme) {
            setThemeRef.current(previousTheme);
            setPreviousTheme(undefined);
            setPreviousResolvedTheme(undefined);
        }
        settle.current?.();
    }, [settle, previousTheme]);

    return (
        <div className="flex min-h-full flex-col items-center-safe justify-center-safe px-4 pt-bar pb-chevron text-center short:flex-row short:gap-8 short:text-left">
            {/* Logo */}
            <div ref={logoRef} className="relative inline-block">
                <img
                    src="/avatar.webp"
                    srcSet={avatarSet}
                    alt={profile.name}
                    width={120}
                    height={120}
                    className="rounded-full shadow-lg pointer-events-none"
                    draggable={false}
                    decoding="async"
                    fetchPriority="high"
                />
            </div>

            <div className="flex flex-col items-center short:items-start">
                <div className="mt-6 space-y-1 short:mt-0">
                    <h1
                        className="text-3xl font-bold cursor-pointer select-none"
                        onClick={() => setDialogOpen(true)}
                    >
                        <Name>{profile.name}</Name>
                    </h1>
                    <p className="text-lg text-muted-foreground">{p("title")}</p>
                </div>

                <Rotating
                    template={p("description.template")}
                    variants={variants}
                    className="mt-4 max-w-md text-sm text-muted-foreground short:mt-2"
                />

                <TooltipProvider>
                    <div className="mt-8 flex short:mt-3">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    asChild
                                    size="icon"
                                    variant="ghost"
                                    className="h-12 w-12 rounded-full transition-all hover:bg-accent dark:hover:bg-accent/50"
                                >
                                    <a
                                        href={profile.links.github}
                                        aria-label={t("github")}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Github className="h-5 w-5" />
                                    </a>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>GitHub</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    asChild
                                    size="icon"
                                    variant="ghost"
                                    className="h-12 w-12 rounded-full transition-all hover:bg-accent dark:hover:bg-accent/50"
                                >
                                    <a
                                        href={profile.links.linkedin}
                                        aria-label="LinkedIn"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Linkedin className="h-5 w-5" />
                                    </a>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>LinkedIn</TooltipContent>
                        </Tooltip>

                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    asChild
                                    size="icon"
                                    variant="ghost"
                                    className="h-12 w-12 rounded-full transition-all hover:bg-accent dark:hover:bg-accent/50"
                                >
                                    <Link href={path("cv")} prefetch={false} aria-label={t("cv")}>
                                        <FileUser className="h-5 w-5" />
                                    </Link>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>CV</TooltipContent>
                        </Tooltip>
                    </div>
                </TooltipProvider>
            </div>

            {/* Hole Easter Egg */}
            {sucked && (
                <>
                    <Vortex
                        cx={singularity.cx}
                        cy={singularity.cy}
                        theme={previousResolvedTheme ?? "light"}
                        onExpanded={handleExpanded}
                    />
                    <Result theme={previousResolvedTheme ?? "light"} onReset={handleReset} />
                </>
            )}
        </div>
    );
}
