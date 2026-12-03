/** Visual editor for the card settings (no YAML needed). */
import { LitElement, html, css, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { EntityEntry, HomeAssistant, Preset, ValueSettings, SchedulePainterCardConfig } from "./types";
import { langOf } from "./i18n";

type Mode = "auto" | "temperature" | "brightness" | "custom" | "none";

export const VALUE_PRESETS: Record<"temperature" | "brightness", ValueSettings> = {
  temperature: { key: "temperature", unit: "°C", min: 5, max: 30, step: 0.5, default: 20 },
  brightness: { key: "brightness", unit: "%", min: 0, max: 100, step: 5, default: 80 },
};

const TXT = {
  de: {
    title: "Überschrift (optional)",
    entities: "Zeitpläne",
    entities_help: "Leer lassen zeigt alle Zeitplan-Helfer als Tabs. Neue Zeitpläne kommen dann automatisch dazu.",
    value_mode: "Was soll jeder Block mitgeben?",
    value_mode_help: "Ein Block kann einen Wert tragen, z. B. eine Temperatur. Automationen lesen ihn als Attribut des Zeitplans aus, solange der Block läuft.",
    m_auto: "Automatisch erkennen",
    m_temperature: "Temperatur (°C)",
    m_brightness: "Helligkeit (%)",
    m_custom: "Eigener Wert",
    m_none: "Nichts, nur an/aus",
    key: "Name des Attributs (z. B. temperature)",
    unit: "Einheit",
    min: "Kleinster Wert",
    max: "Größter Wert",
    step: "Schrittweite",
    default: "Startwert für neue Blöcke",
    presets: "Schnellwahl (optional)",
    presets_help: "Name=Wert, mit Komma getrennt, z. B. Komfort=21, Eco=19, Nacht=17",
    snap_minutes: "Raster beim Ziehen (Minuten)",
    show_status: "Zeile „Jetzt aktiv“ anzeigen",
  },
  en: {
    title: "Title (optional)",
    entities: "Schedules",
    entities_help: "Leave empty to show every schedule helper as a tab. New schedules are added automatically.",
    value_mode: "What should each block pass on?",
    value_mode_help: "A block can carry a value, e.g. a temperature. Automations read it as an attribute of the schedule while the block runs.",
    m_auto: "Detect automatically",
    m_temperature: "Temperature (°C)",
    m_brightness: "Brightness (%)",
    m_custom: "Custom value",
    m_none: "Nothing, only on/off",
    key: "Attribute name (e.g. temperature)",
    unit: "Unit",
    min: "Lowest value",
    max: "Highest value",
    step: "Step",
    default: "Start value for new blocks",
    presets: "Quick picks (optional)",
    presets_help: "Name=value, comma separated, e.g. Comfort=21, Eco=19, Night=17",
    snap_minutes: "Grid when dragging (minutes)",
    show_status: "Show the “active now” line",
  },
};

export function parsePresets(text: string): Preset[] {
  return text
    .split(",")
    .map((part) => part.split("="))
    .filter((p) => p.length === 2 && p[0].trim() && !Number.isNaN(parseFloat(p[1].replace(",", "."))))
    .map(([name, value]) => ({ name: name.trim(), value: parseFloat(value.replace(",", ".")) }));
}

export function presetsText(presets: Preset[] | undefined): string {
  return (presets ?? []).map((p) => `${p.name}=${p.value}`).join(", ");
}

function modeOf(value: ValueSettings | false | undefined): Mode {
  if (value === false) return "none";
  if (!value?.key) return "auto";
  for (const m of ["temperature", "brightness"] as const) {
    const p = VALUE_PRESETS[m];
    if (value.key === p.key && value.unit === p.unit && value.min === p.min && value.max === p.max && value.step === p.step) return m;
  }
  return "custom";
}

export class SchedulePainterCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @state() private _config?: SchedulePainterCardConfig;
  @state() private _mode: Mode = "auto";

  static styles = css`
    :host {
      display: block;
    }
  `;

  public setConfig(config: SchedulePainterCardConfig): void {
    this._config = config;
    this._mode = modeOf(config.value);
  }

  private get _txt() {
    return TXT[langOf(this.hass?.locale?.language ?? this.hass?.language)];
  }

  private _schema() {
    const x = this._txt;
    const schema: unknown[] = [
      { name: "title", selector: { text: {} } },
      { name: "entities", selector: { entity: { multiple: true, filter: { domain: "schedule" } } } },
      {
        name: "value_mode",
        selector: {
          select: {
            mode: "dropdown",
            options: (["auto", "temperature", "brightness", "custom", "none"] as Mode[]).map((m) => ({ value: m, label: x[`m_${m}`] })),
          },
        },
      },
    ];
    if (this._mode === "custom")
      schema.push({
        type: "grid",
        name: "",
        schema: [
          { name: "key", selector: { text: {} } },
          { name: "unit", selector: { text: {} } },
          { name: "min", selector: { number: { mode: "box", step: "any" } } },
          { name: "max", selector: { number: { mode: "box", step: "any" } } },
          { name: "step", selector: { number: { mode: "box", step: "any", min: 0 } } },
          { name: "default", selector: { number: { mode: "box", step: "any" } } },
        ],
      });
    if (this._mode !== "none") schema.push({ name: "presets", selector: { text: {} } });
    schema.push(
      { name: "snap_minutes", selector: { select: { mode: "dropdown", options: ["5", "10", "15", "30", "60"] } } },
      { name: "show_status", selector: { boolean: {} } },
    );
    return schema;
  }

  private _data() {
    const c = this._config!;
    const v = c.value || undefined;
    return {
      title: c.title ?? "",
      entities: (c.entities ?? []).map((e) => (typeof e === "string" ? e : e.entity)),
      value_mode: this._mode,
      key: v?.key ?? "",
      unit: v?.unit ?? "",
      min: v?.min,
      max: v?.max,
      step: v?.step,
      default: v?.default,
      presets: presetsText(v?.presets),
      snap_minutes: String(c.snap_minutes ?? 15),
      show_status: c.show_status !== false,
    };
  }

  private _changed(ev: CustomEvent<{ value: Record<string, any> }>): void {
    ev.stopPropagation();
    const d = ev.detail.value;
    const old = this._config!;
    const config: SchedulePainterCardConfig = { type: old.type };
    if (d.title) config.title = d.title;

    const oldEntries = new Map((old.entities ?? []).map((e) => (typeof e === "string" ? [e, e] : [e.entity, e])) as Array<[string, string | EntityEntry]>);
    const ids: string[] = d.entities ?? [];
    if (ids.length) config.entities = ids.map((id) => oldEntries.get(id) ?? id);

    const mode = d.value_mode as Mode;
    const presets = d.presets ? parsePresets(d.presets) : [];
    if (mode === "none") config.value = false;
    else if (mode === "temperature" || mode === "brightness") config.value = { ...VALUE_PRESETS[mode], ...(presets.length ? { presets } : {}) };
    else if (mode === "custom") {
      const prev = this._mode === "custom" ? d : { ...(old.value || {}), key: (old.value || undefined)?.key || "value" };
      const v: ValueSettings = { key: String(prev.key || "value") };
      if (prev.unit) v.unit = prev.unit;
      for (const k of ["min", "max", "step", "default"] as const) if (typeof prev[k] === "number") v[k] = prev[k];
      if (presets.length) v.presets = presets;
      config.value = v;
    } else if (presets.length) config.value = { key: "", presets };

    const snapMinutes = parseInt(d.snap_minutes, 10);
    if (snapMinutes && snapMinutes !== 15) config.snap_minutes = snapMinutes;
    if (d.show_status === false) config.show_status = false;

    this._mode = mode;
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  protected render() {
    if (!this.hass || !this._config) return nothing;
    const x = this._txt as Record<string, string>;
    return html`<ha-form
      .hass=${this.hass}
      .data=${this._data()}
      .schema=${this._schema()}
      .computeLabel=${(s: { name: string }) => x[s.name] ?? s.name}
      .computeHelper=${(s: { name: string }) => x[`${s.name}_help`]}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}

if (!customElements.get("schedule-painter-card-editor")) customElements.define("schedule-painter-card-editor", SchedulePainterCardEditor);
