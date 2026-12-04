# FAQ

## Do I need an extra integration?

No. The card uses the Schedule helper that is part of Home Assistant.

## I see the plan but no Edit button. Why?

Home Assistant only lets administrators change schedules. Schedules that are written in YAML can only be changed there. The card says which of the two applies.

## Why does the editor always start with "Every day"?

Because it is the only choice that never changes anything. The other groups put one plan on several days. You choose them yourself when you want that.

## Why does the card ask before it changes the day group?

A coarser group overwrites days. The card names them first and waits for your OK. See [Day groups](usage/editing.md#day-groups).

## Can one card show heating plans and simple on/off plans together?

Yes. Leave the card settings on "Detect automatically". While editing you then choose per schedule whether it is on/off only or carries a temperature or brightness. See [What a block passes on](usage/editing.md#what-a-block-passes-on).

## Can a block run over midnight?

A day ends at 24:00. For a block over midnight, make one block until 24:00 and one from 00:00 on the next day. The status line joins them when they carry the same value.

## Can two blocks overlap?

No. Home Assistant does not allow it, and the card keeps blocks apart while you drag.

## Does the schedule switch my heating by itself?

No. A schedule only says "on" or "off" and passes on a value. An automation turns it into action, see [Values and automations](usage/values.md).

## Does it work on a phone and on a wall tablet?

Yes, it was built for them first. It also works with mouse and keyboard.

## Does the card poll Home Assistant?

No. See [Privacy and resources](privacy.md#resources).

## Which languages are there?

English and German. The card follows the language of your Home Assistant user.
