"use client";

import { useEffect, useRef } from "react";

interface PhysicsOptions {
    circular?: boolean;
    friction?: number;
    springStiffness?: number;
    springDamping?: number;
    bounceFactor?: number;
    snapDistance?: number;
    snapThreshold?: number;
    onAllEdges?: (rect: DOMRect) => boolean;
}

interface PointerSample {
    x: number;
    y: number;
    time: number;
}

const defaults = {
    friction: 0.985, // Slide distance (0–1)
    springStiffness: 0.003, // Return speed
    springDamping: 0.08, // Oscillation reduction (0–1)
    bounceFactor: 0.6, // Edge bounce energy (0–1)
    snapDistance: 60, // Soft-return radius (px)
    snapThreshold: 5, // Soft-return max speed (px/frame)
};

const rotation = {
    // Drag pendulum
    dragTorqueScale: 0.12, // Drag-to-rotation strength
    dragSpringStiffness: 0.03, // Pull toward target angle
    dragDamping: 0.9, // Swing smoothing (0–1)
    // Free flight
    flightStiffness: 0.08, // Pull back to 0°
    flightDamping: 0.92, // Spin decay (0–1)
    flightVelocityCoupling: 0.15, // Velocity-to-tilt
};

const softReturn = {
    // Critically damped spring shared by position and rotation, so both arrive together
    stiffness: 0.012, // Pull toward the origin
    damping: 2 * Math.sqrt(0.012), // Friction that removes any overshoot
};

/**
 * Hook that adds draggable physics to an element.
 * Uses separate CSS translate/rotate properties so transform-origin
 * only affects rotation (not translation). Grab point = pivot.
 *
 * @param options - Physics configuration (elasticity, gravity, friction, etc.)
 * @returns Refs for the element, drag state, on-screen state, settle and impulse callbacks
 */
