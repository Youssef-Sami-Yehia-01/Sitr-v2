# سِتر | SITR — Modest-Wear E-Commerce Experience

An Awwwards-style 3D e-commerce site for an Egyptian niqab store, fully bilingual
(Arabic-first RTL / English LTR), built with **Three.js**, **GSAP (ScrollTrigger)**,
**Lenis** and **Vite** — no frameworks, no asset downloads: every visual is
procedural (GLSL) or generated at runtime from the 3D scene.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build → dist/
npm run preview  # serve the production build
```

## Concept & storytelling

The whole site is one metaphor: **the veil**. A silk cloth — displaced and lit
entirely in shaders — fills the hero like a curtain. As you scroll, the camera
pulls back, the curtain settles, and a procedural Islamic star lattice is drawn
behind it (hero → story → collection → fabrics → footer). In the fabrics
section, choosing a fabric *re-dyes the silk live*. Product photography doesn't
exist — each "photo" is a real render of the 3D draped cloth with a per-product
seed, framing and color, so the catalogue imagery and the live 3D quick-view
are literally the same fabric.

## Architecture

```
src/
├── main.js               composition root — wires everything, owns boot order
├── motion.js             GSAP + ScrollTrigger + Lenis on a single ticker
├── data/products.js      catalogue: products, colors, fabrics, shots (1 source of truth)
├── i18n/                 ar.js / en.js dictionaries + engine (dir/lang/meta swap, EGP Intl)
├── gl/
│   ├── Experience.js     renderer, camera, loop, pointer, quality scaling
│   ├── SilkCloth.js      hero veil (displaced plane)
│   ├── GoldDust.js       additive particle field
│   ├── PatternPlane.js   procedural star lattice
│   ├── ProductStage.js   product turntable + thumbnail renderer (lazy singleton)
│   ├── choreography.js   scroll → uniforms/camera mapping (the "film script")
│   └── shaders/          noise chunk + silk / cloth / dust / pattern GLSL
├── components/           one file per UI concern (cards, cart, dialog, nav…)
└── utils/                dom helpers, device capabilities, JSON-LD injection
```

Key reuse decisions:

- **One fragment shader** lights both the hero veil and the product cloth;
  only the vertex displacement differs.
- **One reveal system** (`[data-reveal]`) animates every section.
- **One catalogue module** feeds cards, quick view, cart, WhatsApp checkout
  *and* the Product/FAQ JSON-LD (no hand-duplicated SEO data).
- **One thumbnail service** caches 3D snapshots for cards and cart rows.

## Performance

- Single fullscreen `WebGLRenderer`; DPR capped (2 desktop / 1.75 touch),
  geometry density halved on touch devices.
- Render loop pauses when the tab is hidden or a dialog covers the scene.
- Product thumbnails rendered once behind the preloader, cached as data URLs.
- Analytic normals in the vertex shader (no CPU geometry updates ever).
- Zero image/video/model downloads; fonts via `display=swap` + preconnect.
- Vendor code split into stable `three` / `motion` chunks.
- `prefers-reduced-motion`: no smooth scroll, no scrub timelines, no parallax —
  the silk settles into a gentle, almost-still state.

## Accessibility & SEO

- Semantic landmarks, skip link, focus trap in dialogs, `aria-pressed`
  swatches, `aria-live` toast, Arabic text animated only as whole blocks
  (letter-splitting breaks Arabic ligatures).
- Static Arabic content in `index.html` (crawlable without JS), `hreflang`
  alternates, canonical, Open Graph/Twitter cards, `ClothingStore` +
  `ItemList`/`Product` + `FAQPage` JSON-LD, sitemap.xml, robots.txt.
- Prices localized with `Intl.NumberFormat` (Eastern Arabic numerals in ar-EG).

## Content authenticity

Real Egyptian market details: EGP pricing, cash on delivery / InstaPay /
Vodafone Cash, governorate shipping windows, WhatsApp checkout (the standard
small-store flow in Egypt), fabric specs (Korean chiffon, Saudi crepe) and the
Quranic verse (Al-Ahzab 59) with Saheeh International translation in English.
