import { describe, expect, it } from "vitest";
import {
  applyMode,
  daysOverwrittenBy,
  detectMode,
  detectValueKey,
  emptyWeek,
  formatTime,
  freeRange,
  fromRaw,
  moveBlock,
  nowIn,
  paintBlock,
  parseTime,
  placeBlock,
  resizeBlock,
  retypeWeek,
  setDays,
  status,
  toRaw,
  valuePosition,
  valueRange,
  type Block,
} from "../src/model";

const b = (f: string, t: string, data?: Record<string, number>): Block => ({ from: parseTime(f), to: parseTime(t), ...(data ? { data } : {}) });

describe("time conversion", () => {
  it("parses and formats", () => {
    expect(parseTime("07:30:00")).toBe(450);
    expect(parseTime("24:00:00")).toBe(1440);
    expect(formatTime(450)).toBe("07:30:00");
    expect(formatTime(1440)).toBe("24:00:00");
    expect(formatTime(5, false)).toBe("00:05");
  });

  it("round-trips Home Assistant data including block data", () => {
    const raw = { monday: [{ from: "06:00:00", to: "08:00:00", data: { temperature: 21 } }, { from: "17:00:00", to: "24:00:00" }] };
    const week = fromRaw(raw);
    expect(week.monday).toHaveLength(2);
    expect(week.tuesday).toEqual([]);
    const back = toRaw(week);
    expect(back.monday).toEqual(raw.monday);
    expect(back.sunday).toEqual([]);
  });
});

describe("grouping", () => {
  it("detects the simplest mode", () => {
    const w = emptyWeek();
    expect(detectMode(w)).toBe("all");
    const work = setDays(w, ["monday", "tuesday", "wednesday", "thursday", "friday"], [b("06:00", "08:00")]);
    expect(detectMode(work)).toBe("weekdays");
    const each = setDays(work, ["wednesday"], [b("09:00", "10:00")]);
    expect(detectMode(each)).toBe("each");
  });

  it("names the days a mode switch would overwrite and applies it", () => {
    const w = setDays(emptyWeek(), ["wednesday"], [b("09:00", "10:00")]);
    expect(daysOverwrittenBy(w, "weekdays")).toEqual(["wednesday"]);
    const applied = applyMode(w, "weekdays");
    expect(applied.wednesday).toEqual([]);
    expect(daysOverwrittenBy(w, "each")).toEqual([]);
  });
});

describe("editing a day", () => {
  const day = [b("06:00", "08:00"), b("17:00", "22:00")];

  it("finds the free room around a block", () => {
    expect(freeRange(day, 0)).toEqual({ min: 0, max: 1020 });
    expect(freeRange(day, -1, 600)).toEqual({ min: 480, max: 1020 });
  });

  it("places a block like tado: overlaps are trimmed, split or removed", () => {
    const r = placeBlock(day, b("07:00", "18:00"));
    expect(r.blocks.map((x) => [x.from, x.to])).toEqual([
      [360, 420],
      [420, 1080],
      [1080, 1320],
    ]);
    expect(r.index).toBe(1);
    const split = placeBlock([b("00:00", "24:00")], b("12:00", "13:00"));
    expect(split.blocks.map((x) => [x.from, x.to])).toEqual([
      [0, 720],
      [720, 780],
      [780, 1440],
    ]);
    const gone = placeBlock(day, b("05:00", "09:00"));
    expect(gone.blocks).toHaveLength(2);
  });

  it("moves and resizes without crossing neighbours", () => {
    expect(moveBlock(day, 0, 1000)[0]).toMatchObject({ from: 900, to: 1020 });
    expect(moveBlock(day, 0, -1000)[0]).toMatchObject({ from: 0, to: 120 });
    expect(resizeBlock(day, 0, "to", 1200, 15)[0].to).toBe(1020);
    expect(resizeBlock(day, 0, "from", 500, 15)[0].from).toBe(465);
  });

  it("paints inside the free gap only", () => {
    expect(paintBlock(day, 600, 1200, 15)).toMatchObject({ from: 600, to: 1020 });
    expect(paintBlock(day, 900, 600, 15)).toMatchObject({ from: 600, to: 900 });
    expect(paintBlock(day, 420, 600, 15)).toBeNull(); // starts inside a block
    expect(paintBlock([b("00:00", "10:00"), b("10:10", "24:00")], 600, 605, 15)).toBeNull(); // gap too small
    expect(paintBlock(day, 1010, 1010, 15)).toMatchObject({ from: 1005, to: 1020 });
  });
});

