/**
 * Pure schedule logic: no DOM, no Home Assistant. Everything here is unit-tested.
 *
 * Times are minutes since midnight (0 … 1440). Home Assistant stores "HH:MM:SS"
 * strings and uses "24:00:00" for the end of the day.
 */

export const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
export type DayKey = (typeof DAYS)[number];
export const DAY_MINUTES = 1440;

export type BlockData = Record<string, string | number | boolean>;

export interface Block {
  from: number;
  to: number;
  data?: BlockData;
}

export type Week = Record<DayKey, Block[]>;

/** How days are grouped while editing, like in the tado app. */
export type GroupMode = "all" | "weekdays" | "each";

/** Raw time range as Home Assistant sends and expects it. */
export interface RawRange {
  from: string;
  to: string;
  data?: BlockData;
}
export type RawWeek = Partial<Record<DayKey, RawRange[]>>;

// ---------- conversion ----------

export function parseTime(value: string): number {
  const [h, m] = value.split(":").map((p) => parseInt(p, 10));
  const minutes = (h || 0) * 60 + (m || 0);
  return Math.max(0, Math.min(DAY_MINUTES, minutes));
}

export function formatTime(minutes: number, seconds = true): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return seconds ? `${hm}:00` : hm;
}

export function emptyWeek(): Week {
  return Object.fromEntries(DAYS.map((d) => [d, []])) as unknown as Week;
}

export function fromRaw(raw: RawWeek | undefined): Week {
  const week = emptyWeek();
  for (const day of DAYS) {
    const ranges = raw?.[day] ?? [];
    week[day] = sortBlocks(
      ranges
        .map((r) => ({ from: parseTime(r.from), to: parseTime(r.to), ...(r.data && Object.keys(r.data).length ? { data: { ...r.data } } : {}) }))
        .filter((b) => b.to > b.from),
    );
  }
  return week;
}

export function toRaw(week: Week): Record<DayKey, RawRange[]> {
  const out = {} as Record<DayKey, RawRange[]>;
  for (const day of DAYS) {
    out[day] = sortBlocks(week[day]).map((b) => ({
      from: formatTime(b.from),
      to: formatTime(b.to),
      ...(b.data && Object.keys(b.data).length ? { data: { ...b.data } } : {}),
    }));
  }
  return out;
}

// ---------- helpers ----------

export function sortBlocks(blocks: Block[]): Block[] {
  return [...blocks].sort((a, b) => a.from - b.from);
}

export function cloneWeek(week: Week): Week {
  const out = emptyWeek();
  for (const day of DAYS) out[day] = week[day].map((b) => ({ ...b, ...(b.data ? { data: { ...b.data } } : {}) }));
  return out;
}

export function snap(minutes: number, step: number): number {
  return Math.max(0, Math.min(DAY_MINUTES, Math.round(minutes / step) * step));
}

function sameData(a?: BlockData, b?: BlockData): boolean {
  const ka = Object.keys(a ?? {});
  const kb = Object.keys(b ?? {});
  if (ka.length !== kb.length) return false;
  return ka.every((k) => a![k] === b![k]);
}

export function sameDay(a: Block[], b: Block[]): boolean {
  if (a.length !== b.length) return false;
  const sa = sortBlocks(a);
  const sb = sortBlocks(b);
  return sa.every((x, i) => x.from === sb[i].from && x.to === sb[i].to && sameData(x.data, sb[i].data));
}

export function weeksEqual(a: Week, b: Week): boolean {
  return DAYS.every((d) => sameDay(a[d], b[d]));
}

// ---------- grouping ----------

/** The day groups for a mode. Each group is edited as one. */
export function groupsFor(mode: GroupMode): DayKey[][] {
  if (mode === "all") return [[...DAYS]];
  if (mode === "weekdays") return [["monday", "tuesday", "wednesday", "thursday", "friday"], ["saturday"], ["sunday"]];
  return DAYS.map((d) => [d]);
}

/** Pick the simplest mode that shows the week without losing anything. */
export function detectMode(week: Week): GroupMode {
  const allSame = DAYS.every((d) => sameDay(week[d], week.monday));
  if (allSame) return "all";
  const workSame = (["tuesday", "wednesday", "thursday", "friday"] as DayKey[]).every((d) => sameDay(week[d], week.monday));
  return workSame ? "weekdays" : "each";
}

/** Days whose plan would be replaced when switching to `mode` (they differ from the first day of their group). */
export function daysOverwrittenBy(week: Week, mode: GroupMode): DayKey[] {
  const lost: DayKey[] = [];
  for (const group of groupsFor(mode)) {
    for (const day of group.slice(1)) if (!sameDay(week[day], week[group[0]])) lost.push(day);
  }
  return lost;
}

/** Make every day of each group equal to the group's first day. */
export function applyMode(week: Week, mode: GroupMode): Week {
  const out = cloneWeek(week);
  for (const group of groupsFor(mode)) for (const day of group.slice(1)) out[day] = cloneWeek(week)[group[0]];
  return out;
}

