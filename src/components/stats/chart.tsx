"use client";

import { X } from "lucide-react";
import { type MouseEvent, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Expand } from "@/components/ui/expand";
import { Sideways, sidewaysFrame } from "@/components/ui/sideways";
import { Skeleton } from "@/components/ui/skeleton";
import type { ActivityWeek } from "@/hooks/api";
import { useT } from "@/i18n/provider";
import { cn } from "@/lib/utils";

const monthKeys = [
    "chart.month.1",
    "chart.month.2",
    "chart.month.3",
    "chart.month.4",
    "chart.month.5",
    "chart.month.6",
    "chart.month.7",
    "chart.month.8",
    "chart.month.9",
    "chart.month.10",
    "chart.month.11",
    "chart.month.12",
] as const;

type Translate = ReturnType<typeof useT<"stats">>;

const pad = { top: 20, right: 20, bottom: 30, left: 45 };
const W = 800;
const H = 300;
const chartW = W - pad.left - pad.right;
const chartH = H - pad.top - pad.bottom;

/**
 * Prepare chart data: drop incomplete last week, compute paths and labels.
 *
 * @param t - Translates the messages of the stats page
 * @param data - Weekly activity data from API
 * @returns The weeks, the scales, the paths and the labels, or null when there is nothing to draw
 */
