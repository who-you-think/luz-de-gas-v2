---
name: Luz de Gas — Belle Époque
version: "2.0-new"
description: "Extreme Belle Époque variant — parchment, bordeaux, or, noir. ASCII art. Ornate."
colors:
  ivoire:    "#FAF8F2"
  craie:     "#EDE7DD"
  dentelle:  "#D6C9B8"
  poussiere: "#B0A898"
  sepia:     "#6B5C4E"
  charbon:   "#1A1714"
  cendre:    "#2E2924"
  noir:      "#0D0B0A"
  or:        "#C8A84B"
  or-dim:    "#9B7A2E"
  or-glow:   "#EDD98A"
  bordeaux:  "#8B1C3A"
  rouge:     "#C5394A"
  rose:      "#E8A0A8"
typography:
  display:
    fontFamily: "Cormorant Garamond"
    fontSize: "clamp(3.5rem, 9vw, 7.5rem)"
    fontWeight: 300
    fontStyle: italic
    lineHeight: 0.95
    letterSpacing: -0.04em
  headline:
    fontFamily: "Cormorant Garamond"
    fontSize: "clamp(2rem, 5vw, 4rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: -0.02em
  subhead:
    fontFamily: "Cormorant Garamond"
    fontSize: "clamp(1.25rem, 2.5vw, 2rem)"
    fontWeight: 300
    fontStyle: italic
    lineHeight: 1.35
  body:
    fontFamily: "Cormorant Garamond"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.75
  mono:
    fontFamily: "JetBrains Mono"
    fontSize: "0.7rem"
    fontWeight: 400
    letterSpacing: "0.1em"
  caption:
    fontFamily: "JetBrains Mono"
    fontSize: "0.6rem"
    letterSpacing: "0.12em"
  nav:
    fontFamily: "JetBrains Mono"
    fontSize: "0.65rem"
    fontWeight: 500
    letterSpacing: "0.14em"
    textTransform: uppercase
motion:
  ease-enter:  "cubic-bezier(0.16, 1, 0.3, 1)"
  ease-exit:   "cubic-bezier(0.55, 0, 1, 0.45)"
  ease-drama:  "cubic-bezier(0.65, 0, 0.35, 1)"
  ease-hover:  "cubic-bezier(0.4, 0, 0.2, 1)"
  dur-micro:   "120ms"
  dur-swift:   "250ms"
  dur-smooth:  "600ms"
  dur-drama:   "1000ms"
---

# Overview

**Extreme Belle Époque.** This is the inverse of the dark theatrical main site — bright parchment, ornate, vivid crimson and gold, heavy serif typography, ASCII art frames in place of photographs. Every element quotes the Parisian aesthetic of 1890–1910 filtered through a contemporary editorial lens.

Structural DNA is identical to Social Impact Capital reference: same nav architecture, same ribbon, same corner-circle buttons, same rhythm. Only the decoration, palette, and typographic texture change.

## Palette

| Token | Hex | Usage |
|---|---|---|
| `ivoire` | `#FAF8F2` | Base parchment background |
| `craie` | `#EDE7DD` | Alternate section background |
| `dentelle` | `#D6C9B8` | Lace — borders, dividers on light |
| `poussière` | `#B0A898` | Secondary text on light |
| `sépia` | `#6B5C4E` | Tertiary text, captions on light |
| `charbon` | `#1A1714` | Dark sections (events, footer) |
| `cendre` | `#2E2924` | Slightly lighter dark (card bg) |
| `noir` | `#0D0B0A` | Deep black for primary text |
| `or` | `#C8A84B` | Gold — primary accent |
| `or-dim` | `#9B7A2E` | Gold hover state |
| `or-glow` | `#EDD98A` | Gold glow, highlights |
| `bordeaux` | `#8B1C3A` | Deep crimson — secondary accent |
| `rouge` | `#C5394A` | Vivid red — emphasis |
| `rose` | `#E8A0A8` | Pastel rose — gentle accent |

**Rule:** Never use bordeaux and or on the same element — they compete. Choose one accent per section.

## Typography

**Cormorant Garamond** — the primary face. Use 300 italic for the largest sizes (display), 400 roman for headlines and body, 600/700 for dramatic emphasis. The extreme contrast between hairline strokes and thick stems is the Belle Époque signature.

