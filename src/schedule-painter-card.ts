import { LitElement, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import {
  DAYS,
  DAY_MINUTES,
  detectValueKey,
  KNOWN_VALUES,
  retypeWeek,
  formatTime,
  fromRaw,
  nowIn,
  status,
  toRaw,
  valuePosition,
  valueRange,
  weeksEqual,
  type NowInfo,
  type Week,
} from "./model";
import { translator, langOf, type Translate } from "./i18n";
import type { EntityEntry, HomeAssistant, ScheduleItem, ValueSettings, SchedulePainterCardConfig } from "./types";
import { cardStyles } from "./styles";
import { valueColor } from "./schedule-painter-editor";
import "./schedule-painter-editor";
import "./editor";

const VERSION = "__VERSION__";
const TICK_MS = 60_000;

interface Change {
  change_type: "added" | "updated" | "removed";
  schedule_id: string;
  item: ScheduleItem;
}

interface Resolved {
  entity: string;
  name: string;
  week?: Week;
  item?: ScheduleItem;
  editable: boolean;
  value?: ValueSettings;
  /** The card settings leave the kind of value open, so it can be chosen while editing. */
  canType: boolean;
}

type TypeChoice = "none" | "temperature" | "brightness";

export class SchedulePainterCard extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config?: SchedulePainterCardConfig;
  @state() private _items = new Map<string, ScheduleItem>();
  @state() private _ids = new Map<string, string>();
  @state() private _yaml = new Map<string, Week>();
  @state() private _loaded = false;
  @state() private _active?: string;
  @state() private _editing = false;
  @state() private _startDay = 0;
  @state() private _draft?: Week;
  /** The saved week the editor started from (stable, so the editor keeps its undo history). */
  @state() private _base?: Week;
  /** The saved week when editing started, to tell whether something changed. */
  private _orig?: Week;
  /** Kind of value chosen while editing, per schedule, until the page is reloaded. */
  @state() private _types = new Map<string, TypeChoice>();
  @state() private _saving = false;
  @state() private _error = "";
  @state() private _note = "";
  @state() private _now: NowInfo = nowIn(undefined);
  @state() private _creating = false;
  @state() private _newName = "";

  private _unsub?: Promise<() => Promise<void> | void>;
  private _idsFor = "";
  private _yamlFor = "";
  private _timer?: number;
  private _pendingItem?: string;
  /** Cached list of schedule entity ids, so a busy Home Assistant does not make the card scan all entities. */
  private _autoIds?: { registry: unknown; count: number; ids: string[] };
  private _entries?: { config: unknown; ids: unknown; names: string; list: EntityEntry[] };
  private _weeks = new WeakMap<object, Week>();
  private _translate?: { lang: string | undefined; t: Translate };
  private _onVisible = (): void => {
    if (document.visibilityState === "visible") this._now = nowIn(this.hass?.config?.time_zone);
  };

  static styles = cardStyles;

  public static getConfigElement(): HTMLElement {
    return document.createElement("schedule-painter-card-editor");
  }

  public static getStubConfig(): Partial<SchedulePainterCardConfig> {
    return {};
  }

  public setConfig(config: SchedulePainterCardConfig): void {
    if (!config) throw new Error("Invalid configuration");
    if (config.entities !== undefined && !Array.isArray(config.entities)) throw new Error("entities must be a list");
    this._config = { snap_minutes: 15, show_status: true, ...config };
  }

  public getCardSize(): number {
    return this._editing ? 12 : 5;
  }

  public getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback(): void {
    super.connectedCallback();
    // one slow timer for the "now" line; it does nothing while the tab or app is in the background
    this._timer = window.setInterval(() => {
      if (document.visibilityState === "visible") this._now = nowIn(this.hass?.config?.time_zone);
    }, TICK_MS);
    document.addEventListener("visibilitychange", this._onVisible);
    if (this.hass && !this._unsub) this._subscribe();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
    document.removeEventListener("visibilitychange", this._onVisible);
    const unsub = this._unsub;
    this._unsub = undefined;
    unsub?.then((fn) => fn()).catch(() => undefined);
  }

  // ---------- data ----------

  private _subscribe(): void {
    if (!this.hass) return;
    let first = true;
    this._unsub = this.hass.connection.subscribeMessage<Change[]>(
      (changes) => {
        // the first message after (re)connecting is the full list: start clean so deleted schedules do not linger
        this._onChanges(changes, first);
        first = false;
      },
      { type: "schedule/subscribe" },
    );
    this._unsub.catch(async () => {
      // older Home Assistant without subscribe: load once
      try {
        const list = await this.hass!.callWS<ScheduleItem[]>({ type: "schedule/list" });
        this._items = new Map(list.map((i) => [i.id, i]));
      } catch {
        /* nothing to show */
      }
      this._loaded = true;
    });
  }

  private _onChanges(changes: Change[], reset = false): void {
    const items = reset ? new Map<string, ScheduleItem>() : new Map(this._items);
    for (const c of changes) {
      const id = c.schedule_id ?? c.item?.id;
      if (c.change_type === "removed") items.delete(id);
      else items.set(id, c.item);
    }
    this._items = items;
    this._loaded = true;
    this._autoIds = undefined; // schedules were added or removed: look again
    if (this._pendingItem && items.has(this._pendingItem)) this._idsFor = ""; // look up the new entity
  }

  /**
   * All schedule entity ids. Scanning every entity is only done when the entity registry or the
   * number of entities changed, not on each of the many state updates Home Assistant sends.
   */
  private _scheduleIds(hass: HomeAssistant): string[] {
    const registry = hass.entities;
    const cache = this._autoIds;
    if (cache && cache.registry === registry && (registry !== undefined || cache.count === Object.keys(hass.states).length)) return cache.ids;
    const ids = Object.keys(hass.states).filter((id) => id.startsWith("schedule."));
    this._autoIds = { registry, count: registry !== undefined ? 0 : Object.keys(hass.states).length, ids };
    return ids;
  }

  private _entityEntries(): EntityEntry[] {
    const hass = this.hass;
    if (!hass) return [];
    const configured = this._config?.entities ?? [];
    const auto = configured.length ? undefined : this._scheduleIds(hass);
    const names = auto ? auto.map((id) => this._friendly(id)).join("\n") : "";
    const cache = this._entries;
    if (cache && cache.config === this._config && cache.ids === auto && cache.names === names) return cache.list;
    const list: EntityEntry[] = auto
      ? [...auto].sort((a, b) => this._friendly(a).localeCompare(this._friendly(b))).map((entity) => ({ entity }))
      : configured.map((e) => (typeof e === "string" ? { entity: e } : e));
    this._entries = { config: this._config, ids: auto, names, list };
    return list;
  }

  private _friendly(entity: string): string {
    return this.hass?.states[entity]?.attributes.friendly_name ?? entity;
  }

  /** Map entity ids to stored schedule ids, once per entity list (cheap, one call). */
  private async _resolveIds(entities: string[]): Promise<void> {
    const key = entities.join(",");
    if (!this.hass || key === this._idsFor || !entities.length) return;
    this._idsFor = key;
    try {
      const res = await this.hass.callWS<Record<string, { unique_id?: string } | null>>({ type: "config/entity_registry/get_entries", entity_ids: entities });
      const ids = new Map<string, string>();
      for (const [entity, entry] of Object.entries(res)) if (entry?.unique_id) ids.set(entity, entry.unique_id);
      this._ids = ids;
      if (this._pendingItem) {
        const match = [...ids.entries()].find(([, id]) => id === this._pendingItem);
        if (match) {
          this._active = match[0];
          this._pendingItem = undefined;
        }
      }
    } catch {
      this._ids = new Map();
    }
  }

  /** Schedules from YAML are not in the storage list: read them once through the get_schedule action. */
  private async _loadYaml(entities: string[]): Promise<void> {
    const key = entities.join(",");
    if (!this.hass || key === this._yamlFor || !entities.length) return;
    this._yamlFor = key;
    try {
      const res = await this.hass.callWS<{ response: Record<string, Record<string, unknown>> }>({
        type: "call_service",
        domain: "schedule",
        service: "get_schedule",
        target: { entity_id: entities },
        return_response: true,
      });
      const yaml = new Map<string, Week>();
      for (const [entity, raw] of Object.entries(res.response ?? {})) yaml.set(entity, fromRaw(raw as never));
      this._yaml = yaml;
    } catch {
      /* shown as "not found" */
    }
  }

  private _resolve(entry: EntityEntry): Resolved {
    const st = this.hass?.states[entry.entity];
    const id = this._ids.get(entry.entity);
    const item = id ? this._items.get(id) : undefined;
    const week = item ? this._weekOf(item) : this._yaml.get(entry.entity);
    const configured = entry.value !== undefined ? entry.value : this._config?.value;
    let value: ValueSettings | undefined;
    const canType = configured !== false && !configured?.key;
    const known = (key: string): ValueSettings => ({ ...(KNOWN_VALUES[key as keyof typeof KNOWN_VALUES] ?? {}), ...(configured || {}), key });
    const choice = canType ? this._types.get(entry.entity) : undefined;
    if (configured === false) value = undefined;
    else if (configured && configured.key) value = configured;
    else if (choice) value = choice === "none" ? undefined : known(choice);
    else if (week) {
      const key = detectValueKey(week);
      value = key ? known(key) : undefined;
    }
    return {
      entity: entry.entity,
      name: entry.name ?? item?.name ?? this._friendly(entry.entity),
      week,
      item,
      editable: !!item && st?.attributes.editable !== false,
      value,
      canType,
    };
  }

  /** Convert a stored schedule once and reuse it until Home Assistant sends a changed one. */
  private _weekOf(item: ScheduleItem): Week {
    let week = this._weeks.get(item);
    if (!week) {
      week = fromRaw(item);
      this._weeks.set(item, week);
    }
    return week;
  }

  protected willUpdate(changed: PropertyValues): void {
    if (changed.has("hass") && this.hass) {
      if (!this._unsub && this.isConnected) this._subscribe();
      const prev = changed.get("hass") as HomeAssistant | undefined;
      if (!prev || prev.config?.time_zone !== this.hass.config?.time_zone) this._now = nowIn(this.hass.config?.time_zone);
    }
  }

  protected updated(): void {
    const entries = this._entityEntries();
    const ids = entries.map((e) => e.entity).filter((e) => this.hass?.states[e]);
    void this._resolveIds(ids);
    if (this._loaded) {
      const yaml = ids.filter((e) => this.hass?.states[e]?.attributes.editable === false);
      void this._loadYaml(yaml);
    }
  }

  /** Only re-render when one of the shown schedules changed state, not on every Home Assistant update. */
  protected shouldUpdate(changed: PropertyValues): boolean {
    if (!this._config) return false;
    if (changed.size > 1 || !changed.has("hass")) return true;
    const old = changed.get("hass") as HomeAssistant | undefined;
    if (!old || !this.hass) return true;
    if (old.language !== this.hass.language) return true;
    if (old.user?.is_admin !== this.hass.user?.is_admin || old.config?.time_zone !== this.hass.config?.time_zone) return true;
    const before = this._entries?.list;
    const entries = this._entityEntries();
    if (entries !== before) return true;
    return entries.some((e) => old.states[e.entity] !== this.hass!.states[e.entity]);
  }

  // ---------- actions ----------

  private get _t(): Translate {
    const lang = this.hass?.locale?.language ?? this.hass?.language;
    if (!this._translate || this._translate.lang !== lang) this._translate = { lang, t: translator(lang) };
    return this._translate.t;
  }

  private _select(entity: string): void {
    if (this._editing && this._draft && this._base && !weeksEqual(this._draft, this._base)) {
      this._error = this._t("unsaved");
      return; // keep unsaved work; save or discard first
    }
    this._active = entity;
    this._editing = false;
    this._error = "";
    this._note = "";
  }

  private _edit(r: Resolved, day = this._now.day): void {
    this._base = r.week;
    this._orig = r.week;
    this._startDay = day;
    this._draft = undefined;
    this._editing = true;
    this._error = "";
    this._note = "";
  }

  private _discard(): void {
    const entity = this._active;
    if (entity && this._types.has(entity)) {
      const types = new Map(this._types);
      types.delete(entity);
      this._types = types;
    }
    this._editing = false;
    this._draft = undefined;
    this._error = "";
  }

  /** Switch what the blocks carry. The plan in the editor is converted, nothing is saved yet. */
  private _setType(r: Resolved, choice: TypeChoice): void {
    const next = choice === "none" ? undefined : KNOWN_VALUES[choice];
    if ((r.value?.key ?? undefined) === next?.key) return;
    const week = retypeWeek(this._draft ?? this._base ?? r.week!, r.value?.key, next?.key, next?.default);
    this._types = new Map(this._types).set(r.entity, choice);
    this._base = week;
    this._draft = week;
  }

  private async _save(r: Resolved): Promise<void> {
    if (!this.hass || !r.item || !this._draft) return;
    this._saving = true;
    this._error = "";
    try {
      await this.hass.callWS({
        type: "schedule/update",
        schedule_id: r.item.id,
        name: r.item.name,
        ...(r.item.icon ? { icon: r.item.icon } : {}),
        ...toRaw(this._draft),
      });
      this._editing = false;
      this._draft = undefined;
      this._note = this._t("saved");
    } catch (err) {
      this._error = this._t("save_failed", { error: (err as { message?: string })?.message ?? String(err) });
    } finally {
      this._saving = false;
    }
  }

  private async _create(): Promise<void> {
    const name = this._newName.trim();
    if (!this.hass || !name) return;
    try {
      const item = await this.hass.callWS<ScheduleItem>({ type: "schedule/create", name, icon: "mdi:calendar-clock" });
      this._pendingItem = item.id;
      this._creating = false;
      this._newName = "";
      this._idsFor = "";
    } catch (err) {
      this._error = (err as { message?: string })?.message ?? String(err);
    }
  }

  // ---------- rendering ----------

  private _fmt(val: unknown, v?: ValueSettings): string {
    if (val === undefined || val === null || val === "") return "";
    const unit = v?.unit ? ` ${v.unit}` : "";
    if (typeof val === "number") {
      const step = String(v?.step ?? 1);
      const digits = step.includes(".") ? step.split(".")[1].length : 0;
      return `${val.toLocaleString(langOf(this.hass?.language), { minimumFractionDigits: digits, maximumFractionDigits: digits })}${unit}`;
    }
    return `${String(val)}${unit}`;
  }

  private _when(dayOffset: number, minute: number): string {
    const t = this._t;
    const time = formatTime(minute, false);
    if (dayOffset === 0) return time;
    if (dayOffset === 1) return `${t("tomorrow")} ${time}`;
    const short = t("days_short").split(",");
    return `${short[(this._now.day + dayOffset) % 7]} ${time}`;
  }

  private _renderStatus(r: Resolved) {
    if (!r.week || this._config?.show_status === false) return nothing;
    const t = this._t;
    const s = status(r.week, this._now);
    const key = r.value?.key;
    if (s.active) {
      const val = this._fmt(key ? s.active.data?.[key] : undefined, r.value);
      return html`<div class="status">
        <small>${t("now_on")}</small>
        <b>${val || t("now_on")} ${s.until ? t("until", { when: this._when(s.until.dayOffset, s.until.minute) }) : `· ${t("never_changes")}`}</b>
      </div>`;
    }
    if (!s.until) return html`<div class="status"><small>${t("now_off")}</small><b>${t("now_off")} · ${t("never_changes")}</b></div>`;
    const nextVal = s.next && key ? this._fmt(s.next.data?.[key], r.value) : "";
    return html`<div class="status">
      <small>${t("now_off")}</small>
      <b>${t("now_off")} ${t("until", { when: this._when(s.until.dayOffset, s.until.minute) })}${nextVal ? html`, ${t("then", { value: nextVal })}` : nothing}</b>
    </div>`;
  }

  private _renderWeek(r: Resolved) {
    const week = r.week!;
    const short = this._t("days_short").split(",");
    const key = r.value?.key;
    const used = valueRange(week, key);
    const canEdit = r.editable && !!this.hass?.user?.is_admin;
    return html`<div class="week">
        ${DAYS.map((day, i) => {
          const today = i === this._now.day;
          return html`<button class="wrow ${today ? "today" : ""}" ?disabled=${!canEdit} style="opacity:1;cursor:${canEdit ? "pointer" : "default"}" @click=${() => this._edit(r, i)} aria-label=${short[i]}>
            <span class="d">${short[i]}</span>
            <span class="track">
              ${week[day].map(
                (b) =>
                  html`<i class="bar" style="left:${(b.from / DAY_MINUTES) * 100}%;width:${((b.to - b.from) / DAY_MINUTES) * 100}%;--c:${valueColor(valuePosition(key ? b.data?.[key] : undefined, r.value, used))}"></i>`,
              )}
              ${today ? html`<i class="nowline" style="left:${(this._now.minute / DAY_MINUTES) * 100}%"></i>` : nothing}
            </span>
          </button>`;
        })}
      </div>
      <div class="scale" aria-hidden="true"><span></span><div><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>
      ${this._renderLegend(r)}`;
  }

  private _renderLegend(r: Resolved) {
    const v = r.value;
    if (!v?.key || !r.week) return nothing;
    const values = new Set<number>();
    for (const d of DAYS) for (const b of r.week[d]) if (typeof b.data?.[v.key] === "number") values.add(b.data[v.key] as number);
    const sorted = [...values].sort((a, b) => a - b).slice(0, 6);
    if (!sorted.length) return nothing;
    return html`<div class="legend">
      ${sorted.map((x) => html`<span><i style="background:${valueColor(valuePosition(x, v, valueRange(r.week, v.key)))}"></i>${this._fmt(x, v)}</span>`)}
      <span><i style="background:var(--wp-off);outline:1px solid var(--wp-line)"></i>${this._t("legend_off")}</span>
    </div>`;
  }

  protected render() {
    if (!this._config || !this.hass) return nothing;
    const t = this._t;
    const entries = this._entityEntries();
    const isAdmin = !!this.hass.user?.is_admin;
    const canCreate = isAdmin && !this._config.entities?.length;
    const active = entries.find((e) => e.entity === this._active) ?? entries[0];
    const r = active ? this._resolve(active) : undefined;
    const hasEmpty = r?.week && DAYS.every((d) => !r.week![d].length);

    return html`<ha-card>
      ${this._config.title ? html`<h2 class="title">${this._config.title}</h2>` : nothing}
      ${entries.length > 1 || canCreate
        ? html`<div class="tabs" role="tablist">
            ${entries.map((e) => {
              const on = e.entity === active?.entity;
              const lit = this.hass!.states[e.entity]?.state === "on";
              return html`<button role="tab" aria-selected=${on} class="tab ${on ? "on" : ""}" @click=${() => this._select(e.entity)}>
                <i class="dot ${lit ? "lit" : ""}"></i>${e.name ?? this._friendly(e.entity)}
              </button>`;
            })}
            ${canCreate ? html`<button class="tab" aria-label=${t("new_schedule")} @click=${() => (this._creating = !this._creating)}>+</button>` : nothing}
          </div>`
        : nothing}
      ${this._creating
        ? html`<div class="new">
            <input .value=${this._newName} placeholder=${t("new_name")} aria-label=${t("new_name")} @input=${(e: Event) => (this._newName = (e.target as HTMLInputElement).value)} @keydown=${(e: KeyboardEvent) => e.key === "Enter" && this._create()} />
            <button class="primary" ?disabled=${!this._newName.trim()} @click=${this._create}>${t("create")}</button>
          </div>`
        : nothing}
      ${!entries.length ? html`<p class="empty">${t("no_schedules")}</p>` : nothing}
      ${r && !r.week && !this.hass.states[r.entity] ? html`<p class="error">${t("not_found", { entity: r.entity })}</p>` : nothing}
      ${r && !r.week && this.hass.states[r.entity] ? html`<p class="empty">${t("loading")}</p>` : nothing}
      ${r?.week ? (this._editing && r.editable ? this._renderEditing(r) : this._renderOverview(r, !!hasEmpty, isAdmin)) : nothing}
      ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
    </ha-card>`;
  }

  private _renderOverview(r: Resolved, empty: boolean, isAdmin: boolean) {
    const t = this._t;
    const canEdit = r.editable && isAdmin;
    return html`${this._renderStatus(r)} ${this._renderWeek(r)}
      ${empty ? html`<p class="empty">${t("empty_plan")}</p>` : nothing}
      <div class="foot">
        <span class="grow">${this._note || (!r.editable ? t("yaml_hint") : !isAdmin ? t("readonly_hint") : "")}</span>
        ${canEdit ? html`<button class="primary" @click=${() => this._edit(r)}>${t("edit")}</button>` : nothing}
      </div>`;
  }

  private _renderEditing(r: Resolved) {
    const t = this._t;
    const dirty = !!this._draft && !weeksEqual(this._draft, this._orig ?? r.week!);
    const key = r.value?.key;
    const current: TypeChoice | "other" = !key ? "none" : key === "temperature" || key === "brightness" ? key : "other";
    return html`${r.canType
        ? html`<div class="type">
            <span class="type-label">${t("type_label")}</span>
            <div class="seg" role="group" aria-label=${t("type_label")}>
              ${(["none", "temperature", "brightness"] as TypeChoice[]).map(
                (c) => html`<button class=${current === c ? "on" : ""} aria-pressed=${current === c} @click=${() => this._setType(r, c)}>${t(`type_${c}`)}</button>`,
              )}
              ${current === "other" ? html`<button class="on" aria-pressed="true">${key}</button>` : nothing}
            </div>
            <p class="hint">${key ? t("type_help_value", { key }) : t("type_help_none")}</p>
          </div>`
        : nothing}
      <schedule-painter-editor
        .week=${this._base}
        .value=${r.value}
        .presets=${r.value?.presets ?? []}
        .lang=${langOf(this.hass?.locale?.language ?? this.hass?.language)}
        .snapMinutes=${this._config?.snap_minutes ?? 15}
        .startDay=${this._startDay}
        .now=${this._now}
        @week-changed=${(e: CustomEvent<{ week: Week }>) => (this._draft = e.detail.week)}
      ></schedule-painter-editor>
      <div class="foot">
        <span class="grow">${dirty ? t("unsaved") : ""}</span>
        <button class="ghost" ?disabled=${this._saving} @click=${this._discard}>${t("discard")}</button>
        <button class="primary" ?disabled=${!dirty || this._saving} @click=${() => this._save(r)}>${this._saving ? t("saving") : t("save")}</button>
      </div>`;
  }
}

if (!customElements.get("schedule-painter-card")) customElements.define("schedule-painter-card", SchedulePainterCard);

(window as unknown as { customCards?: unknown[] }).customCards ??= [];
(window as unknown as { customCards: unknown[] }).customCards.push({
  type: "schedule-painter-card",
  name: "Schedule Painter",
  description: "Touch-friendly week editor for Home Assistant schedule helpers.",
  preview: true,
  documentationURL: "https://github.com/PXLJAKE/ha-schedule-painter",
});

console.info(`%c SCHEDULE-PAINTER %c ${VERSION} `, "color:#fff;background:#2f7d8c;font-weight:700;border-radius:3px 0 0 3px", "color:#2f7d8c;background:#e6f2f4;border-radius:0 3px 3px 0");