function prepareChartData(t: Translate, data?: ActivityWeek[]) {
    if (!data || data.length === 0) return null;

    const lastWeek = data[data.length - 1];
    const weeks = lastWeek.days.length < 7 ? data.slice(0, -1) : data;
    if (weeks.length === 0) return null;

    const maxY = Math.max(...weeks.map((w) => w.total), 1);
    const ticks = 4;

    function x(i: number) {
        return pad.left + (i / (weeks.length - 1)) * chartW;
    }

    function y(val: number) {
        return pad.top + chartH - (val / maxY) * chartH;
    }

    const linePath = weeks.map((w, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(w.total)}`).join(" ");
    const areaPath = `${linePath} L ${x(weeks.length - 1)} ${y(0)} L ${x(0)} ${y(0)} Z`;

    const minLabelGap = 40;
    const monthLabels: { x: number; label: string }[] = [];
    let lastMonth = -1;
    let lastLabelX = -Infinity;
    for (let i = 0; i < weeks.length; i++) {
        const month = new Date(weeks[i].week).getMonth();
        if (month !== lastMonth && x(i) - lastLabelX >= minLabelGap) {
            monthLabels.push({ x: x(i), label: t(monthKeys[month]) });
            lastMonth = month;
            lastLabelX = x(i);
        }
    }

    function formatDate(dateStr: string) {
        const d = new Date(dateStr);
        return t("chart.day", { day: d.getDate(), month: t(monthKeys[d.getMonth()]) });
    }

    function formatWeekRange(week: (typeof weeks)[number]) {
        const start = week.days[0]?.date ?? week.week;
        const end = week.days[week.days.length - 1]?.date ?? week.week;
        return `${formatDate(start)} \u2014 ${formatDate(end)}`;
    }

    return { weeks, maxY, ticks, x, y, linePath, areaPath, monthLabels, formatWeekRange };
}

/**
 * The SVG chart rendering, used both inline and inside the dialog.
 *
 * @param props - Chart props
 * @param props.chart - Prepared chart data
 * @param props.hovered - Index of the hovered week, or null
 * @param props.setHovered - Sets the hovered week
 * @returns The rendered SVG
 */
function ChartSvg({
    chart,
    hovered,
    setHovered,
}: {
    chart: NonNullable<ReturnType<typeof prepareChartData>>;
    hovered: number | null;
    setHovered: (i: number | null) => void;
}) {
    const t = useT("stats");
    const { weeks, maxY, ticks, x, y, linePath, areaPath, monthLabels, formatWeekRange } = chart;

    return (
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" preserveAspectRatio="xMidYMid meet">
            {/* Grid lines */}
            {Array.from({ length: ticks + 1 }, (_, i) => {
                const val = Math.round((maxY / ticks) * i);
                const yPos = y(val);
                return (
                    <g key={i}>
                        <line
                            x1={pad.left}
                            x2={W - pad.right}
                            y1={yPos}
                            y2={yPos}
                            className="stroke-border"
                            strokeDasharray="4 4"
                            strokeWidth={1}
                        />
                        <text
                            x={pad.left - 8}
                            y={yPos + 4}
                            textAnchor="end"
                            fontSize={11}
                            className="fill-muted-foreground"
                        >
                            {val}
                        </text>
                    </g>
                );
            })}

            {/* X-axis month labels */}
            {monthLabels.map(({ x: mx, label }) => (
                <text
                    key={`${label}-${mx}`}
                    x={mx}
                    y={H - 6}
                    textAnchor="middle"
                    fontSize={11}
                    className="fill-muted-foreground"
                >
                    {label}
                </text>
            ))}

            {/* Area fill */}
            <path d={areaPath} fill="var(--color-chart-1)" opacity={0.15} />

            {/* Line stroke */}
            <path d={linePath} fill="none" stroke="var(--color-chart-1)" strokeWidth={2} />

            {/* Data points on hover */}
            {hovered !== null && (
                <>
                    <line
                        x1={0}
                        x2={0}
                        y1={pad.top}
                        y2={pad.top + chartH}
                        stroke="var(--color-chart-1)"
                        strokeWidth={1}
                        strokeDasharray="4 4"
                        opacity={0.5}
                        className="chart-track"
                        style={{ transform: `translateX(${x(hovered)}px)` }}
                    />
                    <circle
                        cx={0}
                        cy={0}
                        r={4}
                        fill="var(--color-chart-1)"
                        className="chart-track"
                        style={{
                            transform: `translate(${x(hovered)}px, ${y(weeks[hovered].total)}px)`,
                        }}
                    />
                    {/* Tooltip background + text */}
                    {(() => {
                        const tooltipW = 220;
                        const tooltipH = 36;
                        const tx = Math.max(
                            pad.left,
                            Math.min(x(hovered) - tooltipW / 2, W - pad.right - tooltipW)
                        );
                        const ty = Math.max(pad.top, y(weeks[hovered].total) - tooltipH - 12);
                        return (
                            <g
                                className="chart-track"
                                style={{ transform: `translate(${tx}px, ${ty}px)` }}
                            >
                                <g className="chart-tooltip">
                                    <rect
                                        x={0}
                                        y={0}
                                        width={tooltipW}
                                        height={tooltipH}
                                        rx={6}
                                        className="fill-card stroke-border"
                                    />
                                    <text
                                        x={tooltipW / 2}
                                        y={14}
                                        textAnchor="middle"
                                        fontSize={10}
                                        className="fill-muted-foreground"
                                    >
                                        {formatWeekRange(weeks[hovered])}
                                    </text>
                                    <text
                                        x={tooltipW / 2}
                                        y={28}
                                        textAnchor="middle"
                                        fontSize={11}
                                        fontWeight={500}
                                        className="fill-foreground"
                                    >
                                        {t("chart.count", { count: weeks[hovered].total })}
                                    </text>
                                </g>
                            </g>
                        );
                    })()}
                </>
            )}

            {/* Invisible hover rects */}
            {weeks.map((_, i) => (
                <rect
                    key={i}
                    x={x(i) - chartW / weeks.length / 2}
                    y={pad.top}
                    width={chartW / weeks.length}
                    height={chartH}
                    fill="transparent"
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                />
            ))}
        </svg>
    );
}

/**
 * Pure SVG area chart showing GitHub contributions over ~52 weeks.
 * Clickable to open a larger dialog view.
 *
 * @param props - Chart props
 * @param props.data - Weekly activity data from API
 * @param props.loading - Whether data is still loading
 * @returns The rendered activity chart
 */
export function ActivityChart({ data, loading }: { data?: ActivityWeek[]; loading: boolean }) {
    const [hovered, setHovered] = useState<number | null>(null);
    const [dialogHovered, setDialogHovered] = useState<number | null>(null);
    const [open, setOpen] = useState(false);
    const t = useT("stats");

    if (loading || !data) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="text-sm font-medium">{t("chart.title")}</CardTitle>
                </CardHeader>
                <CardContent>
                    <Skeleton className="aspect-[8/3] w-full rounded-lg" />
                </CardContent>
            </Card>
        );
    }

    const chart = prepareChartData(t, data);
    if (!chart) return null;

    return (
        <>
            <Card
                className="group relative pb-3 lg:pb-4 max-sm:cursor-pointer"
                onClick={() => {
                    if (window.innerWidth < 640) setOpen(true);
                }}
            >
                <CardHeader>
                    <CardTitle className="text-sm font-medium">{t("chart.title")}</CardTitle>
                </CardHeader>
                <CardContent className="p-3 sm:p-2 lg:p-0">
                    <ChartSvg chart={chart} hovered={hovered} setHovered={setHovered} />
                </CardContent>
                <Expand className="rounded-xl sm:hidden" />
            </Card>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent
                    aria-describedby={undefined}
                    showCloseButton={false}
                    className={cn(
                        "grid-cols-[minmax(0,1fr)] gap-3 p-2 sm:gap-3 sm:p-2",
                        sidewaysFrame
                    )}
                >
                    <Sideways ratio={W / H} reserve="5rem">
                        <ChartSvg
                            chart={chart}
                            hovered={dialogHovered}
                            setHovered={setDialogHovered}
                        />
                    </Sideways>
                    <div className="flex items-center gap-2 pl-2 text-sm text-muted-foreground">
                        <DialogTitle className="min-w-0 flex-1 truncate text-sm font-normal">
                            {t("chart.title")}
                        </DialogTitle>
                        <DialogClose
                            aria-label={t("chart.close")}
                            className={cn(
                                buttonVariants({ variant: "ghost", size: "icon" }),
                                "shrink-0"
                            )}
                        >
                            <X className="h-4 w-4" />
                        </DialogClose>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}

/**
 * Tiny sparkline SVG for inline display.
 * Shows the last N weeks of activity as a small area chart.
 *
 * @param props - Sparkline props
 * @param props.data - Weekly activity data
 * @param props.className - Optional wrapper class
 * @param props.interactive - Enable hover tooltip
 * @returns The rendered sparkline
 */
export function Sparkline({
    data,
    className,
    interactive,
}: {
    data?: ActivityWeek[];
    className?: string;
    interactive?: boolean;
}) {
    const [hovered, setHovered] = useState<number | null>(null);

    if (!data || data.length === 0) return null;

    const lastW = data[data.length - 1];
    const weeks = lastW.days.length < 7 ? data.slice(0, -1) : data;

    if (weeks.length === 0) return null;

    const w = 400;
    const h = 50;
    const inset = 2;

    const maxY = Math.max(...weeks.map((d) => d.total), 1);

    function sx(i: number) {
        return inset + (i / (weeks.length - 1)) * (w - inset * 2);
    }

    function sy(val: number) {
        return inset + (h - inset * 2) - (val / maxY) * (h - inset * 2);
    }

    const line = weeks.map((d, i) => `${i === 0 ? "M" : "L"} ${sx(i)} ${sy(d.total)}`).join(" ");
    const area = `${line} L ${sx(weeks.length - 1)} ${sy(0)} L ${sx(0)} ${sy(0)} Z`;

    const xPct = (i: number) => (sx(i) / w) * 100;
    const yPct = (val: number) => (sy(val) / h) * 100;

    const pick = (event: MouseEvent<SVGSVGElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - box.left) / box.width) * w;
        const index = Math.round(((x - inset) / (w - inset * 2)) * (weeks.length - 1));
        setHovered(Math.min(weeks.length - 1, Math.max(0, index)));
    };

    return (
        <div className={`relative ${className || ""}`}>
            <svg
                viewBox={`0 0 ${w} ${h}`}
                preserveAspectRatio="none"
                className="w-full h-full"
                onMouseMove={interactive ? pick : undefined}
                onMouseLeave={interactive ? () => setHovered(null) : undefined}
            >
                <path d={area} fill="var(--color-chart-1)" opacity={0.15} />
                <path
                    d={line}
                    fill="none"
                    stroke="var(--color-chart-1)"
                    strokeWidth={1.5}
                    vectorEffect="non-scaling-stroke"
                />
                {interactive && hovered !== null && (
                    <line
                        x1={sx(hovered)}
                        x2={sx(hovered)}
                        y1={0}
                        y2={h}
                        stroke="var(--color-chart-1)"
                        strokeWidth={1}
                        opacity={0.4}
                        vectorEffect="non-scaling-stroke"
                    />
                )}
            </svg>
            {interactive && hovered !== null && (
                <>
                    <span
                        className="chart-track absolute size-1.5 rounded-full bg-[var(--color-chart-1)] pointer-events-none -translate-x-1/2 -translate-y-1/2"
                        style={{
                            left: `${xPct(hovered)}%`,
                            top: `${yPct(weeks[hovered].total)}%`,
                        }}
                    />
                    <div
                        className="chart-track chart-tooltip absolute -top-8 pointer-events-none bg-card border rounded-md px-2 py-1 text-[10px] text-foreground shadow-sm whitespace-nowrap -translate-x-1/2"
                        style={{ left: `${xPct(hovered)}%` }}
                    >
                        {weeks[hovered].total} contributions
                    </div>
                </>
            )}
        </div>
    );
}
