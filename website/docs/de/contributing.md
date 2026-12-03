# Mitmachen

Fehlermeldungen, Ideen und Pull Requests sind im [Repository auf GitHub](https://github.com/PXLJAKE/ha-schedule-painter) willkommen.

## Ein Problem melden

Öffne ein [Issue](https://github.com/PXLJAKE/ha-schedule-painter/issues) und nenne:

- deine Home-Assistant-Version und die Version von Schedule Painter
- Gerät und Browser oder App
- was du erwartet hast und was passiert ist
- Meldungen aus der Browser-Konsole, falls es welche gibt

## Entwicklung

Du brauchst Node.js 22.

```bash
npm ci
npm run check
```

`npm run check` führt die Typprüfung, die Tests und den Build aus. Die Karte liegt in `src/`, die Logik ohne Oberfläche in `src/model.ts` mit ihren Tests in `test/`.

Bitte schick Änderungen als Pull Request. Jeder Pull Request wird automatisch geprüft.

## An dieser Website arbeiten

Die Quellen dieser Website liegen im Ordner `website/` des Repositorys, die Seiten in `website/docs/en/` und `website/docs/de/`. Bitte ändere beide Sprachen zusammen.

```bash
cd website
pip install --require-hashes -r requirements.txt
mkdocs serve
```

`./build.sh` baut die Seite so, wie sie veröffentlicht wird.

## Lizenz

Schedule Painter steht unter der [Apache-2.0-Lizenz](https://github.com/PXLJAKE/ha-schedule-painter/blob/main/LICENSE).
