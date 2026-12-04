# Editing a schedule

## The overview

Each tab is one schedule. The dot on a tab is green while that schedule is on. Below the tabs you see:

- a sentence that says what is active now and until when,
- one bar per day, with a coloured piece for every block,
- a thin line for the current time.

Press **Edit** to change the plan. Tapping a day opens the editor on that day.

![Week overview](../../assets/overview-en.png){ width="320" }

## What a block passes on

At the very top of the editor you choose per schedule what its blocks pass on:

| Choice | Meaning |
|---|---|
| **On/off only** | The schedule is "on" during the blocks and "off" otherwise. Good for pumps, plugs or enabling something. |
| **Temperature** | Each block also carries a temperature in °C. Good for heating plans. |
| **Brightness** | Each block also carries a brightness in %. Good for light plans. |

You only choose this once. After saving, the card sees from the plan itself what it carries. When you switch, existing blocks get the start value of the new kind and the old value is removed. This, too, is only written when you press **Save**.

The choice is missing when the [card settings](../configuration.md#value-per-block) fix the value. Then every schedule of the card uses what is set there.

## Day groups

At the top of the editor you choose how the week is split:

| Choice | Meaning |
|---|---|
| **Every day** | Each day has its own plan. The editor always starts here. |
| **Mon–Fri · Sat · Sun** | One plan for the working days, one each for Saturday and Sunday. |
| **Mon–Sun** | One plan for the whole week. |

Below that you pick the day or group you want to change.

!!! note "Why the card asks before it changes groups"
    A coarser group has room for fewer plans. If you switch from "Every day" to "Mon–Sun", all days get the plan of Monday, and the others lose their own times. The card names the days that would change and waits for your OK. Nothing is lost by accident, and **Undo** brings it back.

## Add, move and change blocks

![Day editor with a selected block](../../assets/editor-en.png){ width="320" }

- **Add**: tap a free spot, or drag over it for the length you want.
- **Move**: drag the block up or down.
- **Change start or end**: tap the block, then drag the handle at its top or bottom.
- **Exact times and value**: tap the block. A small panel opens with **From**, **To** and the value.
- **Delete**: tap the block, then **Delete**.

Blocks never overlap. A block stops at its neighbour when you drag it. If you type times that reach into another block, that block is shortened, split or removed, as thermostat apps do it.

Times snap to the grid, 15 minutes by default. You can change the grid in the [card settings](../configuration.md).

## Templates, copy and undo

- **Template** fills the chosen day or group with a ready plan: workday, home office, weekend, all day, or empty.
- **Copy** takes the plan of the chosen day and puts it on the days you tick.
- **Undo** steps back, up to 50 steps.

## Save

Changes only live in the card until you press **Save**. **Discard** throws them away. This way you can try things without your heating or lights reacting halfway through.

## Create a schedule

Press **+** next to the tabs, type a name and press **Create**. The new schedule is a normal Home Assistant helper and also appears under **Settings → Devices & services → Helpers**.

## View only

Two cases are shown without the **Edit** button, with a short explanation in the card:

- **You are not an administrator.** Home Assistant only lets administrators change schedules.
- **The schedule is written in YAML.** It can only be changed in the YAML file.

## Dark mode

The card follows your Home Assistant theme.

![Day editor in dark mode](../../assets/editor-dark-en.png){ width="320" }
