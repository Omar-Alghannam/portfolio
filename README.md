# Omar Alghannam — Portfolio

Static site (HTML / CSS / vanilla JS). No build step — deploy the folder as-is to Vercel.

```
index.html                 content & structure
styles.css                 design tokens at the top (:root) — accent, fonts, spacing
script.js                  nav, scroll reveal, architecture/interface tabs, galleries, hero graph
assets/img/*.webp          optimised screenshots
Omar_Alghannam_CV.pdf      résumé
```

## Editing
- **Featured project**: copy an `<article class="case">` block. The right panel supports an
  `Architecture` pane (an `<ol class="flow">` of `flow-node` items) and an `Interface` pane
  (`<div data-gallery>` with `<img>` tags). Captions come from each image's `alt`.
- **Images**: export at ~1600px wide, crop out OS watermarks, save as `.webp`.
- **Accent colour**: change `--accent` / `--accent-2` in `styles.css`.
