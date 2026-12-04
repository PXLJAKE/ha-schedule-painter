# Schedule Painter

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz/)
[![Release](https://img.shields.io/github/v/release/PXLJAKE/ha-schedule-painter)](https://github.com/PXLJAKE/ha-schedule-painter/releases)
[![CI](https://github.com/PXLJAKE/ha-schedule-painter/actions/workflows/ci.yml/badge.svg)](https://github.com/PXLJAKE/ha-schedule-painter/actions/workflows/ci.yml)
[![HACS validation](https://github.com/PXLJAKE/ha-schedule-painter/actions/workflows/hacs.yml/badge.svg)](https://github.com/PXLJAKE/ha-schedule-painter/actions/workflows/hacs.yml)
[![License](https://img.shields.io/github/license/PXLJAKE/ha-schedule-painter)](https://github.com/PXLJAKE/ha-schedule-painter/blob/main/LICENSE)

A touch-friendly week editor card for Home Assistant's built-in **Schedule** helper. Paint time blocks with your finger, drag their edges, give each block a value such as a temperature, and save. No extra integration is needed: the card talks to Home Assistant's own schedule API.

<p>
  <img src="https://raw.githubusercontent.com/PXLJAKE/ha-schedule-painter/main/docs/images/overview.png" alt="Week overview with tabs for each schedule" width="260">
  <img src="https://raw.githubusercontent.com/PXLJAKE/ha-schedule-painter/main/docs/images/editor.png" alt="Day editor with a selected block and its settings" width="260">
  <img src="https://raw.githubusercontent.com/PXLJAKE/ha-schedule-painter/main/docs/images/editor-dark.png" alt="Day editor in dark mode" width="260">
</p>

## What it does

- **Tabs** at the top for all your schedules (or the ones you pick). A dot shows which schedule is on right now.
- **Week at a glance**: one coloured bar per day, a line for "now", and a plain sentence such as "21.0 °C until 22:00".
- **Day groups** like in thermostat apps: one plan per day, Mon–Fri plus Saturday and Sunday, or one for the whole week.
- **Paint and drag**: tap or drag over a free spot to add a block, drag a block to move it, drag its handles to change start and end (15-minute grid by default).
- **A value per block**, for example 21 °C or 60 % brightness, with quick picks like Comfort / Eco / Night. Colours follow the value. Home Assistant shows the value as an attribute of the schedule entity while the block runs, so automations can use it.
- **One card for different jobs**: while editing you choose per schedule whether its blocks are on/off only or carry a temperature or brightness.
- **Templates** (workday, home office, weekend, all day, empty), **copy** a day to other days, **undo**, and nothing is written until you press **Save**.
- **Create** new schedules right in the card.
- Users who are not admins, and schedules defined in YAML, are shown read-only with a short explanation.
- Follows your Home Assistant theme (light and dark), works on phones, tablets and desktop. English and German.

## Installation

### Marketplace (HACS)

[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=PXLJAKE&repository=ha-schedule-painter&category=plugin)

Or by hand:

1. Open **Settings → Marketplace** (HACS).
2. Search for **Schedule Painter** and install it. Until it is listed, add `https://github.com/PXLJAKE/ha-schedule-painter` as a custom repository of type **Dashboard**.
3. Reload the browser (or clear the app cache) so the card loads.

### Manual

Download `schedule-painter.js` from the [latest release](https://github.com/PXLJAKE/ha-schedule-painter/releases/latest), copy it to `/config/www/`, and add `/local/schedule-painter.js` as a dashboard resource of type JavaScript module.

## Setup

Add the card from the card picker (**Schedule Painter**) and set it up in the visual editor. Without any settings it shows every schedule helper as a tab and detects the value the plan already uses.

YAML example:

```yaml
type: custom:schedule-painter-card
entities:
  - schedule.bathroom
  - schedule.office
value:
  key: temperature
  unit: °C
  min: 5
  max: 30
  step: 0.5
  default: 20
  presets:
    - name: Comfort
      value: 21
    - name: Eco
      value: 19
```

| Option | Default | Meaning |
| --- | --- | --- |
| `title` | none | Heading above the card. |
| `entities` | all schedules | Schedules shown as tabs. An entry can also be `{entity, name, value}` to override name or value settings per schedule. |
| `value` | detect | What each block carries: `key` (attribute name), `unit`, `min`, `max`, `step`, `default`, `presets`. `false` means on/off only. |
| `snap_minutes` | `15` | Grid when dragging. |
| `show_status` | `true` | Show the "active now" line. |

## Using a block value in an automation

While a block runs, the schedule entity is `on` and carries the block's value as an attribute, for example `temperature: 21`. Outside the blocks it is `off`. An automation can set a thermostat from `state_attr('schedule.bathroom', 'temperature')` whenever the schedule changes.

## FAQ

**I can see the plan but not the Edit button.** Only admins may change schedules in Home Assistant. Schedules defined in YAML can only be changed in YAML.

**Changing the day group asks before it overwrites days.** Switching to a coarser group (for example from "every day" to "Mon–Sun") copies the first day of each group to the others. The card names the days that change and waits for your OK. Undo works too.

**Does the card poll Home Assistant?** No. It loads the schedules once and then listens for changes.

## Light on resources

The card is built to run on small systems and old wall tablets:

- No polling. One subscription delivers the schedules, one slow timer moves the "now" line and pauses while the tab or app is in the background.
- It ignores the stream of unrelated state updates: the card only redraws when one of its own schedules changes.
- Nothing is written to Home Assistant until you press **Save**, and saving is a single call.
- One small file (about 21 KB compressed), no external requests, no extra integration, no entities of its own.

## Reusing the editor

The editor is a standalone element, `<schedule-painter-editor>`, with no Home Assistant dependency. Give it a week (minutes since midnight, optional `data` per block) and listen for `week-changed`. Other cards or integrations can embed it to edit their own weekly plans. See `src/schedule-painter-editor.ts`.

## Release process

Releases are not created by hand. Bump `version` in `package.json` and add a `CHANGELOG.md` entry in a pull request. After the squash merge to `main`, `.github/workflows/release.yml` builds `schedule-painter.js` and creates release `v<version>` (versions with a hyphen become pre-releases).

## License

Apache-2.0