export function useDraggablePhysics(options?: PhysicsOptions) {
    const config = { ...defaults, ...options };
    const ref = useRef<HTMLDivElement>(null);
    const draggingRef = useRef(false);
    const settleRef = useRef<(() => void) | null>(null);
    const visibleRef = useRef(true);
    const impulseRef = useRef<((dvx: number, dvy: number, dav?: number) => void) | null>(null);
    const configRef = useRef(config);

    useEffect(() => {
        configRef.current = config;
    });

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        let x = 0,
            y = 0,
            vx = 0,
            vy = 0;
        let angle = 0,
            av = 0;
        let targetAngle = 0;
        let dragging = false;
        let animId: number | undefined;
        let dragAnimId: number | undefined;
        let dragStartMx = 0,
            dragStartMy = 0,
            dragStartOx = 0,
            dragStartOy = 0;
        let prevDragX = 0;

        const samples: PointerSample[] = [];

        let lastTime = 0;
        const dt = (now: number) => {
            const delta = lastTime ? Math.min((now - lastTime) / 16.67, 3) : 1;
            lastTime = now;
            return delta;
        };

        let originRect: DOMRect | null = null;
        let edgesHit = 0;
        let firstEdgeTime = 0;

        const apply = () => {
            el.style.translate = `${x}px ${y}px`;
            el.style.rotate = `${angle}deg`;
        };

        const cacheOrigin = () => {
            const rect = el.getBoundingClientRect();
            originRect = new DOMRect(rect.x - x, rect.y - y, rect.width, rect.height);
        };

        const stop = () => {
            if (animId !== undefined) {
                cancelAnimationFrame(animId);
                animId = undefined;
            }
            if (dragAnimId !== undefined) {
                cancelAnimationFrame(dragAnimId);
                dragAnimId = undefined;
            }
        };

        const settle = () => {
            if (dragAnimId !== undefined) {
                cancelAnimationFrame(dragAnimId);
                dragAnimId = undefined;
            }
            x = y = vx = vy = angle = av = 0;
            el.style.translate = "";
            el.style.rotate = "";
            el.style.transformOrigin = "";
            el.style.zIndex = "";
            el.style.willChange = "auto";
            animId = undefined;
        };
        settleRef.current = settle;

        const impulse = (dvx: number, dvy: number, dav?: number) => {
            if (dragging) return;
            vx += dvx;
            vy += dvy;
            if (dav !== undefined) av += dav;
            if (!originRect) cacheOrigin();
            el.style.willChange = "translate, rotate";
            el.style.zIndex = "50";
            if (animId === undefined) {
                lastTime = 0;
                edgesHit = 0;
                firstEdgeTime = 0;
                animId = requestAnimationFrame(animateLoop);
            }
        };
        impulseRef.current = impulse;

        const dragPendulum = (now: number) => {
            if (!dragging) return;
            const t = dt(now);

            const rawDx = x - prevDragX;
            const dx = Math.max(-20, Math.min(20, rawDx));
            prevDragX = x;
            const moveTorque = dx * rotation.dragTorqueScale * t;

            const diff = targetAngle - angle;
            av += diff * rotation.dragSpringStiffness * t + moveTorque;
            av *= Math.pow(rotation.dragDamping, t);
            angle += av * t;

            apply();
            dragAnimId = requestAnimationFrame(dragPendulum);
        };

        const animateLoop = (now: number) => {
            const c = configRef.current;
            const origin = originRect;
            if (!origin) return;
            const t = dt(now);

            const maxForce = 2;
            const fx = Math.max(-maxForce, Math.min(maxForce, -c.springStiffness * x * t));
            const fy = Math.max(-maxForce, Math.min(maxForce, -c.springStiffness * y * t));
            vx = (vx + fx) * Math.pow(c.friction, t) - c.springDamping * vx * t;
            vy = (vy + fy) * Math.pow(c.friction, t) - c.springDamping * vy * t;
            x += vx * t;
            y += vy * t;

            av += -rotation.flightStiffness * angle * t;
            av *= Math.pow(rotation.flightDamping, t);
            av += vx * rotation.flightVelocityCoupling * t;
            angle += av * t;

            const left = origin.left + x;
            const right = left + origin.width;
            const top = origin.top + y;
            const bottom = top + origin.height;
            const vw = window.innerWidth;
            const vh = window.innerHeight;

            let hitEdge = 0;
            if (left < 0) {
                x = -origin.left;
                vx = Math.abs(vx) * c.bounceFactor;
                hitEdge |= 1;
            } else if (right > vw) {
                x = vw - origin.left - origin.width;
                vx = -Math.abs(vx) * c.bounceFactor;
                hitEdge |= 2;
            }
            if (top < 0) {
                y = -origin.top;
                vy = Math.abs(vy) * c.bounceFactor;
                hitEdge |= 4;
            } else if (bottom > vh) {
                y = vh - origin.top - origin.height;
                vy = -Math.abs(vy) * c.bounceFactor;
                hitEdge |= 8;
            }

            if (hitEdge) {
                const now = performance.now();
                if (!edgesHit) firstEdgeTime = now;
                edgesHit |= hitEdge;
                if (edgesHit === 15 && now - firstEdgeTime < 1000) {
                    if (c.onAllEdges?.(el.getBoundingClientRect())) {
                        stop();
                        return;
                    }
                }
                if (now - firstEdgeTime >= 1000) {
                    edgesHit = hitEdge;
                    firstEdgeTime = now;
                }
            }

            if (
                Math.abs(vx) + Math.abs(vy) < 0.1 &&
                Math.abs(x) + Math.abs(y) < 0.5 &&
                Math.abs(angle) < 0.3 &&
                Math.abs(av) < 0.1
            ) {
                settle();
                return;
            }

            apply();
            animId = requestAnimationFrame(animateLoop);
        };

        const softLoop = (now: number) => {
            const t = dt(now);

            vx += (-softReturn.stiffness * x - softReturn.damping * vx) * t;
            vy += (-softReturn.stiffness * y - softReturn.damping * vy) * t;
            x += vx * t;
            y += vy * t;

            av += (-softReturn.stiffness * angle - softReturn.damping * av) * t;
            angle += av * t;

            if (
                Math.abs(x) + Math.abs(y) < 0.5 &&
                Math.abs(vx) + Math.abs(vy) < 0.1 &&
                Math.abs(angle) < 0.3 &&
                Math.abs(av) < 0.1
            ) {
                settle();
                return;
            }

            apply();
            animId = requestAnimationFrame(softLoop);
        };

        const computeVelocity = () => {
            if (samples.length < 2) return { vx: 0, vy: 0 };
            const now = samples[samples.length - 1];
            const start = samples.findLast((s) => now.time - s.time >= 80) ?? samples[0];
            const dt = now.time - start.time;
            if (dt === 0) return { vx: 0, vy: 0 };
            const scale = 16.67 / dt;
            return { vx: (now.x - start.x) * scale, vy: (now.y - start.y) * scale };
        };

        const noMotion = () => document.body.classList.contains("no-motion");

        const onPointerDown = (e: PointerEvent) => {
            if (e.button !== 0 || noMotion()) return;
            if (configRef.current.circular && !isInside(e.clientX, e.clientY)) return;
            e.preventDefault();
            el.setPointerCapture(e.pointerId);

            stop();
            dragging = true;
            draggingRef.current = true;
            edgesHit = 0;
            firstEdgeTime = 0;
            el.style.cursor = "grabbing";
            el.style.zIndex = "50";
            el.style.willChange = "translate, rotate";

            angle = 0;
            av = 0;
            el.style.rotate = "0deg";
            el.style.transformOrigin = "";

            const rect = el.getBoundingClientRect();

            const ox = e.clientX - rect.left;
            const oy = e.clientY - rect.top;
            el.style.transformOrigin = `${ox}px ${oy}px`;

            const dx = rect.width / 2 - ox;
            const dy = rect.height / 2 - oy;
            targetAngle = Math.atan2(dx, dy) * (180 / Math.PI);

            dragStartMx = e.clientX;
            dragStartMy = e.clientY;
            dragStartOx = x;
            dragStartOy = y;
            samples.length = 0;
            samples.push({ x: e.clientX, y: e.clientY, time: performance.now() });

            prevDragX = x;

            cacheOrigin();
            lastTime = 0;
            dragAnimId = requestAnimationFrame(dragPendulum);
        };

        const onPointerMove = (e: PointerEvent) => {
            if (!dragging) return;
            if (e.buttons === 0) {
                onPointerUp();
                return;
            }

            x = dragStartOx + (e.clientX - dragStartMx);
            y = dragStartOy + (e.clientY - dragStartMy);

            samples.push({ x: e.clientX, y: e.clientY, time: performance.now() });
            if (samples.length > 5) samples.shift();

            apply();
        };

        const onPointerUp = () => {
            if (!dragging) return;
            dragging = false;
            draggingRef.current = false;
            el.style.cursor = configRef.current.circular ? "" : "grab";

            if (dragAnimId !== undefined) {
                cancelAnimationFrame(dragAnimId);
                dragAnimId = undefined;
            }

            const c = configRef.current;
            const dist = Math.sqrt(x * x + y * y);
            const vel = computeVelocity();
            const speed = Math.sqrt(vel.vx * vel.vx + vel.vy * vel.vy);

            vx = vel.vx;
            vy = vel.vy;

            lastTime = 0;
            if (dist < c.snapDistance && speed < c.snapThreshold) {
                animId = requestAnimationFrame(softLoop);
            } else {
                animId = requestAnimationFrame(animateLoop);
            }
        };

        let resizeRaf: number | undefined;
        const onResize = () => {
            if (resizeRaf !== undefined) return;
            resizeRaf = requestAnimationFrame(() => {
                resizeRaf = undefined;
                cacheOrigin();
            });
        };

        // The walls are measured from where the element rests, a scrolled page sends it home
        const onPageScroll = (e: Event) => {
            const scroller = e.target;
            if (dragging) return;
            if (!(scroller instanceof Node) || !scroller.contains(el)) return;

            originRect = null;
            if (animId === undefined) return;

            stop();
            settle();
        };

        const isInside = (ex: number, ey: number) => {
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) return true;

            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const radius = Math.min(r.width, r.height) / 2;
            const dx = ex - cx;
            const dy = ey - cy;
            return dx * dx + dy * dy <= radius * radius;
        };

        const onHover = (e: PointerEvent) => {
            if (dragging || noMotion()) return;
            el.style.cursor = isInside(e.clientX, e.clientY) ? "grab" : "";
        };

        const applyInteractive = (on: boolean) => {
            el.style.cursor = on && !configRef.current.circular ? "grab" : "";
            el.style.touchAction = on ? "none" : "";
            el.style.userSelect = on ? "none" : "";
        };

        applyInteractive(!noMotion());

        const observer = new MutationObserver(() => {
            const off = noMotion();
            applyInteractive(!off);
            if (off && dragging) {
                dragging = false;
                draggingRef.current = false;
                stop();
                settle();
            }
        });
        observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

        const visibility = new IntersectionObserver(
            ([entry]) => {
                visibleRef.current = entry.isIntersecting;
                if (!entry.isIntersecting && (animId !== undefined || dragging)) {
                    if (dragging) {
                        dragging = false;
                        draggingRef.current = false;
                        if (dragAnimId !== undefined) {
                            cancelAnimationFrame(dragAnimId);
                            dragAnimId = undefined;
                        }
                        const vel = computeVelocity();
                        vx = vel.vx;
                        vy = vel.vy;
                        cacheOrigin();
                        lastTime = 0;
                        animId = requestAnimationFrame(animateLoop);
                    } else {
                        stop();
                        settle();
                    }
                }
            },
            { threshold: 0 }
        );
        visibility.observe(el);

        const onTouchStart = (e: TouchEvent) => {
            if (noMotion()) return;
            e.stopPropagation();
        };

        const onHide = () => {
            if (document.hidden) onPointerUp();
        };

        const circular = configRef.current.circular;
        el.addEventListener("pointerdown", onPointerDown);
        el.addEventListener("lostpointercapture", onPointerUp);
        if (circular) el.addEventListener("pointermove", onHover);
        el.addEventListener("touchstart", onTouchStart, { passive: true });
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerUp);
        window.addEventListener("blur", onPointerUp);
        window.addEventListener("resize", onResize);
        document.addEventListener("scroll", onPageScroll, { capture: true, passive: true });
        document.addEventListener("visibilitychange", onHide);

        return () => {
            visibility.disconnect();
            observer.disconnect();
            el.removeEventListener("pointerdown", onPointerDown);
            el.removeEventListener("lostpointercapture", onPointerUp);
            if (circular) el.removeEventListener("pointermove", onHover);
            el.removeEventListener("touchstart", onTouchStart);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerUp);
            window.removeEventListener("pointercancel", onPointerUp);
            window.removeEventListener("blur", onPointerUp);
            window.removeEventListener("resize", onResize);
            document.removeEventListener("scroll", onPageScroll, true);
            document.removeEventListener("visibilitychange", onHide);
            if (resizeRaf !== undefined) cancelAnimationFrame(resizeRaf);
            stop();
            el.style.translate = "";
            el.style.rotate = "";
            el.style.transformOrigin = "";
            el.style.willChange = "";
            el.style.zIndex = "";
            el.style.cursor = "";
            el.style.touchAction = "";
            el.style.userSelect = "";
        };
    }, []);

    return {
        ref,
        isDragging: draggingRef,
        isVisible: visibleRef,
        settle: settleRef,
        impulse: impulseRef,
    };
}
