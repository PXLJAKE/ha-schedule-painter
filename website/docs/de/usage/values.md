# Werte und Automationen

## Was ein Zeitplan macht

Ein Zeitplan ist eine Entität wie `schedule.bad`. Während eines Blocks ist sie `on`, außerhalb der Blöcke `off`. Von allein schaltet sie nichts. Erst eine Automation, oder eine Integration, die einen Zeitplan annimmt, macht daraus eine Aktion.

## Wofür der Wert da ist

Trägt ein Block einen Wert, zeigt Home Assistant ihn als Attribut der Entität, solange der Block läuft. Mit der Wert-Art **Temperatur** und einem Block mit 21 hat die Entität das Attribut `temperature: 21`. Endet der Block, verschwindet das Attribut.

So kann ein Zeitplan mehr sagen als an und aus: morgens 19 °C, abends 21 °C.

## Beispiel: Ein Thermostat folgt dem Zeitplan

```yaml
alias: Bad folgt dem Zeitplan
triggers:
  - trigger: state
    entity_id: schedule.bad
actions:
  - action: climate.set_temperature
    target:
      entity_id: climate.bad
    data:
      temperature: "{{ state_attr('schedule.bad', 'temperature') | default(17, true) }}"
```

Was hier passiert:

- Der Auslöser feuert bei jeder Änderung des Zeitplans. Dazu gehört auch der Wechsel von einem Block zum nächsten mit anderem Wert.
- Während eines Blocks bekommt das Thermostat den Wert des Blocks.
- Außerhalb der Blöcke gibt es keinen Wert, deshalb setzt `default(17, true)` 17 °C. Trag hier deine eigene Grundtemperatur ein.

## Beispiel: Licht mit Helligkeit

In der Karte die Wert-Art **Helligkeit** wählen, dann:

```yaml
alias: Flurlicht folgt dem Zeitplan
triggers:
  - trigger: state
    entity_id: schedule.flurlicht
actions:
  - if:
      - condition: state
        entity_id: schedule.flurlicht
        state: "on"
    then:
      - action: light.turn_on
        target:
          entity_id: light.flur
        data:
          brightness_pct: "{{ state_attr('schedule.flurlicht', 'brightness') | default(100, true) }}"
    else:
      - action: light.turn_off
        target:
          entity_id: light.flur
```

## Farben

Die Farbe eines Blocks folgt seinem Wert, von kühl für niedrige Werte bis warm für hohe. Die Skala verteilt sich auf die Werte, die der Plan wirklich nutzt. So sehen 19 °C und 21 °C deutlich verschieden aus.

## Schnellwahl

Schnellwahlen sind benannte Werte wie Komfort = 21. Sie erscheinen als Knöpfe, wenn du einen Block antippst. Sie sind nur eine Abkürzung für das Eintippen der Zahl. Der Zeitplan speichert die Zahl, nicht den Namen.
