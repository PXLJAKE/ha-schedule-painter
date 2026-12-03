import type { RawWeek, ValueConfig } from "./model";

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  /** Entity registry as the frontend holds it; a new object only when the registry changes. */
  entities?: Record<string, unknown>;
  user?: { is_admin: boolean; name?: string };
  language?: string;
  locale?: { language: string };
  config?: { time_zone?: string };
  connection: {
    subscribeMessage<T>(callback: (msg: T) => void, msg: Record<string, unknown>): Promise<() => Promise<void> | void>;
  };
  callWS<T>(msg: Record<string, unknown>): Promise<T>;
}

export interface Preset {
  name: string;
  value: number;
}

export interface ValueSettings extends ValueConfig {
  presets?: Preset[];
}

export interface EntityEntry {
  entity: string;
  name?: string;
  value?: ValueSettings | false;
}

export interface SchedulePainterCardConfig {
  type: string;
  title?: string;
  /** Empty or missing: every schedule helper. */
  entities?: Array<string | EntityEntry>;
  /** What each block carries, e.g. a temperature. false = only on/off. */
  value?: ValueSettings | false;
  snap_minutes?: number;
  show_status?: boolean;
}

/** One stored schedule item as the schedule websocket API returns it. */
export interface ScheduleItem extends RawWeek {
  id: string;
  name: string;
  icon?: string;
}
