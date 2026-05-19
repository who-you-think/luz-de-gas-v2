# Luz de Gas v2 — Site Structure

## Routes (pages)

| Route | File | Description |
|---|---|---|
| `/` | `src/pages/index.astro` | Redirect → `/es/` |
| `/es/` | `src/pages/es/index.astro` | Homepage ES (full) |
| `/ca/` | `src/pages/ca/index.astro` | Homepage CA |
| `/en/` | `src/pages/en/index.astro` | Homepage EN |

---

## Components (`src/components/`)

| File | What it does |
|---|---|
| `Nav.astro` | Fixed top nav: centered logo, left links, right CTA + locale switcher, mobile hamburger |
| `Ribbon.astro` | Top scrolling announcement bar (CSS marquee, SIC pattern) |
| `Button.astro` | Primary / secondary / sold-out button with SIC corner-circle decoration |
| `Footer.astro` | 4-column footer: brand, programme, venues, info/social |

---

## Layouts (`src/layouts/`)

| File | What it does |
|---|---|
| `Layout.astro` | Root HTML: SEO meta, OG, Google Fonts, JSON-LD (MusicVenue), Lenis + IntersectionObserver scroll reveals |

---

## Lib (`src/lib/`)

| File | What it does |
|---|---|
| `motion.ts` | Emil Kowalski motion primitives: `initReveal()`, `initNavScroll()`, `initMagnetic()`, `initLenis()`, easing constants |

---

## Styles (`src/styles/`)

| File | What it does |
|---|---|
| `global.css` | Tailwind v4 `@theme` tokens (void/velvet/stage/tungsten etc.), CSS custom properties (motion easing, layout), all component classes |

---

## i18n (`src/i18n/`)

| File | What it does |
|---|---|
| `index.ts` | 3 locales (es/ca/en); dictionaries for nav, home, footer; `getDictionary()`, `getLocaleFromPath()` |

---

## Assets (`public/`)

| File | What |
|---|---|
| `favicon.svg` | SVG favicon |
| `logo.svg` | Logo vector |
| `referencia/mock-event-{1..4}.webp` | Mock event images (B&W, 3:4 ratio) |

---

## Design System Files

| File | Purpose |
|---|---|
| `DESIGN.md` | Full design tokens (colors, typography, spacing, motion, component spec). Mirrors SIC reference structure. |
| `SKILL.md` | Emil Kowalski animation principles — frequency-first, purpose-driven, easing philosophy, timing table |

---

## Config

| File | Key details |
|---|---|
| `package.json` | astro ^6.3.5, gsap ^3.15.0, lenis ^1.3.23, tailwindcss ^4.3.0, react ^19.0.0, @astrojs/react, @tailwindcss/vite |
| `pnpm-workspace.yaml` | `allowBuilds: esbuild: true, sharp: true` |
| `astro.config.mjs` | Integrations: @astrojs/react; Vite: @tailwindcss/vite; i18n: es/ca/en |
| `tsconfig.json` | Strict, JSX react-jsx, paths `@/*` |

---

## Key Patterns

### Reference → Luz de Gas mapping (SIC pattern → adapted)
- **Ribbon**: Top scrolling bar (SIC: blue/white news ticker → curtain bg + ghost text + tungsten arrow icon)
- **Nav**: Centered logo, left links, right CTA (exact SIC pattern, dark palette)
- **Button corners**: SIC signature corner-circle decoration (22px circles at 4 corners) — adapted dark
- **Hero stats bar**: 4 numbers separated by hairlines (SIC-style) below hero copy
- **Section label**: `[TEXT] ──────────── [link]` horizontal divider pattern
- **Event grid**: 4-col portrait cards (3:4) with meta + title + badges + time
- **Heritage timeline**: Year / hairline / title+desc rows with tungsten year color
- **Subscribe**: Centered copy + email input + button

### Motion (SKILL.md)
- Scroll reveal: CSS transitions on `[data-reveal]` → `.is-visible` (IntersectionObserver)
- Nav scroll: `.is-scrolled` class on `#nav` (void bg opacity 0→0.92 + blur)
- Event card hover: `transform: scale(1.03)` (image only, 200ms ease-out)
- Button active: `transform: scale(0.97)` (instant, pure CSS)
- Ribbon: CSS `linear` keyframe (no easing on constant motion)
- No animation on nav links, locale switching, filter toggles

### Design tokens CSS custom properties
```css
--color-void / velvet / stage / curtain / ghost / mist / smoke / shadow
--color-tungsten / tungsten-dim / tungsten-glow
--color-sold-out / live
--ease-enter / exit / spotlight / curtain / hover
--dur-instant / swift / smooth / dramatic
--side-pad (clamp responsive padding)
```

### Typography classes
`.text-display` `.text-headline` `.text-subhead` `.text-body` `.text-mono` `.text-caption` `.text-nav`

### Button classes
`.btn` `.btn-primary` `.btn-secondary` `.btn-sold-out`

### Layout classes
`.layout-container` `.layout-narrow` `.layout-section` `.layout-section-sm`

### Card classes
`.card-event` `.card-event__image` `.card-event__body` `.card-event__meta` `.card-event__title` `.card-event__time` `.card-event__badges`

### Badge classes
`.badge` `.badge-sold-out` `.badge-age` `.badge-live`

### Section pattern
`.section-label` `.section-label__text` `.section-label__line`
