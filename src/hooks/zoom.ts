"use client";

import { type MouseEvent, type PointerEvent, useLayoutEffect, useRef, useState } from "react";

// Enlarged view of an image: its width in pixels and the point brought to the middle, as fractions
interface View {
    width: number;
    x: number;
    y: number;
}

// Press of the mouse on an enlarged image, with the scroll it started from
interface Press {
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
}

// Pointer travel, in pixels, beyond which a press is a drag and no longer a click
const slack = 4;

// Distance covered by one arrow key press on an enlarged image, in pixels
const stride = 80;

/**
 * Enlarges an image inside its stage around the point clicked, then moves around it.
 * The width aims at the intrinsic one, at least half as large again as the fitted image and at most
 * three times the stage, so a phone does not end up lost in the picture.
 * Touch screens and wheels scroll the stage on their own, only the mouse needs the drag.
 *
 * @param natural - Intrinsic width of the image shown, in pixels
 * @returns The ref and handlers of the stage, the view (null while fitted) and the controls
 */
export function useZoom(natural: number) {
    const stage = useRef<HTMLDivElement>(null);
    const press = useRef<Press | null>(null);
    const [view, setView] = useState<View | null>(null);

    useLayoutEffect(() => {
        const element = stage.current;
        if (!element || !view) return;

        element.scrollLeft = view.x * element.scrollWidth - element.clientWidth / 2;
        element.scrollTop = view.y * element.scrollHeight - element.clientHeight / 2;
    }, [view]);

    const reset = () => setView(null);

    const toggle = (x = 0.5, y = 0.5) => {
        if (view) return reset();

        const element = stage.current;
        if (!element) return;

        // The variant of the other theme is hidden and measures nothing
        const images = Array.from(element.querySelectorAll("img"));
        const fitted = images.find((image) => image.offsetWidth)?.offsetWidth ?? 0;
        if (!fitted) return;

        const width = Math.max(fitted * 1.5, Math.min(natural, element.clientWidth * 3));
        setView({ width: Math.round(width), x, y });
    };

    const pan = (key: string) => {
        if (!view) return false;

        const x = key === "ArrowRight" ? stride : key === "ArrowLeft" ? -stride : 0;
        const y = key === "ArrowDown" ? stride : key === "ArrowUp" ? -stride : 0;
        if (!x && !y) return false;

        stage.current?.scrollBy(x, y);
        return true;
    };

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        press.current = null;
        if (!view || event.pointerType !== "mouse" || event.button !== 0) return;

        const { scrollLeft, scrollTop } = event.currentTarget;
        press.current = {
            x: event.clientX,
            y: event.clientY,
            left: scrollLeft,
            top: scrollTop,
            moved: false,
        };
        event.currentTarget.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const from = press.current;
        if (!from || !event.buttons) return;

        const x = event.clientX - from.x;
        const y = event.clientY - from.y;
        from.moved ||= Math.hypot(x, y) > slack;
        event.currentTarget.scrollLeft = from.left - x;
        event.currentTarget.scrollTop = from.top - y;
    };

    const onClick = (event: MouseEvent<HTMLDivElement>) => {
        const dragged = press.current?.moved;
        press.current = null;
        if (dragged) return;
        if (view) return reset();

        const { target, nativeEvent } = event;
        if (!(target instanceof HTMLImageElement)) return;

        toggle(nativeEvent.offsetX / target.offsetWidth, nativeEvent.offsetY / target.offsetHeight);
    };

    return {
        view,
        stage,
        toggle,
        reset,
        pan,
        handlers: { onClick, onPointerDown, onPointerMove },
    };
}
