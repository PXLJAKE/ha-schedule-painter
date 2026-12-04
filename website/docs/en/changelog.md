# Changelog

The authoritative list is [CHANGELOG.md](https://github.com/PXLJAKE/ha-schedule-painter/blob/main/CHANGELOG.md) in the repository. Releases are published on the [releases page](https://github.com/PXLJAKE/ha-schedule-painter/releases).

## 0.3.0

- New: while editing you choose per schedule what a block passes on: **On/off only**, **Temperature** or **Brightness**. One card now fits heating plans, light plans and simple switching plans at the same time.
- Detected temperature and brightness plans get unit, limits and step by themselves.

## 0.2.3

- This documentation website, in English and German. It comes with every release as `schedule-painter-docs-<version>.zip`.
- README pictures show the current order of the day groups. No change to the card itself.

## 0.2.2

- The editor now always starts with "Every day". You choose the groups Mon–Fri · Sat · Sun and Mon–Sun yourself when you need them.

## 0.2.1

- Day group switch in the order Every day · Mon–Fri · Sat · Sun · Mon–Sun.
- Lighter: the card no longer looks through all entities on every state change. It remembers its schedules and only redraws when one of them changes.
- The "now" line pauses while the tab or app is in the background.
- After a lost connection the list of schedules is loaded again cleanly.

## 0.2.0

- New name: **Schedule Painter**. If you used 0.1.0, change `custom:week-painter-card` to `custom:schedule-painter-card` in your dashboard.
- README with pictures.

## 0.1.0

- First test version: tabs, week overview, day editor with groups, values per block, templates, copy, undo, creating schedules, English and German.
