# Values and automations

## What a schedule does

A schedule is an entity such as `schedule.bathroom`. During a block it is `on`, outside the blocks it is `off`. On its own it switches nothing. An automation, or an integration that accepts a schedule, turns it into action.

## What the value is for

If a block carries a value, Home Assistant shows it as an attribute of the entity while the block runs. With the value type **Temperature** and a block set to 21, the entity has the attribute `temperature: 21`. When the block ends, the attribute disappears.

So one schedule can say more than on and off: 19 °C in the morning, 21 °C in the evening.

## Example: a thermostat follows the schedule

```yaml
alias: Bathroom follows its schedule
triggers:
  - trigger: state
    entity_id: schedule.bathroom
actions:
  - action: climate.set_temperature
    target:
      entity_id: climate.bathroom
    data:
      temperature: "{{ state_attr('schedule.bathroom', 'temperature') | default(17, true) }}"
```

What happens here:

- The trigger fires whenever the schedule changes. That includes the change from one block to the next with a different value.
- During a block the thermostat gets the value of the block.
- Outside the blocks there is no value, so `default(17, true)` sets 17 °C. Choose your own base temperature here.

## Example: light with a brightness

Use the value type **Brightness** in the card, then:

```yaml
alias: Hallway light follows its schedule
triggers:
  - trigger: state
    entity_id: schedule.hallway_light
actions:
  - if:
      - condition: state
        entity_id: schedule.hallway_light
        state: "on"
    then:
      - action: light.turn_on
        target:
          entity_id: light.hallway
        data:
          brightness_pct: "{{ state_attr('schedule.hallway_light', 'brightness') | default(100, true) }}"
    else:
      - action: light.turn_off
        target:
          entity_id: light.hallway
```

## Colours

The colour of a block follows its value, from cool for low values to warm for high ones. The scale is spread over the values the plan really uses, so 19 °C and 21 °C look clearly different.

## Quick picks

Quick picks are named values such as Comfort = 21. They appear as buttons when you tap a block. They are only a shortcut for typing the number. The schedule stores the number, not the name.
