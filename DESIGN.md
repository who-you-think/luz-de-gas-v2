---
name: Luz de Gas v2
version: "2.0"
description: "Legendary Barcelona theater and live music venue — Dark Editorial / Modern Theatrical"
colors:
  primary: "#C9A96E"
  void: "#0F0F0F"
  velvet: "#141210"
  stage: "#1A1814"
  curtain: "#23201B"
  ghost: "#EDEAE2"
  mist: "#9E9A90"
  smoke: "#6A665E"
  shadow: "#3D3A35"
  tungsten: "#C9A96E"
  tungsten-dim: "#9E7A3E"
  tungsten-glow: "#E8D5B0"
  sold-out: "#8B3A3A"
  live: "#6B8F71"
typography:
  display:
    fontFamily: "Playfair Display"
    fontSize: 6rem
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: -0.03em
  headline:
    fontFamily: "Playfair Display"
    fontSize: 3rem
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: -0.02em
  subhead:
    fontFamily: "Playfair Display"
    fontSize: 1.5rem
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  body:
    fontFamily: "Playfair Display"
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0.01em
  mono:
    fontFamily: "JetBrains Mono"
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0.08em
  caption:
    fontFamily: "JetBrains Mono"
    fontSize: 0.65rem
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0.1em
  nav:
    fontFamily: "JetBrains Mono"
    fontSize: 0.7rem
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0.12em
rounded:
  sm: 2px
  md: 4px
  lg: 8px
spacing:
  xs: 8px
  sm: 16px
  md: 32px
  lg: 64px
  xl: 128px
  2xl: 192px
  3xl: 288px
motion:
  ease-enter: "cubic-bezier(0.16, 1, 0.3, 1)"
  ease-exit: "cubic-bezier(0.55, 0, 1, 0.45)"
  ease-spotlight: "cubic-bezier(0.22, 1, 0.36, 1)"
  ease-curtain: "cubic-bezier(0.65, 0, 0.35, 1)"
  ease-hover: "cubic-bezier(0.4, 0, 0.2, 1)"
  dur-instant: 150ms
  dur-swift: 300ms
  dur-smooth: 600ms
  dur-dramatic: 1000ms
components:
  button-primary:
    backgroundColor: "{colors.tungsten}"
    textColor: "{colors.void}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: "12px 32px"
  button-primary-hover:
    backgroundColor: "{colors.tungsten-dim}"
    textColor: "{colors.void}"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.ghost}"
    typography: "{typography.mono}"
    border: "1px solid {colors.shadow}"
    rounded: "{rounded.sm}"
    padding: "12px 32px"
  button-secondary-hover:
    borderColor: "{colors.tungsten}"
    textColor: "{colors.tungsten}"
  card-event:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.sm}"
    padding: 0
  nav-link:
    textColor: "{colors.mist}"
    typography: "{typography.nav}"
  nav-link-hover:
    textColor: "{colors.ghost}"
  nav-link-active:
    textColor: "{colors.tungsten}"
---

# Overview

**Architectural Minimalism meets Modern Theatrical.** The UI evokes the moment just before a performance — the hush of a velvet curtain, a single amber spotlight cutting through smoke, the weight of history in a Barcelona theater that has been alive since 1995.

Structurally mirrors the Social Impact Capital reference: identical nav pattern (centered logo, left links, right CTAs), ribbon announcement bar, generous editorial grid, hairline borders — adapted to Luz de Gas's dark-warm palette.

## Brand DNA

- **Heritage**: Barcelona theater since 1995. Not a nightclub — a *sala de concerts* with theater seating, a cocktail club upstairs, and a second room for club sessions.
- **Mood**: Intimate, smoky, amber-lit. Dark but warm. Never cold or clinical.
- **Audience**: Cultured, 25–55, music lovers. They know the difference between a tribute band and the real thing.
- **Vibe**: After-dark, velvet, tungsten, smoke. Premium without pretension.

## Colors

The palette is rooted in deep warm blacks and a single tungsten accent.

| Token | Hex | Usage |
|---|---|---|
| `void` | `#0F0F0F` | Page base background |
| `velvet` | `#141210` | Slightly warmer sections |
| `stage` | `#1A1814` | Cards, panels, elevated surfaces |
| `curtain` | `#23201B` | Borders, hover states, subtle dividers |
| `ghost` | `#EDEAE2` | Primary text — warm off-white, never pure white |
| `mist` | `#9E9A90` | Secondary text, captions, metadata |
| `smoke` | `#6A665E` | Tertiary, disabled, subtle labels |
| `shadow` | `#3D3A35` | Borders, dividers, structural lines |
| `tungsten` | `#C9A96E` | The accent — warm amber spotlight. Use sparingly. |
| `tungsten-dim` | `#9E7A3E` | Hover state for tungsten elements |
| `tungsten-glow` | `#E8D5B0` | Subtle glow, highlights |
| `sold-out` | `#8B3A3A` | Muted warm red. Never bright red. |
| `live` | `#6B8F71` | Subtle green for live/now-playing |

