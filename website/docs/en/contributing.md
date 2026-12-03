# Contributing

Bug reports, ideas and pull requests are welcome in the [repository on GitHub](https://github.com/PXLJAKE/ha-schedule-painter).

## Report a problem

Open an [issue](https://github.com/PXLJAKE/ha-schedule-painter/issues) and include:

- your Home Assistant version and the Schedule Painter version
- the device and browser or app
- what you expected and what happened
- messages from the browser console, if there are any

## Development

You need Node.js 22.

```bash
npm ci
npm run check
```

`npm run check` runs the type check, the tests and the build. The card is in `src/`, the logic without any user interface in `src/model.ts` with its tests in `test/`.

Please send changes as a pull request. Every pull request is checked automatically.

## Work on this website

The sources of this website are in the folder `website/` of the repository, with the pages in `website/docs/en/` and `website/docs/de/`. Please change both languages together.

```bash
cd website
pip install --require-hashes -r requirements.txt
mkdocs serve
```

`./build.sh` builds the site the way it is published.

## Licence

Schedule Painter is published under the [Apache-2.0 licence](https://github.com/PXLJAKE/ha-schedule-painter/blob/main/LICENSE).