**JetBrains Mono** — unchanged from main site. Used for all structural/navigational elements. The crisp digital mono vs. the ornate classical serif creates the key visual tension.

### Scale

| Class | Size | Weight/Style | Usage |
|---|---|---|---|
| `.be-display` | clamp(3.5–7.5rem) | 300 italic | Hero headlines |
| `.be-headline` | clamp(2–4rem) | 400 | Section titles |
| `.be-subhead` | clamp(1.25–2rem) | 300 italic | Taglines, quotes |
| `.be-body` | 1.125rem | 400 | Running text |
| `.be-mono` | 0.7rem | 400 | Metadata, dates |
| `.be-caption` | 0.6rem | 400 | Labels, captions |
| `.be-nav` | 0.65rem | 500 | Navigation (mono, uppercase) |

## ASCII Art Vocabulary

ASCII frames replace photographs. Use `<pre>` blocks in `JetBrains Mono` with color class applied.

### Frame palette on dark (charbon) sections
```
╔══════════════════════════╗    → or (gold) stroke
║ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ║    → dentelle (lace) dashes
║                          ║
║   ✦  EVENT TITLE   ✦    ║    → or-glow text
║                          ║
╚══════════════════════════╝    → or stroke
```

### Frame palette on light (ivoire) sections
```
┌─────────────────────────┐     → dentelle stroke
│ · · · · · · · · · · · · │    → sepia dots
│                          │
│     VENUE NAME           │    → noir text
│                          │
└─────────────────────────┘     → dentelle stroke
```

### Ornamental dividers
```
◆ ──────────────── ◆            or divider
❧ ·  ·  ·  ·  ·  ❧            rose ornamental
━━━━━━ ✦ ━━━━━━━                or-glow star
```

## Patterns

CSS repeating-gradient patterns add texture without images:

- **Damask lattice** (ivoire sections): subtle `or` 8% opacity diamond grid, 20px × 20px
- **Grain** (dark sections): very fine noise via repeating linear gradients
- **Pinstripe** (hero): ultra-fine vertical lines, `dentelle` 15% opacity, 40px repeat

## SIC Reference → Belle Époque Mapping

| SIC Element | Belle Époque Adaptation |
|---|---|
| Dark ribbon (#282828 bg) | Bordeaux ribbon (`#8B1C3A` bg, `or-glow` text) |
| White/cream nav (`#fcfcfc` bg) | Ivoire nav (`#FAF8F2` bg, noir links) |
| Blue accent `#2a2ecd` | Gold `#C8A84B` — or bordeaux `#8B1C3A` |
| Corner-circle buttons | Same structure, `or`/`bordeaux` palette |
| Portrait photo cards | ASCII frame cards (`╔══╗║╚══╝`) |
| Clean grid sections | Ornate sections with CSS lattice patterns |
| Minimal dividers (1px) | Ornamental dividers (`◆ ───── ◆`) |

## Motion (SKILL.md — same principles)

- **Frequency-first**: No animation on nav links or locale switching
- **Entering**: `ease-enter: cubic-bezier(0.16, 1, 0.3, 1)` — fast start, natural settle
- **Hover**: `ease-hover: cubic-bezier(0.4, 0, 0.2, 1)` — 150ms max
- **Scroll reveals** (new for Belle Époque): directional — up, left, right, scale
- **ASCII frame draw**: `clip-path: inset(0 100% 0 0)` → `inset(0 0% 0 0)` on enter (600ms)
- **Gold line draw**: `scaleX(0)` → `scaleX(1)` (600ms, ease-drama) for ornamental lines
- **Never**: Animate nav, language switch, filter actions

## Do's and Don'ts

### Do
- Use Cormorant Garamond italic for the most important text
- Use `or` (gold) as the dominant accent; `bordeaux` only for maximum drama
- Use ASCII art frames to create visual weight where images would go
- Use the CSS damask pattern to add texture without visual noise
- Pair wide letterspacing on mono elements with tight letterspacing on display
- Use hairline `dentelle` borders (1px) for structure on light sections

### Don't
- Mix both `or` and `bordeaux` on the same card/section
- Use Cormorant Garamond below 1rem — it's illegible at small sizes
- Use sans-serif anywhere — this design has zero sans; the mono is the structural counter
- Center-align body text blocks — left-align is editorial
- Skip the ornamental ornament on section headers — it's load-bearing