## Typography

| Role | Family | Size | Weight | Notes |
|---|---|---|---|---|
| Display | Playfair Display | `clamp(2.5rem, 8vw, 6rem)` | 400 | Hero, section titles |
| Headline | Playfair Display | `clamp(1.5rem, 4vw, 3rem)` | 400 | Sub-section titles |
| Subhead | Playfair Display | `clamp(1.1rem, 1.8vw, 1.5rem)` | 400 | Taglines, quotes. Italic for emotion |
| Body | Playfair Display | `1rem` | 400 | Running text. 1.7 line-height |
| Mono | JetBrains Mono | `0.75rem` | 400 | Dates, times, buttons, nav, metadata |
| Caption | JetBrains Mono | `0.65rem` | 400 | Labels, tiny metadata |
| Nav | JetBrains Mono | `0.7rem` | 500 | Navigation. Uppercase, wide tracking |

## Layout (mirrors SIC reference)

- **Container max**: 1440px. Never full-bleed text.
- **Container narrow**: 960px. Reading-heavy pages.
- **Side padding**: `clamp(12px, 2.8vw, 40px)` — matches SIC's responsive `padding-inline`.
- **Grid**: 12-column, 24px gap. Asymmetric compositions preferred.
- **Section rhythm**: `clamp(64px, 10vw, 128px)` top/bottom padding.
- **Card ratio**: 3:4 portrait for events.

## Shapes

- **Radii**: Minimal. 2px buttons, 4px cards. Sharp = premium, editorial.
- **No shadows**: Use flat color layers (void → velvet → stage).
- **Borders**: 1px hairline in `shadow`. Sparingly.

## Reference Structure (SIC → Luz de Gas mapping)

| SIC Pattern | Luz de Gas Adaptation |
|---|---|
| Top ribbon (blue bg, white text, news ticker) | Dark ribbon (`curtain` bg, `ghost` text, event teasers) |
| Fixed nav — centered logo, left links, right CTA buttons | Fixed nav — centered logo, left links (Agenda, Locales, Historia), right (Entradas + locale) |
| Corner-circle button decoration | Same structure, adapted to dark palette + tungsten accent |
| Large serif hero headline | Playfair Display display headline |
| Investment portfolio grid | Upcoming events grid (3:4 portrait cards) |
| Team section | Artists / Residencies section |
| Press logos | Heritage milestones |
| Footer — 4 columns | Footer — venue info, links, subscribe |

## Components

### Ribbon (Announcement Bar)
- Background: `curtain`
- Text: `ghost`, mono nav style
- Auto-scrolling marquee (CSS `linear` animation, no easing on constant motion)
- Icon: diagonal arrow SVG in `tungsten`

### Navigation
- Fixed top, `void` background + `backdrop-filter: blur(12px)` + 85% opacity on scroll
- Left: nav links (mono, `mist`, hover → `ghost`)
- Center: Luz de Gas SVG logo
- Right: Entradas CTA (button-primary) + language switcher
- Mobile: hamburger → full-screen slide-in

### Button Primary
- Background: `tungsten`, text: `void`
- Mono uppercase, 0.08em tracking
- `transform: scale(0.97)` on `:active`
- Hover: `tungsten-dim` (150ms `ease-hover`)
- Corner circles adapted from SIC pattern (22px circles, `curtain` bg)

### Button Secondary (Ghost)
- Transparent background, `ghost` text
- 1px `shadow` border
- Hover: border → `tungsten`, text → `tungsten` (150ms)

### Event Card
- Background: `stage`
- Image: 3:4 aspect, no border-radius (editorial sharp cut)
- Meta: mono caption (date, venue, time)
- Title: headline, Playfair Display
- Hover: image scale 1.03 (200ms `ease-out`), title color → `tungsten` (150ms)

## Do's and Don'ts

### Do
- Generous vertical space. "Luxury padding."
- Use `tungsten` accent sparingly — it's the spotlight, not the stage.
- Use italic Playfair for atmospheric, emotional moments.
- Use JetBrains Mono for all functional, structural text.
- Maintain warm undertones in all grays and blacks.
- Mirror SIC's spacing discipline — breathe between elements.

### Don't
- Use pure white (`#FFFFFF`) anywhere — too clinical.
- Use cold blue-gray tones — this is Barcelona, not Berlin.
- Use drop shadows on cards — use color layers instead.
- Center-align long text — left-align for editorial feel.
- Use rounded corners larger than 4px — sharp is premium.
- Animate on high-frequency interactions (see SKILL.md).
