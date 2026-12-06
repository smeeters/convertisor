# That Changes Everything

🇫🇷 [Version française](README.md)

Penpot plugin: turns one or more tokenized components (buttons, fields…) into a **tablet variant** (or mobile, or whatever you name it) without touching the components. Everything goes through token sets and a theme, following the three-level architecture **foundation → semantic → component**.

## What it does

- **Desktop / variant** comparison table, with the delta for every changed token.
- For each token: pick an existing semantic token, a foundation token, or type a free value (the foundation is found or created).
- **Preview before applying**: nothing is written until you click "Apply".
- Batch processing: convert several selected components in one go.
- **Conversion report**: converted, partial, not converted; missing tokens; fixed values (radius, padding, spacing, font size, stroke width).
- One-click **undo**, based on an operation journal (exact return to the previous state).
- "Used by" section: the components and tokens that consume a semantic token.
- English or French interface (EN/FR selector, remembered; the browser language is detected on first launch).

## Rules applied

| Choice | What is written |
|---|---|
| Existing semantic token | Component token, same name, in `03-…-Variant` |
| Foundation token or free value | Semantic token, same name, in `02-…-Variant` (foundation found or created in `01-…`) |
| Typography | Chosen among semantic tokens only (composite value) |

The variant lives in the **set name**, never in the token name (`penpot-token-naming` convention). The names of the sets that are created are not translated, whatever the interface language.

## Installation

In Penpot: **Main menu → Plugins → Manage plugins**, then paste:

```
https://smeeters.github.io/convertisor/manifest.json
```

> `manifest.json` lives in the repository's **`docs/`** folder, not at the top level: GitHub Pages is set to **"main / docs"** (Settings → Pages). The URL above does not change.

## Development

```
npm install
npm test        # tests, build, plugin.js check
npm run build   # output in docs/ (GitHub Pages, main branch, /docs folder)
```

Layout: `src/plugin.js` (sandbox), `src/main.js` (UI), `src/i18n.js` (EN/FR), `src/core.js` (pure logic), `public/` (manifest, icon, fonts, copied as-is into `docs/`).

The build has two passes: the UI (`index.html`, ES modules) and `src/plugin.js` alone, as a standalone script with no `import`/`export` (Penpot runs it through a restricted `eval`).

## Known limits

- Undo is available while the plugin stays open (a single `Ctrl + Z` also undoes the write).
- Width and height are not analyzed as fixed values.
- An overridden semantic token changes every component token that uses it; the preview warns you.
- Activating the theme can take a few seconds on a large file: the box is unchecked by default.

---

Version 6.0.0
