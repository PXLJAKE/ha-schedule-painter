# Zeitplan bearbeiten

## Die Übersicht

Jeder Tab ist ein Zeitplan. Der Punkt am Tab ist grün, solange dieser Zeitplan an ist. Unter den Tabs siehst du:

- einen Satz, der sagt, was gerade gilt und bis wann,
- einen Balken pro Tag, mit einem farbigen Stück für jeden Block,
- eine dünne Linie für die aktuelle Uhrzeit.

Mit **Bearbeiten** änderst du den Plan. Ein Tipp auf einen Tag öffnet den Editor gleich bei diesem Tag.

![Wochenübersicht](../../assets/overview-de.png){ width="320" }

## Was ein Block weitergibt

Ganz oben im Editor wählst du pro Zeitplan, was seine Blöcke weitergeben:

| Auswahl | Bedeutung |
|---|---|
| **Nur an/aus** | Der Zeitplan ist während der Blöcke „an“, sonst „aus“. Gut für Pumpen, Steckdosen oder Freigaben. |
| **Temperatur** | Jeder Block trägt zusätzlich eine Temperatur in °C. Gut für Heizpläne. |
| **Helligkeit** | Jeder Block trägt zusätzlich eine Helligkeit in %. Gut für Lichtpläne. |

Du musst das nur einmal wählen. Nach dem Speichern erkennt die Karte am Plan selbst, was er trägt. Beim Wechsel bekommen vorhandene Blöcke den Startwert der neuen Art, und der alte Wert wird entfernt. Geschrieben wird auch das erst mit **Speichern**.

Die Auswahl fehlt, wenn die [Karten-Einstellungen](../configuration.md#wert-pro-block) den Wert fest vorgeben. Dann gilt für alle Zeitpläne der Karte, was dort steht.

## Tagesgruppen

Oben im Editor wählst du, wie die Woche aufgeteilt ist:

| Auswahl | Bedeutung |
|---|---|
| **Jeder Tag** | Jeder Tag hat seinen eigenen Plan. Der Editor startet immer hier. |
| **Mo–Fr · Sa · So** | Ein Plan für die Werktage, je einer für Samstag und Sonntag. |
| **Mo–So** | Ein Plan für die ganze Woche. |

Darunter wählst du den Tag oder die Gruppe, die du ändern willst.

!!! note "Warum die Karte vor dem Wechsel der Gruppe fragt"
    Eine gröbere Gruppe hat Platz für weniger Pläne. Wechselst du von „Jeder Tag“ auf „Mo–So“, bekommen alle Tage den Plan vom Montag, und die anderen verlieren ihre eigenen Zeiten. Die Karte nennt die Tage, die sich ändern würden, und wartet auf dein OK. So geht nichts aus Versehen verloren, und **Rückgängig** holt es zurück.

## Blöcke anlegen, verschieben und ändern

![Tageseditor mit ausgewähltem Block](../../assets/editor-de.png){ width="320" }

- **Anlegen**: auf eine freie Stelle tippen oder so lang darüber ziehen, wie der Block werden soll.
- **Verschieben**: den Block nach oben oder unten ziehen.
- **Start oder Ende ändern**: Block antippen, dann am Griff oben oder unten ziehen.
- **Genaue Zeiten und Wert**: Block antippen. Es öffnet sich ein kleines Feld mit **Von**, **Bis** und dem Wert.
- **Löschen**: Block antippen, dann **Löschen**.

Blöcke überlappen nie. Beim Ziehen bleibt ein Block an seinem Nachbarn stehen. Tippst du Zeiten ein, die in einen anderen Block reichen, wird dieser gekürzt, geteilt oder entfernt, so wie es Thermostat-Apps machen.

Zeiten rasten im Raster ein, im Standard 15 Minuten. Das Raster änderst du in den [Karten-Einstellungen](../configuration.md).

## Vorlagen, Kopieren und Rückgängig

- **Vorlage** füllt den gewählten Tag oder die Gruppe mit einem fertigen Plan: Arbeitstag, Homeoffice, Wochenende, ganzer Tag oder leer.
- **Kopieren** nimmt den Plan des gewählten Tages und legt ihn auf die Tage, die du ankreuzt.
- **Rückgängig** geht einen Schritt zurück, bis zu 50 Schritte.

## Speichern

Änderungen leben nur in der Karte, bis du **Speichern** drückst. **Verwerfen** wirft sie weg. So kannst du ausprobieren, ohne dass Heizung oder Licht mittendrin reagieren.

## Zeitplan anlegen

Neben den Tabs auf **+** drücken, einen Namen eintippen und **Anlegen** drücken. Der neue Zeitplan ist ein normaler Home-Assistant-Helfer und erscheint auch unter **Einstellungen → Geräte & Dienste → Helfer**.

## Nur ansehen

Zwei Fälle zeigt die Karte ohne den Knopf **Bearbeiten**, mit einer kurzen Erklärung:

- **Du bist kein Admin.** Home Assistant lässt nur Admins Zeitpläne ändern.
- **Der Zeitplan steht in YAML.** Er lässt sich nur in der YAML-Datei ändern.

## Dunkles Design

Die Karte folgt deinem Home-Assistant-Design.

![Tageseditor im dunklen Design](../../assets/editor-dark-de.png){ width="320" }
