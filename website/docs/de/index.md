# Schedule Painter

**Ein Wochenplan-Editor für den Finger, für die eigenen Zeitpläne von Home Assistant.**

Home Assistant hat einen eingebauten Helfer namens **Zeitplan**: ein Wochenplan, der zu den gewählten Zeiten „an“ ist. Der mitgelieferte Editor ist für Maus und große Bildschirme gemacht. Schedule Painter ist eine Dashboard-Karte, die diese Pläne auf einen Blick zeigt und sich am Handy bedienen lässt: Block malen, an den Rändern ziehen, einen Wert wie eine Temperatur vergeben, speichern.

![Wochenübersicht mit Tabs für jeden Zeitplan](../assets/overview-de.png){ width="320" style="vertical-align: top" }
![Tageseditor mit ausgewähltem Block](../assets/editor-de.png){ width="320" style="vertical-align: top" }

*Die Bilder zeigen Beispiel-Zeitpläne, kein echtes Zuhause.*

## Was Schedule Painter kann

- **Tabs** für alle Zeitpläne oder nur die, die du auswählst. Ein Punkt zeigt, welcher Zeitplan gerade an ist.
- **Die Woche auf einen Blick**: ein farbiger Balken pro Tag, eine Linie für „jetzt“ und ein Satz in Klartext wie „21,0 °C bis 22:00“.
- **Tagesgruppen** wie in Thermostat-Apps: jeder Tag für sich, Mo–Fr plus Samstag und Sonntag, oder ein Plan für die ganze Woche.
- **Malen und ziehen**: auf eine freie Stelle tippen oder darüber ziehen legt einen Block an, Block ziehen verschiebt ihn, an den Griffen ziehen ändert Start und Ende.
- **Ein Wert pro Block**, zum Beispiel 21 °C oder 60 % Helligkeit, mit Schnellwahl wie Komfort, Eco und Nacht. Automationen können diesen Wert lesen.
- **Vorlagen, Kopieren auf andere Tage, Rückgängig.** Geschrieben wird erst, wenn du **Speichern** drückst.
- **Neue Zeitpläne** lassen sich direkt in der Karte anlegen.
- Folgt deinem Home-Assistant-Design, hell und dunkel. Deutsch und Englisch, automatisch gewählt.

## Keine Zusatz-Integration

Schedule Painter ist nur eine Karte. Sie spricht mit dem Zeitplan-Helfer von Home Assistant, legt keine eigenen Entitäten an und speichert selbst nichts. Wenn du die Karte entfernst, bleiben deine Zeitpläne genau so, wie sie sind.

## Sparsam

Die Karte fragt nicht ständig nach. Sie lädt die Zeitpläne einmal, hört auf Änderungen und zeichnet nur neu, wenn sich einer ihrer Zeitpläne ändert. Sie ist eine kleine Datei mit etwa 21 KB (komprimiert) und passt auf einen Raspberry Pi und alte Wandtablets. Mehr dazu unter [Datenschutz und Ressourcen](privacy.md).

## Nächste Schritte

1. [Schedule Painter installieren](installation.md)
2. [Die Karte einrichten](configuration.md)
3. [Den ersten Zeitplan bearbeiten](usage/editing.md)
