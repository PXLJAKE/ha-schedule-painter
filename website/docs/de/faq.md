# FAQ

## Brauche ich eine Zusatz-Integration?

Nein. Die Karte nutzt den Zeitplan-Helfer, der zu Home Assistant gehört.

## Ich sehe den Plan, aber keinen Knopf „Bearbeiten“. Warum?

Home Assistant lässt nur Admins Zeitpläne ändern. Zeitpläne, die in YAML stehen, lassen sich nur dort ändern. Die Karte sagt, welcher der beiden Fälle zutrifft.

## Warum startet der Editor immer mit „Jeder Tag“?

Weil das die einzige Auswahl ist, die nie etwas ändert. Die anderen Gruppen legen einen Plan auf mehrere Tage. Die wählst du selbst, wenn du das willst.

## Warum fragt die Karte, bevor sie die Tagesgruppe wechselt?

Eine gröbere Gruppe überschreibt Tage. Die Karte nennt sie vorher und wartet auf dein OK. Siehe [Tagesgruppen](usage/editing.md#tagesgruppen).

## Kann eine Karte Heizpläne und einfache An/Aus-Pläne zusammen zeigen?

Ja. Lass in den Karten-Einstellungen „Automatisch erkennen“ stehen. Dann wählst du beim Bearbeiten pro Zeitplan, ob er nur an/aus ist oder eine Temperatur oder Helligkeit trägt. Siehe [Was ein Block weitergibt](usage/editing.md#was-ein-block-weitergibt).

## Kann ein Block über Mitternacht laufen?

Ein Tag endet um 24:00. Für einen Block über Mitternacht legst du einen Block bis 24:00 und einen ab 00:00 am nächsten Tag an. Die Statuszeile fasst beide zusammen, wenn sie denselben Wert tragen.

## Können sich zwei Blöcke überlappen?

Nein. Home Assistant erlaubt das nicht, und die Karte hält Blöcke beim Ziehen auseinander.

## Schaltet der Zeitplan meine Heizung von allein?

Nein. Ein Zeitplan sagt nur „an“ oder „aus“ und gibt einen Wert weiter. Erst eine Automation macht daraus eine Aktion, siehe [Werte und Automationen](usage/values.md).

## Läuft das auf Handy und Wandtablet?

Ja, dafür wurde die Karte zuerst gebaut. Mit Maus und Tastatur geht es genauso.

## Fragt die Karte Home Assistant ständig ab?

Nein. Siehe [Datenschutz und Ressourcen](privacy.md#ressourcen).

## Welche Sprachen gibt es?

Deutsch und Englisch. Die Karte folgt der Sprache deines Home-Assistant-Benutzers.
