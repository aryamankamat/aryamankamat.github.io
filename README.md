# aryamankamat.github.io

My portfolio for event coordination and guest experience roles.

https://aryamankamat.github.io

## Updating it

Needs Node 20 or newer. No packages to install.

```
npm run edit
```

Open http://localhost:4000. Add photos, certificates, roles or references, press **Save and rebuild**, then check **Preview**. Dashed boxes in the preview are empty slots. They don't show on the live site.

When it looks right, commit and push. If you upload through the GitHub website, upload `content`, `assets/uploads` and the `.html` files.

The last saved version is kept in `content/content.backup.json`.

## How it works

`content/content.json` holds the text. `src/build.js` puts it into the page templates in `src/pages` and writes plain HTML to the main folder, which is what GitHub Pages serves.

- `assets/js/floor.js`: the crowd on the home page, drawn on a canvas
- `assets/js/planner-core.js`: the event planner's maths
- `assets/js/planner.js`: the event planner's page
- `editor/`: the local editor, which only accepts connections from this computer

```
npm run build
npm test
```

The planner's staffing rules and their sources are in `RULES` in `planner-core.js`, and shown on the page.

Font: Archivo (SIL Open Font License)
