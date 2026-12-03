/**
 * <schedule-painter-editor>: the reusable week editor.
 *
 * It knows nothing about Home Assistant. Give it a week and settings, it fires
 * "week-changed" with the edited week. The Schedule Painter card uses it, and other
 * projects (like Heizzentrale) can use the same element.
 *
 *   el.week = { monday: [{ from: 360, to: 480, data: { temperature: 21 } }], ... }
 *   el.value = { key: "temperature", unit: "°C", min: 5, max: 30, step: 0.5 }
 *   el.addEventListener("week-changed", (e) => save(e.detail.week))
 */
import { LitElement, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import {
  BUILTIN_TEMPLATES,
  DAYS,
  DAY_MINUTES,
  applyMode,
  blockAt,
  cloneWeek,
  daysOverwrittenBy,
  detectMode,
  formatTime,
  groupsFor,
  moveBlock,
  paintBlock,
  parseTime,
  placeBlock,
  removeBlock,
  resizeBlock,
  setDays,
  snap,
  templateBlocks,
  valuePosition,
  valueRange,
  type Block,
  type BlockData,
  type DayKey,
  type GroupMode,
  type Week,
} from "./model";
import { translator, type Translate } from "./i18n";
import type { Preset, ValueSettings } from "./types";
import { editorStyles } from "./styles";

type Drag =
  | { kind: "paint"; start: number; current: number; y0: number }
  | { kind: "move"; index: number; grab: number; origin: Block[]; y0: number; moved: boolean }
  | { kind: "resize"; index: number; edge: "from" | "to"; origin: Block[]; y0: number };

const TAP_PX = 6;

const STOPS: Array<[number, number, number]> = [
  [79, 134, 204], // cool blue
  [77, 168, 156], // teal
  [222, 160, 72], // amber
  [214, 106, 72], // coral
];

/** Colour for a value position (0 = low/cool blue … 1 = high/warm coral). */
export function valueColor(pos: number | null): string {
  if (pos === null) return "var(--wp-accent)";
  const x = Math.max(0, Math.min(1, pos)) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(x));
  const f = x - i;
  const c = STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

export class SchedulePainterEditor extends LitElement {
  @property({ attribute: false }) week?: Week;
  @property({ attribute: false }) value?: ValueSettings;
  @property({ attribute: false }) presets?: Preset[];
  @property() lang = "en";
  @property({ type: Number }) snapMinutes = 15;
  /** Day to show first (0 = Monday). */
  @property({ type: Number }) startDay = 0;
  /** Today (0 = Monday) and the current minute, for the "now" line. */
  @property({ attribute: false }) now?: { day: number; minute: number };

  @state() private _week: Week = cloneWeek(emptyWeekLocal());
  @state() private _mode: GroupMode = "each";
  @state() private _group = 0;
  @state() private _sel = -1;
  @state() private _drag?: Drag;
  @state() private _preview?: Block[];
  @state() private _pendingMode?: GroupMode;
  @state() private _panel: "none" | "templates" | "copy" = "none";
  @state() private _copyTargets = new Set<DayKey>();
  @state() private _toast = "";
  private _undo: Week[] = [];
  private _lastData?: BlockData;
  private _t: Translate = translator("en");
  private _toastTimer?: number;
  /** Lowest and highest value in the plan, worked out once per render for the colours. */
  private _used: { min: number; max: number } | null = null;

  static styles = editorStyles;

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("lang")) this._t = translator(this.lang);
    if (changed.has("week") && this.week) {
      this._week = cloneWeek(this.week);
      this._mode = "each"; // always start with single days: nothing is grouped or overwritten by surprise
      this._group = this._groupOfDay(DAYS[this.startDay] ?? "monday");
      this._sel = -1;
      this._undo = [];
    }
    if (changed.has("startDay") && !changed.has("week")) this._group = this._groupOfDay(DAYS[this.startDay] ?? "monday");
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this._toastTimer);
  }

  /** Undo the last change. Returns false when there is nothing to undo. */
  public undo(): boolean {
    const prev = this._undo.pop();
    if (!prev) return false;
    this._week = prev;
    this._sel = -1;
    this._emit();
    return true;
  }

  public get canUndo(): boolean {
    return this._undo.length > 0;
  }

  // ---------- state helpers ----------

  private get _groups(): DayKey[][] {
    return groupsFor(this._mode);
  }

  private get _days(): DayKey[] {
    return this._groups[Math.min(this._group, this._groups.length - 1)];
  }

  private get _blocks(): Block[] {
    return this._preview ?? this._week[this._days[0]];
  }

  private _groupOfDay(day: DayKey): number {
    return Math.max(0, groupsFor(this._mode).findIndex((g) => g.includes(day)));
  }

  private _commit(blocks: Block[], keepSel = this._sel): void {
    this._undo.push(cloneWeek(this._week));
    if (this._undo.length > 50) this._undo.shift();
    this._week = setDays(this._week, this._days, blocks);
    this._sel = keepSel;
    this._emit();
  }

  private _emit(): void {
    this.dispatchEvent(new CustomEvent("week-changed", { detail: { week: cloneWeek(this._week) }, bubbles: true, composed: true }));
  }

  private _toastMsg(text: string): void {
    this._toast = text;
    window.clearTimeout(this._toastTimer);
    this._toastTimer = window.setTimeout(() => (this._toast = ""), 2500);
  }

  private _defaultData(): BlockData | undefined {
    const v = this.value;
    if (!v?.key) return undefined;
    if (this._lastData && this._lastData[v.key] !== undefined) return { [v.key]: this._lastData[v.key] };
    const val = v.default ?? this.presets?.[0]?.value ?? round(((v.min ?? 0) + (v.max ?? 100)) / 2, v.step ?? 1);
    return { [v.key]: val };
  }

  private _fmtValue(val: unknown): string {
    if (val === undefined || val === null || val === "") return "";
    const unit = this.value?.unit ? ` ${this.value.unit}` : "";
    if (typeof val === "number") {
      const digits = decimals(this.value?.step ?? 1);
      return `${val.toLocaleString(this.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits })}${unit}`;
    }
    return `${String(val)}${unit}`;
  }

  // ---------- mode ----------

  private _setMode(mode: GroupMode): void {
    if (mode === this._mode) return;
    const lost = daysOverwrittenBy(this._week, mode);
    if (lost.length) {
      this._pendingMode = mode;
      return;
    }
    this._switchMode(mode);
  }

  private _switchMode(mode: GroupMode): void {
    const day = this._days[0];
    if (daysOverwrittenBy(this._week, mode).length) {
      this._undo.push(cloneWeek(this._week));
      this._week = applyMode(this._week, mode);
      this._emit();
    }
    this._mode = mode;
    this._group = this._groupOfDay(day);
    this._pendingMode = undefined;
    this._sel = -1;
  }

  // ---------- pointer handling ----------

  private _minuteAt(ev: PointerEvent, col: HTMLElement): number {
    const rect = col.getBoundingClientRect();
    const y = Math.max(0, Math.min(rect.height, ev.clientY - rect.top));
    return (y / rect.height) * DAY_MINUTES;
  }

  private _onDown(ev: PointerEvent): void {
    if (ev.button !== 0) return;
    const col = ev.currentTarget as HTMLElement;
    const target = ev.target as HTMLElement;
    const minute = this._minuteAt(ev, col);
    const step = this.snapMinutes;
    const blocks = this._week[this._days[0]];
    col.setPointerCapture(ev.pointerId);
    ev.preventDefault();
    const handle = target.closest<HTMLElement>("[data-edge]");
    const blockEl = target.closest<HTMLElement>("[data-index]");
    if (handle && blockEl) {
      const index = Number(blockEl.dataset.index);
      this._sel = index;
      this._drag = { kind: "resize", index, edge: handle.dataset.edge as "from" | "to", origin: blocks, y0: ev.clientY };
      return;
    }
    const index = blockAt(blocks, minute);
    if (index >= 0) {
      this._drag = { kind: "move", index, grab: minute - blocks[index].from, origin: blocks, y0: ev.clientY, moved: false };
      return;
    }
    const start = snap(Math.floor(minute / step) * step, step);
    this._drag = { kind: "paint", start, current: start, y0: ev.clientY };
    this._sel = -1;
  }

  private _onMove(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag) return;
    const col = ev.currentTarget as HTMLElement;
    const minute = this._minuteAt(ev, col);
    const step = this.snapMinutes;
    if (drag.kind === "paint") {
      drag.current = snap(minute, step);
      const painted = Math.abs(ev.clientY - drag.y0) > TAP_PX ? paintBlock(this._week[this._days[0]], drag.start, drag.current, step, this._defaultData()) : null;
      this._preview = painted ? placeBlock(this._week[this._days[0]], painted).blocks : undefined;
      return;
    }
    if (drag.kind === "move") {
      if (!drag.moved && Math.abs(ev.clientY - drag.y0) <= TAP_PX) return;
      drag.moved = true;
      const b = drag.origin[drag.index];
      const wanted = snap(minute - drag.grab, step);
      this._preview = moveBlock(drag.origin, drag.index, wanted - b.from);
      this._sel = drag.index;
      return;
    }
    this._preview = resizeBlock(drag.origin, drag.index, drag.edge, snap(minute, step), step);
  }

  private _onUp(ev: PointerEvent): void {
    const drag = this._drag;
    if (!drag) return;
    const col = ev.currentTarget as HTMLElement;
    if (col.hasPointerCapture(ev.pointerId)) col.releasePointerCapture(ev.pointerId);
    const preview = this._preview;
    this._drag = undefined;
    this._preview = undefined;
    const blocks = this._week[this._days[0]];
    if (drag.kind === "paint") {
      let painted: Block | null;
      if (preview) painted = paintBlock(blocks, drag.start, drag.current, this.snapMinutes, this._defaultData());
      else painted = paintBlock(blocks, drag.start, drag.start + 60, this.snapMinutes, this._defaultData()); // tap = 1 hour
      if (!painted) return;
      const placed = placeBlock(blocks, painted);
      this._commit(placed.blocks, placed.index);
      return;
    }
    if (drag.kind === "move" && !drag.moved) {
      this._sel = this._sel === drag.index ? -1 : drag.index;
      return;
    }
    if (preview && !sameBlocks(preview, blocks)) {
      const index = drag.index;
      this._commit(preview, index);
    }
  }

  private _onCancel(): void {
    this._drag = undefined;
    this._preview = undefined;
  }

  private _onKey(ev: KeyboardEvent, index: number): void {
    const blocks = this._week[this._days[0]];
    const step = this.snapMinutes;
    if (ev.key === "Enter" || ev.key === " ") {
      this._sel = this._sel === index ? -1 : index;
      ev.preventDefault();
    } else if (ev.key === "ArrowUp" || ev.key === "ArrowDown") {
      const delta = ev.key === "ArrowUp" ? -step : step;
      this._commit(ev.shiftKey ? resizeBlock(blocks, index, "to", blocks[index].to + delta, step) : moveBlock(blocks, index, delta), index);
      ev.preventDefault();
    } else if (ev.key === "Delete" || ev.key === "Backspace") {
      this._commit(removeBlock(blocks, index), -1);
      ev.preventDefault();
    }
  }

  // ---------- block panel ----------

  private _setTime(edge: "from" | "to", value: string): void {
    if (!value) return;
    const blocks = this._week[this._days[0]];
    const b = blocks[this._sel];
    if (!b) return;
    let minute = snap(parseTime(value), 1);
    if (edge === "to" && minute === 0) minute = DAY_MINUTES;
    const next = { ...b, [edge]: minute };
    if (next.to - next.from < 1) return;
    const placed = placeBlock(blocks, next, this._sel);
    this._commit(placed.blocks, placed.index);
  }

  private _setValue(val: number): void {
    const v = this.value;
    if (!v?.key) return;
    const blocks = this._week[this._days[0]];
    const b = blocks[this._sel];
    if (!b) return;
    const clamped = round(Math.max(v.min ?? -Infinity, Math.min(v.max ?? Infinity, val)), v.step ?? 1);
    const data = { ...(b.data ?? {}), [v.key]: clamped };
    this._lastData = data;
    this._commit(blocks.map((x, i) => (i === this._sel ? { ...x, data } : x)), this._sel);
  }

  private _stepValue(dir: number): void {
    const v = this.value;
    if (!v?.key) return;
    const b = this._week[this._days[0]][this._sel];
    const cur = typeof b?.data?.[v.key] === "number" ? (b.data![v.key] as number) : (this._defaultData()?.[v.key] as number) ?? 0;
    this._setValue(cur + dir * (v.step ?? 1));
  }

  private _delete(): void {
    this._commit(removeBlock(this._week[this._days[0]], this._sel), -1);
  }

  // ---------- templates and copy ----------

  private _applyTemplate(id: string): void {
    const tpl = BUILTIN_TEMPLATES.find((t) => t.id === id);
    if (!tpl) return;
    this._commit(templateBlocks(tpl, this._defaultData()), -1);
    this._panel = "none";
    this._toastMsg(this._t("tpl_applied", { name: this._t(tpl.name) }));
  }

  private _openCopy(): void {
    this._copyTargets = new Set();
    this._panel = this._panel === "copy" ? "none" : "copy";
  }

  private _toggleCopy(day: DayKey): void {
    const next = new Set(this._copyTargets);
    if (next.has(day)) next.delete(day);
    else next.add(day);
    this._copyTargets = next;
  }

  private _doCopy(): void {
    if (!this._copyTargets.size) return;
    const blocks = this._week[this._days[0]];
    this._undo.push(cloneWeek(this._week));
    this._week = setDays(this._week, [...this._copyTargets], blocks);
    // copying may break the current grouping; fall back to a mode that shows everything
    const mode = detectMode(this._week);
    const order = ["all", "weekdays", "each"];
    if (order.indexOf(mode) > order.indexOf(this._mode)) {
      const day = this._days[0];
      this._mode = mode;
      this._group = this._groupOfDay(day);
    }
    this._panel = "none";
    this._emit();
  }

  // ---------- rendering ----------

  private _groupLabel(days: DayKey[]): string {
    const short = this._t("days_short").split(",");
    if (days.length === 7) return this._t("group_all");
    if (days.length === 5) return this._t("group_work");
    return short[DAYS.indexOf(days[0])];
  }

  protected render() {
    const t = this._t;
    const modes: GroupMode[] = ["each", "weekdays", "all"];
    const groups = this._groups;
    const blocks = this._blocks;
    this._used = valueRange(this._week, this.value?.key);
    const sel = this._week[this._days[0]][this._sel];
    const todayInGroup = this.now && this._days.includes(DAYS[this.now.day]);
    return html`
      <div class="seg" role="tablist" aria-label="${t("mode_each")}">
        ${modes.map(
          (m) => html`<button role="tab" aria-selected=${m === this._mode} class=${m === this._mode ? "on" : ""} @click=${() => this._setMode(m)}>
            ${t(`mode_${m}`)}
          </button>`,
        )}
      </div>
      ${this._pendingMode
        ? html`<div class="confirm" role="alert">
            <span>${this._overwriteText(this._pendingMode)}</span>
            <div class="row">
              <button class="ghost" @click=${() => (this._pendingMode = undefined)}>${t("cancel")}</button>
              <button class="primary" @click=${() => this._switchMode(this._pendingMode!)}>${t("apply")}</button>
            </div>
          </div>`
        : nothing}
      ${groups.length > 1
        ? html`<div class="days">
            ${groups.map(
              (g, i) => html`<button class=${i === this._group ? "on" : ""} aria-pressed=${i === this._group} @click=${() => {
                this._group = i;
                this._sel = -1;
                this._panel = "none";
              }}>${this._groupLabel(g)}</button>`,
            )}
          </div>`
        : nothing}

      <div class="timeline">
        <div class="hours" aria-hidden="true">
          ${[0, 3, 6, 9, 12, 15, 18, 21, 24].map((h) => html`<span style="top:${(h / 24) * 100}%">${String(h).padStart(2, "0")}:00</span>`)}
        </div>
        <div
          class="col ${this._drag ? "dragging" : ""}"
          @pointerdown=${this._onDown}
          @pointermove=${this._onMove}
          @pointerup=${this._onUp}
          @pointercancel=${this._onCancel}
          @lostpointercapture=${this._onCancel}
        >
          ${[3, 6, 9, 12, 15, 18, 21].map((h) => html`<i class="grid" style="top:${(h / 24) * 100}%"></i>`)}
          ${blocks.map((b, i) => this._renderBlock(b, i))}
          ${todayInGroup ? html`<i class="now" style="top:${(this.now!.minute / DAY_MINUTES) * 100}%"></i>` : nothing}
        </div>
      </div>

      ${sel && !this._drag ? this._renderPanel(sel) : nothing}

      <div class="tools">
        <button class="ghost" ?disabled=${!this._undo.length} @click=${() => this.undo()}>↶ ${t("undo")}</button>
        <button class="ghost ${this._panel === "templates" ? "active" : ""}" @click=${() => (this._panel = this._panel === "templates" ? "none" : "templates")}>${t("templates")}</button>
        ${this._mode !== "all" ? html`<button class="ghost ${this._panel === "copy" ? "active" : ""}" @click=${this._openCopy}>${t("copy")}</button>` : nothing}
      </div>
      ${this._panel === "templates"
        ? html`<div class="sheet">
            <div class="chips">
              ${BUILTIN_TEMPLATES.map((tpl) => html`<button class="chip" @click=${() => this._applyTemplate(tpl.id)}>${t(tpl.name)}</button>`)}
            </div>
          </div>`
        : nothing}
      ${this._panel === "copy" ? this._renderCopy() : nothing}
      ${this._toast ? html`<div class="toast" role="status">${this._toast}</div>` : html`<p class="hint">${t("paint_hint")}</p>`}
    `;
  }

  private _overwriteText(mode: GroupMode): string {
    const long = this._t("days_long").split(",");
    const lost = daysOverwrittenBy(this._week, mode);
    const sources = new Set(groupsFor(mode).filter((g) => g.some((d) => lost.includes(d))).map((g) => long[DAYS.indexOf(g[0])]));
    return this._t("mode_overwrite", { days: lost.map((d) => long[DAYS.indexOf(d)]).join(", "), source: [...sources].join(", ") });
  }

  private _renderBlock(b: Block, i: number) {
    const key = this.value?.key;
    const val = key ? b.data?.[key] : undefined;
    const color = valueColor(valuePosition(val, this.value, this._used));
    const top = (b.from / DAY_MINUTES) * 100;
    const height = ((b.to - b.from) / DAY_MINUTES) * 100;
    const selected = i === this._sel;
    const tall = b.to - b.from >= 90;
    const label = this._fmtValue(val);
    return html`<div
      class="block ${selected ? "sel" : ""}"
      data-index=${i}
      tabindex="0"
      role="button"
      aria-label="${formatTime(b.from, false)}–${formatTime(b.to, false)} ${label}"
      style="top:${top}%;height:${height}%;--c:${color}"
      @keydown=${(e: KeyboardEvent) => this._onKey(e, i)}
    >
      <span class="val">${label || (tall ? "" : "")}</span>
      ${tall || selected ? html`<span class="time">${formatTime(b.from, false)}–${formatTime(b.to, false)}</span>` : nothing}
      ${selected
        ? html`<i class="handle top" data-edge="from" aria-hidden="true"></i><i class="handle bottom" data-edge="to" aria-hidden="true"></i>`
        : nothing}
    </div>`;
  }

  private _renderPanel(b: Block) {
    const t = this._t;
    const v = this.value;
    const val = v?.key ? b.data?.[v.key] : undefined;
    const presets = this.presets ?? [];
    const valueText = this._fmtValue(val);
    return html`<div class="sheet" @pointerdown=${(e: Event) => e.stopPropagation()}>
      <div class="times">
        <label>${t("from")}<input type="time" step="60" .value=${formatTime(b.from, false)} @change=${(e: Event) => this._setTime("from", (e.target as HTMLInputElement).value)} /></label>
        <label>${t("to")}<input type="time" step="60" .value=${b.to === DAY_MINUTES ? "00:00" : formatTime(b.to, false)} @change=${(e: Event) => this._setTime("to", (e.target as HTMLInputElement).value)} /></label>
      </div>
      ${v?.key
        ? html`<div class="stepper">
              <button class="round" aria-label="−" @click=${() => this._stepValue(-1)}>−</button>
              <b style="color:${valueColor(valuePosition(val, v, this._used))}">${valueText || "–"}</b>
              <button class="round" aria-label="+" @click=${() => this._stepValue(1)}>+</button>
            </div>
            ${presets.length
              ? html`<div class="chips">
                  ${presets.map(
                    (p) => html`<button class="chip ${p.value === val ? "on" : ""}" @click=${() => this._setValue(p.value)}>${p.name} ${this._fmtValue(p.value)}</button>`,
                  )}
                </div>`
              : nothing}`
        : nothing}
      <p class="why">${t("why_block", { value: valueText ? t("why_value", { value: valueText }) : "" })}</p>
      <div class="row">
        <button class="ghost danger" @click=${this._delete}>${t("delete")}</button>
        <button class="primary" @click=${() => (this._sel = -1)}>${t("done")}</button>
      </div>
    </div>`;
  }

  private _renderCopy() {
    const t = this._t;
    const short = t("days_short").split(",");
    return html`<div class="sheet">
      <p class="why">${t("copy_help")}</p>
      <div class="chips">
        ${DAYS.map((d, i) =>
          this._days.includes(d)
            ? nothing
            : html`<button class="chip ${this._copyTargets.has(d) ? "on" : ""}" aria-pressed=${this._copyTargets.has(d)} @click=${() => this._toggleCopy(d)}>${short[i]}</button>`,
        )}
      </div>
      <div class="row">
        <button class="ghost" @click=${() => (this._panel = "none")}>${t("cancel")}</button>
        <button class="primary" ?disabled=${!this._copyTargets.size} @click=${this._doCopy}>${t("copy_do")}</button>
      </div>
    </div>`;
  }
}

function emptyWeekLocal(): Week {
  return Object.fromEntries(DAYS.map((d) => [d, []])) as unknown as Week;
}

function sameBlocks(a: Block[], b: Block[]): boolean {
  return a.length === b.length && a.every((x, i) => x.from === b[i].from && x.to === b[i].to);
}

function decimals(step: number): number {
  const s = String(step);
  return s.includes(".") ? s.split(".")[1].length : 0;
}

function round(v: number, step: number): number {
  const d = decimals(step);
  return Number((Math.round(v / step) * step).toFixed(d));
}

if (!customElements.get("schedule-painter-editor")) customElements.define("schedule-painter-editor", SchedulePainterEditor);