describe("status", () => {
  const week = setDays(emptyWeek(), ["monday", "tuesday", "wednesday", "thursday", "friday"], [b("05:30", "08:00", { temperature: 19 }), b("17:00", "22:00", { temperature: 21 })]);

  it("reports the active block and its end", () => {
    const s = status(week, { day: 3, minute: 20 * 60 });
    expect(s.active?.data?.temperature).toBe(21);
    expect(s.until).toEqual({ dayOffset: 0, minute: 22 * 60 });
  });

  it("reports the next start when off, also over the weekend", () => {
    const s = status(week, { day: 4, minute: 23 * 60 });
    expect(s.active).toBeNull();
    expect(s.until).toEqual({ dayOffset: 3, minute: 330 });
    expect(s.next?.data?.temperature).toBe(19);
  });

  it("joins blocks over midnight with the same value", () => {
    const w = setDays(emptyWeek(), ["monday"], [b("20:00", "24:00", { temperature: 18 })]);
    const w2 = setDays(w, ["tuesday"], [b("00:00", "06:00", { temperature: 18 })]);
    expect(status(w2, { day: 0, minute: 21 * 60 }).until).toEqual({ dayOffset: 1, minute: 360 });
  });

  it("never changes when always on", () => {
    const always = setDays(emptyWeek(), ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], [b("00:00", "24:00")]);
    expect(status(always, { day: 2, minute: 100 }).until).toBeNull();
  });
});

describe("values", () => {
  it("positions values on the colour scale", () => {
    expect(valuePosition(17.5, { key: "t", min: 5, max: 30 })).toBe(0.5);
    expect(valuePosition(40, { key: "t", min: 5, max: 30 })).toBe(1);
    expect(valuePosition("x", { key: "t" })).toBeNull();
    // the scale follows the values really used, so 19 and 21 differ clearly
    expect(valuePosition(19, { key: "t", min: 5, max: 30 }, { min: 19, max: 21 })).toBe(0);
    expect(valuePosition(21, { key: "t", min: 5, max: 30 }, { min: 19, max: 21 })).toBe(1);
    const w = setDays(emptyWeek(), ["monday"], [b("06:00", "07:00", { t: 19 }), b("08:00", "09:00", { t: 21 })]);
    expect(valueRange(w, "t")).toEqual({ min: 19, max: 21 });
    expect(valueRange(w, "x")).toBeNull();
  });

  it("detects the value key already used", () => {
    const w = setDays(emptyWeek(), ["monday"], [b("06:00", "07:00", { temperature: 20 })]);
    expect(detectValueKey(w)).toBe("temperature");
    expect(detectValueKey(emptyWeek())).toBeUndefined();
  });
});

describe("kind of value", () => {
  const w = setDays(emptyWeek(), ["monday"], [b("06:00", "07:00", { temperature: 20 }), { from: 480, to: 540, data: { temperature: 21, note: "x" } }, b("10:00", "11:00")]);

  it("turns a plan with values into on/off only and keeps other data", () => {
    const off = retypeWeek(w, "temperature", undefined);
    expect(off.monday[0].data).toBeUndefined();
    expect(off.monday[1].data).toEqual({ note: "x" });
    expect(w.monday[0].data).toEqual({ temperature: 20 }); // the original is untouched
  });

  it("gives every block the new value and keeps numbers already there", () => {
    const bright = retypeWeek(w, "temperature", "brightness", 80);
    expect(bright.monday.map((x) => x.data?.brightness)).toEqual([80, 80, 80]);
    expect(bright.monday[0].data?.temperature).toBeUndefined();
    const same = retypeWeek(w, undefined, "temperature", 20);
    expect(same.monday.map((x) => x.data?.temperature)).toEqual([20, 21, 20]);
  });
});

describe("time zone", () => {
  it("reads weekday and minute in a zone", () => {
    // Monday 2026-11-30 23:30 UTC is Tuesday 00:30 in Berlin
    const n = nowIn("Europe/Berlin", new Date(Date.UTC(2026, 10, 30, 23, 30)));
    expect(n).toEqual({ day: 1, minute: 30 });
  });
});