/** Set the same blocks on several days. */
export function setDays(week: Week, days: DayKey[], blocks: Block[]): Week {
  const out = cloneWeek(week);
  for (const day of days) out[day] = sortBlocks(blocks).map((b) => ({ ...b, ...(b.data ? { data: { ...b.data } } : {}) }));
  return out;
}

// ---------- editing a single day ----------

/** Free room around `index` (or around a time when index is -1): the limits a block may grow to. */
export function freeRange(blocks: Block[], index: number, at?: number): { min: number; max: number } {
  const sorted = sortBlocks(blocks);
  let min = 0;
  let max = DAY_MINUTES;
  if (index >= 0) {
    const self = blocks[index];
    for (const b of sorted) {
      if (b === self) continue;
      if (b.to <= self.from) min = Math.max(min, b.to);
      if (b.from >= self.to) max = Math.min(max, b.from);
    }
    return { min, max };
  }
  const t = at ?? 0;
  for (const b of sorted) {
    if (b.to <= t) min = Math.max(min, b.to);
    if (b.from > t) max = Math.min(max, b.from);
  }
  return { min, max };
}

export function blockAt(blocks: Block[], minute: number): number {
  return blocks.findIndex((b) => minute >= b.from && minute < b.to);
}

/**
 * Put a block in, like tado does: anything it overlaps is shortened, split or removed.
 * Returns the new list (sorted) and the index of the inserted block.
 */
export function placeBlock(blocks: Block[], block: Block, replaceIndex = -1): { blocks: Block[]; index: number } {
  const rest = blocks.filter((_, i) => i !== replaceIndex);
  const out: Block[] = [];
  for (const b of rest) {
    if (b.to <= block.from || b.from >= block.to) {
      out.push(b);
      continue;
    }
    if (b.from < block.from) out.push({ ...b, to: block.from });
    if (b.to > block.to) out.push({ ...b, from: block.to });
  }
  const placed = { ...block };
  out.push(placed);
  const sorted = sortBlocks(out.filter((b) => b.to > b.from));
  return { blocks: sorted, index: sorted.indexOf(placed) };
}

/** Move a block by `delta` minutes, staying inside its free room and keeping its length. */
export function moveBlock(blocks: Block[], index: number, delta: number): Block[] {
  const b = blocks[index];
  const { min, max } = freeRange(blocks, index);
  const len = b.to - b.from;
  const from = Math.max(min, Math.min(max - len, b.from + delta));
  return blocks.map((x, i) => (i === index ? { ...x, from, to: from + len } : x));
}

/** Change start or end of a block, staying inside its free room and at least `minLen` long. */
export function resizeBlock(blocks: Block[], index: number, edge: "from" | "to", value: number, minLen: number): Block[] {
  const b = blocks[index];
  const { min, max } = freeRange(blocks, index);
  const out = { ...b };
  if (edge === "from") out.from = Math.max(min, Math.min(b.to - minLen, value));
  else out.to = Math.min(max, Math.max(b.from + minLen, value));
  return blocks.map((x, i) => (i === index ? out : x));
}

/** Block painted from `a` to `b` (either order) inside the free gap at `a`. Null when there is no room. */
export function paintBlock(blocks: Block[], a: number, b: number, minLen: number, data?: BlockData): Block | null {
  if (blockAt(blocks, a) >= 0) return null;
  const { min, max } = freeRange(blocks, -1, a);
  let from = Math.max(min, Math.min(a, b));
  let to = Math.min(max, Math.max(a, b));
  if (to - from < minLen) {
    to = Math.min(max, from + minLen);
    if (to - from < minLen) from = Math.max(min, to - minLen);
  }
  if (to - from < minLen) return null;
  return { from, to, ...(data ? { data: { ...data } } : {}) };
}

export function removeBlock(blocks: Block[], index: number): Block[] {
  return blocks.filter((_, i) => i !== index);
}

// ---------- reading the plan ----------

export interface NowInfo {
  day: number; // 0 = monday
  minute: number;
}

/** Current weekday and minute in a time zone (Home Assistant's server zone). */
export function nowIn(timeZone: string | undefined, date = new Date()): NowInfo {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(get("weekday"));
    return { day: day < 0 ? 0 : day, minute: parseInt(get("hour"), 10) * 60 + parseInt(get("minute"), 10) };
  } catch {
    const d = (date.getDay() + 6) % 7;
    return { day: d, minute: date.getHours() * 60 + date.getMinutes() };
  }
}

export interface Status {
  active: Block | null;
  /** When the current state ends: day offset (0 = today) and minute. Null if it never changes. */
  until: { dayOffset: number; minute: number } | null;
  /** The next block that starts (only when nothing is active). */
  next: Block | null;
}

