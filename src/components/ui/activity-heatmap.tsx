"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { CSSProperties, KeyboardEvent, ReactNode } from "react";
import styles from "@/components/ui/activity-heatmap.module.css";

export interface ActivityDay { date: string; count: number }
export interface ActivityHeatmapProps { days: ActivityDay[]; label: string; period: string; unit?: { one: string; other: string }; thresholds?: [number, number, number]; weekStartsOn?: 0 | 1; selectedDate?: string | null; onSelectDate?: (date: string) => void; actions?: ReactNode; locale?: string; className?: string }
const DAY = 86_400_000;
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const toIso = (time: number) => new Date(time).toISOString().slice(0, 10);

export function ActivityHeatmap({ days, label, period, unit = { one: "contribution", other: "contributions" }, thresholds, weekStartsOn = 0, selectedDate, onSelectDate, actions, locale = "en-US", className }: ActivityHeatmapProps) {
  const reduced = useReducedMotion();
  const [highlight, setHighlight] = useState<number | null>(null);
  const model = useMemo(() => {
    const valid = days.map((day) => ({ ...day, time: toUtc(day.date) })).filter((day) => Number.isFinite(day.time));
    const start = valid.length ? Math.min(...valid.map((day) => day.time)) : toUtc("2025-01-01");
    const length = valid.length ? Math.round((Math.max(...valid.map((day) => day.time)) - start) / DAY) + 1 : 0;
    const counts = Array.from({ length }, () => 0);
    valid.forEach((day) => { const index = Math.round((day.time - start) / DAY); if (index >= 0 && index < length) counts[index] += Math.max(0, day.count); });
    const max = Math.max(0, ...counts);
    const bounds = thresholds ?? [Math.max(1, Math.ceil(max * .25)), Math.max(2, Math.ceil(max * .5)), Math.max(3, Math.ceil(max * .75))] as [number, number, number];
    const levels = counts.map((count) => count === 0 ? 0 : count <= bounds[0] ? 1 : count <= bounds[1] ? 2 : count <= bounds[2] ? 3 : 4);
    const lead = (new Date(start).getUTCDay() - weekStartsOn + 7) % 7;
    const weeks = Math.ceil((lead + length) / 7);
    const formatter = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
    const months: { label: string; col: number }[] = [];
    for (let index = 0; index < length; index++) { const date = new Date(start + index * DAY); if (index === 0 || date.getUTCDate() === 1) months.push({ label: formatter.format(date), col: Math.floor((lead + index) / 7) }); }
    return { start, length, lead, weeks, counts, levels, months, total: counts.reduce((sum, count) => sum + count, 0) };
  }, [days, locale, thresholds, weekStartsOn]);
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }), [locale]);
  const selectedIndex = selectedDate ? Math.round((toUtc(selectedDate) - model.start) / DAY) : -1;
  const focusCell = (index: number) => document.querySelector<HTMLElement>(`[data-heatmap-index="${index}"]`)?.focus();
  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => { const target = (event.target as HTMLElement).closest<HTMLElement>("[data-heatmap-index]"); if (!target) return; const index = Number(target.dataset.heatmapIndex); const moves: Record<string, number> = { ArrowUp: index - 1, ArrowDown: index + 1, ArrowLeft: index - 7, ArrowRight: index + 7, Home: 0, End: model.length - 1 }; if (event.key in moves) { event.preventDefault(); focusCell(Math.min(Math.max(moves[event.key], 0), model.length - 1)); } };
  const noun = model.total === 1 ? unit.one : unit.other;
  return <div className={[styles.root, className].filter(Boolean).join(" ")}><div className={styles.header}><p className={styles.summary}><span className={styles.total}>{model.total.toLocaleString(locale)} {noun}</span> in {period}</p>{actions ? <div className={styles.actions}>{actions}</div> : null}</div><div className={styles.scroller}><div className={styles.canvas} style={{ "--weeks": model.weeks } as CSSProperties}><div className={styles.months} aria-hidden="true">{model.months.map((month, index) => <span key={`${month.label}-${index}`} className={styles.month} style={{ "--col": month.col } as CSSProperties}>{month.label}</span>)}</div><div className={styles.weekdays} aria-hidden="true">{["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, index) => <span key={day} className={styles.weekday}>{index % 2 ? day.slice(0, 1) : ""}</span>)}</div><div role="grid" aria-label={label} className={styles.grid} onKeyDown={handleKey}>{Array.from({ length: model.weeks * 7 }, (_, slot) => { const index = slot - model.lead; if (index < 0 || index >= model.length) return <span key={slot} className={styles.cell} data-empty="" aria-hidden="true" />; const count = model.counts[index]; const date = new Date(model.start + index * DAY); const iso = toIso(date.getTime()); const level = model.levels[index]; return <motion.span key={iso} role="gridcell" tabIndex={index === (selectedIndex >= 0 ? selectedIndex : model.length - 1) ? 0 : -1} data-heatmap-index={index} className={styles.cell} data-level={highlight === null || highlight === level ? level : 0} aria-selected={selectedDate ? iso === selectedDate : undefined} aria-label={`${count || "No"} ${count === 1 ? unit.one : unit.other}, ${dateFormatter.format(date)}`} onMouseEnter={() => setHighlight(level)} onMouseLeave={() => setHighlight(null)} onFocus={() => setHighlight(level)} onBlur={() => setHighlight(null)} onClick={() => onSelectDate?.(iso)} initial={reduced ? false : { opacity: 0, scale: .7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduced ? 0 : Math.min(slot * .004, .42), duration: reduced ? .1 : .25 }} />; })}</div></div></div><div className={styles.legend}><span className={styles.caption}>{highlight === null ? "" : "Highlighted activity level"}</span><span className={styles.scale}><span>Less</span><span className={styles.swatches}>{[0, 1, 2, 3, 4].map((level) => <button key={level} type="button" className={styles.swatch} data-level-key={level} aria-label={`Highlight level ${level}`} aria-pressed={highlight === level} onClick={() => setHighlight((current) => current === level ? null : level)} />)}</span><span>More</span></span></div></div>;
}
export default ActivityHeatmap;
