"use client";

import { Command } from "lucide-react";
import * as React from "react";

import { Notification } from "@/components/ui/notification";
import { useT } from "@/i18n/provider";
import { version } from "@root/package.json";

interface CursorContextType {
    enabled: boolean;
    setEnabled: (enabled: boolean) => void;
}

const CursorContext = React.createContext<CursorContextType | undefined>(undefined);

/**
 * Hook to access custom cursor context state.
 * Provides enabled state and setter for toggling the custom cursor.
 *
 * @returns Cursor context with enabled state and setter
 * @throws Error if used outside CursorProvider
 */
export function useCursor() {
    const context = React.useContext(CursorContext);
    if (context === undefined) {
        throw new Error("useCursor must be used within a CursorProvider");
    }
    return context;
}

/**
 * Provider for custom cursor functionality.
 * Manages cursor visibility, keyboard shortcuts (Alt+C), and localStorage persistence.
 *
 * @param props - Provider props
 * @param props.children - Child components to wrap with cursor context
 * @returns The rendered provider with cursor context and custom cursor overlay
 */
export function CursorProvider({ children }: { children: React.ReactNode }) {
    const [enabled, setEnabled] = React.useState(() => {
        if (typeof window === "undefined") return false;
        const stored = localStorage.getItem("cursor");
        return stored !== null ? (JSON.parse(stored) as boolean) : false;
    });
    const [showNotification, setShowNotification] = React.useState(false);
    const [isNotificationHiding, setIsNotificationHiding] = React.useState(false);

    const dismissNotification = React.useCallback(() => {
        setIsNotificationHiding(true);
        setTimeout(() => {
            setShowNotification(false);
            setIsNotificationHiding(false);
        }, 300);
    }, []);

    const handleSetEnabled = React.useCallback(
        (value: boolean) => {
            if (!value) dismissNotification();
            setEnabled(value);
        },
        [dismissNotification]
    );

    React.useEffect(() => {
        const storedCursor = localStorage.getItem("cursor");
        const storedVersion = localStorage.getItem("version");
        const isCursorEnabled = storedCursor !== null && JSON.parse(storedCursor) === true;
        const isNewVersion = storedVersion === null || storedVersion !== version;

        if (isCursorEnabled && isNewVersion) {
            setTimeout(() => setShowNotification(true), 3000);
        }

        const timer = setTimeout(() => {
            localStorage.setItem("version", version);
            dismissNotification();
        }, 10000);

        return () => clearTimeout(timer);
    }, [dismissNotification]);

    React.useEffect(() => {
        localStorage.setItem("cursor", JSON.stringify(enabled));
    }, [enabled]);

    React.useEffect(() => {
        if (enabled) document.body.classList.add("cursor-none");
        else document.body.classList.remove("cursor-none");

        return () => {
            document.body.classList.remove("cursor-none");
        };
    }, [enabled]);

    return (
        <CursorContext.Provider value={{ enabled, setEnabled: handleSetEnabled }}>
            {children}
            <Cursor />
            {showNotification && (
                <Notification
                    onDismiss={() => setShowNotification(false)}
                    isHiding={isNotificationHiding}
                >
                    <CursorNotice />
                </Notification>
            )}
        </CursorContext.Provider>
    );
}

/**
 * Text of the notification that tells how to turn the custom cursor off.
 * It is a component of its own so that the messages are only read once the notification shows.
 *
 * @returns The sentence with the three shortcuts that disable the cursor
 */
function CursorNotice() {
    const t = useT("common");

    return (
        <>
            {t("cursor.notice.start")}{" "}
            <kbd className="font-mono text-xs bg-muted px-1 py-0.5 rounded">ALT + C</kbd>
            {t("cursor.notice.menu")}{" "}
            <kbd className="font-mono text-xs bg-muted px-1 py-0.5 rounded">CTRL + K</kbd>{" "}
            {t("cursor.notice.end")}{" "}
            <kbd className="inline-flex items-center gap-1 font-mono text-xs bg-muted px-1 py-0.5 rounded">
                <Command className="w-3 h-3" />K
            </kbd>
            .
        </>
    );
}

/**
 * Custom cursor component with smooth following animation.
 * Displays a dot and circle cursor, hidden on touch devices.
 *
 * @returns The rendered custom cursor elements, or null if disabled or on touch device
 */
function Cursor() {
    const { enabled } = useCursor();
    const [mousePosition, setMousePosition] = React.useState({ x: 0, y: 0 });
    const [circlePosition, setCirclePosition] = React.useState({ x: 0, y: 0 });
    const [isVisible, setIsVisible] = React.useState(false);
    const [isTouchDevice, setIsTouchDevice] = React.useState(false);
    const animationRef = React.useRef<number | undefined>(undefined);
    const positionRef = React.useRef<{ x: number; y: number } | null>(null);

    React.useEffect(() => {
        const hasTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
        setIsTouchDevice(hasTouch);
    }, []);

    React.useEffect(() => {
        const handleMouseMove = (e: PointerEvent) => {
            positionRef.current = { x: e.clientX, y: e.clientY };
            if (!enabled) return;
            setMousePosition({ x: e.clientX, y: e.clientY });
            setIsVisible(true);
        };
        document.addEventListener("pointermove", handleMouseMove);
        return () => document.removeEventListener("pointermove", handleMouseMove);
    }, [enabled]);

    React.useEffect(() => {
        if (enabled && positionRef.current) {
            setMousePosition(positionRef.current);
            setCirclePosition(positionRef.current);
            setIsVisible(true);
        }
        if (!enabled) setIsVisible(false);
    }, [enabled]);

    React.useEffect(() => {
        if (!enabled) return;

        const animate = () => {
            setCirclePosition((prev) => {
                const dx = mousePosition.x - prev.x;
                const dy = mousePosition.y - prev.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 0.1) return mousePosition;

                const easing = 0.15;
                return {
                    x: prev.x + dx * easing,
                    y: prev.y + dy * easing,
                };
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animationRef.current = requestAnimationFrame(animate);

        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, [mousePosition, enabled, isVisible]);

    if (!enabled || !isVisible || isTouchDevice) return null;

    return (
        <>
            <div
                className="fixed top-0 left-0 w-2 h-2 bg-foreground rounded-full pointer-events-none z-[9999]"
                style={{
                    transform: `translate(${mousePosition.x - 4}px, ${mousePosition.y - 4}px)`,
                }}
            />
            <div
                className="fixed top-0 left-0 w-8 h-8 border-2 border-foreground rounded-full pointer-events-none z-[9999]"
                style={{
                    transform: `translate(${circlePosition.x - 16}px, ${circlePosition.y - 16}px)`,
                }}
            />
        </>
    );
}
