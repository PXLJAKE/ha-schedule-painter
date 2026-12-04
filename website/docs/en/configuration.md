# Configuration

The card has a visual editor, so you do not have to write YAML. Every setting is optional.

## Settings in the visual editor

| Setting | What it does |
|---|---|
| **Title** | A heading above the card. Empty means no heading. |
| **Schedules** | The schedules shown as tabs. Leave it empty to show every schedule helper. New schedules then appear automatically. |
| **What should each block pass on?** | The value a block carries, see below. |
| **Quick picks** | Named values offered as buttons, written as `Name=value` and separated by commas, for example `Comfort=21, Eco=19, Night=17`. |
| **Grid when dragging** | The step when you drag: 5, 10, 15, 30 or 60 minutes. The default is 15. |
| **Show the "active now" line** | The sentence above the week that says what is active and until when. On by default. |

## Value per block

A block of a Home Assistant schedule can carry extra data. Schedule Painter uses this for one number per block.

| Choice | Meaning |
|---|---|
| **Detect automatically** | The card looks at the plan. If its blocks already carry a number, that one is used. Otherwise the plan is on/off only. While editing you choose per schedule between on/off, temperature and brightness. This is the default and fits a card that shows different kinds of schedules. |
| **Temperature (°C)** | Attribute `temperature` in °C, from 5 to 30 in steps of 0.5. |
| **Brightness (%)** | Attribute `brightness` in %, from 0 to 100. |
| **Custom value** | You choose the attribute name, the unit, the smallest and largest value, the step and the starting value. |
| **Nothing, only on/off** | Blocks carry no value. |

Why does this matter? While a block runs, Home Assistant shows its value as an attribute of the schedule entity. An automation can read it, see [Values and automations](usage/values.md).

## YAML

```yaml
type: custom:schedule-painter-card
title: Heating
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
snap_minutes: 15
show_status: true
```

| Option | Default | Meaning |
|---|---|---|
| `title` | none | Heading above the card. |
| `entities` | all schedules | Schedules shown as tabs. |
| `value` | detect | `key`, `unit`, `min`, `max`, `step`, `default` and `presets`. `false` means on/off only. |
| `snap_minutes` | `15` | Grid when dragging. |
| `show_status` | `true` | Show the "active now" line. |

## Different settings per schedule

In YAML an entry of `entities` can be written out, with its own name and its own value settings. This is useful when one card holds a heating plan and a light plan.

```yaml
type: custom:schedule-painter-card
entities:
  - entity: schedule.bathroom
    name: Bath
    value:
      key: temperature
      unit: °C
      min: 5
      max: 30
      step: 0.5
  - entity: schedule.hallway_light
    value:
      key: brightness
      unit: "%"
      min: 0
      max: 100
      step: 5
  - entity: schedule.pump
    value: false
```