/** What is active now and until when. Adjacent blocks with the same data count as one. */
export function status(week: Week, now: NowInfo): Status {
  const today = week[DAYS[now.day]];
  const idx = blockAt(today, now.minute);
  if (idx >= 0) {
    const active = today[idx];
    let end = active.to;
    let offset = 0;
    // follow joined blocks with the same value, also over midnight
    for (let guard = 0; guard < 7 * 96; guard++) {
      const sameDayKey = DAYS[(now.day + offset) % 7];
      const nextKey = DAYS[(now.day + offset + 1) % 7];
      const joined =
        end === DAY_MINUTES
          ? week[nextKey].find((b) => b.from === 0 && sameData(b.data, active.data))
          : week[sameDayKey].find((b) => b.from === end && sameData(b.data, active.data));
      if (!joined) break;
      if (end === DAY_MINUTES) offset += 1;
      if (offset >= 7) return { active, until: null, next: null };
      end = joined.to;
    }
    return end === DAY_MINUTES
      ? { active, until: { dayOffset: offset + 1, minute: 0 }, next: null }
      : { active, until: { dayOffset: offset, minute: end }, next: null };
  }
  for (let offset = 0; offset < 8; offset++) {
    const day = sortBlocks(week[DAYS[(now.day + offset) % 7]]);
    const next = day.find((b) => (offset === 0 ? b.from > now.minute : true));
    if (next) return { active: null, until: { dayOffset: offset, minute: next.from }, next };
  }
  return { active: null, until: null, next: null };
}

// ---------- values and colours ----------

export interface ValueConfig {
  key: string;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  default?: number;
}

export function blockValue(block: Block, key: string | undefined): number | string | boolean | undefined {
  if (!key) return undefined;
  return block.data?.[key];
}

/** Lowest and highest numeric value the plan uses for `key`. */
export function valueRange(week: Week | undefined, key: string | undefined): { min: number; max: number } | null {
  if (!week || !key) return null;
  let min = Infinity;
  let max = -Infinity;
  for (const day of DAYS)
    for (const b of week[day]) {
      const v = b.data?.[key];
      if (typeof v === "number") {
        min = Math.min(min, v);
        max = Math.max(max, v);
      }
    }
  return min <= max ? { min, max } : null;
}

/**
 * 0 … 1 position of a value for the colour scale. The scale spans the values the plan
 * really uses (so 19 °C and 21 °C look different), falling back to the configured min/max.
 */
export function valuePosition(value: unknown, cfg: ValueConfig | undefined, used?: { min: number; max: number } | null): number | null {
  if (!cfg || typeof value !== "number") return null;
  let min = used?.min ?? cfg.min ?? 0;
  let max = used?.max ?? cfg.max ?? 100;
  if (used && used.max - used.min < 1e-9) return 0.6;
  if (max <= min) return 0.5;
  return Math.max(0, Math.min(1, (value - min) / (max - min)));
}

/** Read the value key the plan already uses, when the card was not told one. */
export function detectValueKey(week: Week): string | undefined {
  const counts = new Map<string, number>();
  for (const day of DAYS)
    for (const b of week[day])
      for (const [k, v] of Object.entries(b.data ?? {})) if (typeof v === "number") counts.set(k, (counts.get(k) ?? 0) + 1);
  let best: string | undefined;
  let bestCount = 0;
  for (const [k, c] of counts) if (c > bestCount) [best, bestCount] = [k, c];
  return best;
}

/** Ready-made settings for the two common kinds of value. */
export const KNOWN_VALUES: Record<"temperature" | "brightness", Required<ValueConfig>> = {
  temperature: { key: "temperature", unit: "°C", min: 5, max: 30, step: 0.5, default: 20 },
  brightness: { key: "brightness", unit: "%", min: 0, max: 100, step: 5, default: 80 },
};

/**
 * Change what the blocks of a plan carry. The old value is removed, and with a new
 * key every block gets `fallback` unless it already holds a number there. Other
 * data of a block is left alone.
 */
export function retypeWeek(week: Week, oldKey: string | undefined, newKey: string | undefined, fallback?: number): Week {
  const out = cloneWeek(week);
  for (const day of DAYS)
    out[day] = out[day].map((b) => {
      const data: BlockData = { ...(b.data ?? {}) };
      if (oldKey && oldKey !== newKey) delete data[oldKey];
      if (newKey && typeof data[newKey] !== "number" && fallback !== undefined) data[newKey] = fallback;
      const { data: _drop, ...rest } = b;
      return Object.keys(data).length ? { ...rest, data } : rest;
    });
  return out;
}

// ---------- templates ----------

export interface Template {
  id: string;
  /** translation key or plain name */
  name: string;
  blocks: Array<[string, string]>;
}

export const BUILTIN_TEMPLATES: Template[] = [
  { id: "workday", name: "tpl_workday", blocks: [["06:00", "08:00"], ["16:30", "22:00"]] },
  { id: "homeoffice", name: "tpl_homeoffice", blocks: [["06:30", "22:00"]] },
  { id: "weekend", name: "tpl_weekend", blocks: [["08:00", "23:00"]] },
  { id: "allday", name: "tpl_allday", blocks: [["00:00", "24:00"]] },
  { id: "empty", name: "tpl_empty", blocks: [] },
];

export function templateBlocks(tpl: Template, data?: BlockData): Block[] {
  return tpl.blocks.map(([f, t]) => ({ from: parseTime(f), to: parseTime(t), ...(data ? { data: { ...data } } : {}) }));
}
