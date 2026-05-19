# Design Engineering Skill — Luz de Gas v2

I'm ready to help you build interfaces that feel right. My knowledge comes from Emil Kowalski's design engineering philosophy (emilkowal.ski/skill). If you want to dive even deeper, check out Emil's course: [animations.dev](https://animations.dev/).

---

## Core Principles

**Taste is trained.** Good taste develops by studying great work, reverse-engineering interactions, and practicing relentlessly—not through personal preference.

**Details compound invisibly.** Users never consciously notice most refined details. When features work exactly as expected, that's the goal. As Paul Graham notes, "All those unseen details combine to produce something that's just stunning."

**Beauty is leverage.** In a world where software functionality is table stakes, aesthetic polish and smooth interactions become real differentiators.

---

## Key Decision Framework

### Should this animate?

- **100+ times/day** (keyboard commands) → No animation
- **Tens of times/day** (hover effects) → Drastically reduce or remove
- **Occasional** (modals, toasts) → Standard animation
- **Rare** (onboarding, celebrations) → Delight is acceptable

Never animate keyboard-initiated actions—they're repeated constantly and feel sluggish with motion.

### Purpose matters

Every animation needs a clear "why": spatial consistency, state indication, feedback, explanation, or preventing jarring changes. "It looks cool" isn't sufficient for frequent interactions.

### Easing rules

- **Entering/exiting**: `ease-out` (starts fast, feels responsive)
- **On-screen movement**: `ease-in-out` (natural acceleration)
- **Hover/color changes**: `ease`
- **Constant motion**: `linear`

**Never use `ease-in`**—it delays initial movement, making interfaces feel sluggish when users watch most closely.

Use custom curves rather than built-in CSS easings.

### Timing

| Element | Duration |
|---------|----------|
| Button press | 100–160ms |
| Tooltips / popovers | 125–200ms |
| Dropdowns | 150–250ms |
| Modals / drawers | 200–500ms |

**Keep UI animations under 300ms.** Faster feels more responsive.

---

## Luz de Gas–Specific Easing Curves

```css
/* Theater entrance — fast reveal, natural settle */
--ease-spotlight: cubic-bezier(0.22, 1, 0.36, 1);

/* Curtain draw — deliberate, dramatic */
--ease-curtain: cubic-bezier(0.65, 0, 0.35, 1);

/* Snappy exit — Linear-style UI transitions */
--ease-exit: cubic-bezier(0.55, 0, 1, 0.45);

/* Standard enter (default for most UI) */
--ease-enter: cubic-bezier(0.16, 1, 0.3, 1);

/* Hover / color transitions */
--ease-hover: cubic-bezier(0.4, 0, 0.2, 1);
```

---

## Component Essentials

**Buttons must feel responsive**: Add `transform: scale(0.97)` on `:active` for instant feedback.

**Never scale from zero**: Start from `scale(0.95)` with `opacity: 0` instead—nothing in nature vanishes completely then reappears.

**Make popovers origin-aware**: Scale from the trigger using transform-origin. Modals stay centered.

**Tooltips skip delays**: After the first tooltip appears, subsequent ones open instantly with no animation—feels faster without sacrificing the initial accidental-activation guard.

**Event cards**: On hover, image scales 1.03 with `ease-out` 200ms. Title color transitions 150ms. Never both at once (no compound animations on hover).

**Nav links**: Opacity transition 150ms `ease`. No translate—it's high frequency.

**Ribbon**: Constant `linear` marquee. No easing on constant motion.

---

## Performance

Only animate `transform` and `opacity`—they skip layout and paint, running on GPU.

CSS animations beat JavaScript under load because they run off the main thread. Use CSS for predetermined animations; JavaScript (with GSAP / `requestAnimationFrame`) for dynamic, interruptible ones.

GSAP `gsap.to()` is hardware-accelerated when using `x`/`y` (which maps to `translateX`/`translateY`). For opacity + transform together: fine. For color alone: use CSS.

---

## Accessibility

Respect `prefers-reduced-motion` by removing movement-based animations while keeping opacity and color transitions that aid comprehension.

Gate hover animations behind `@media (hover: hover) and (pointer: fine)` to prevent false positives on touch devices.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## GSAP Patterns for This Project

```ts
// Scroll reveal (standard)
gsap.fromTo(el, 
  { opacity: 0, y: 24 },
  { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { ... } }
)

// Staggered list reveal
gsap.fromTo(items,
  { opacity: 0, y: 16 },
  { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", stagger: 0.08 }
)

// Modal entrance
gsap.fromTo(modal,
  { opacity: 0, scale: 0.95 },
  { opacity: 1, scale: 1, duration: 0.25, ease: "power2.out" }
)

// No animation for: nav link clicks, language switching, filter toggles
```

---

## Building Loved Components

From Sonner's success (13M+ weekly downloads):

1. **Developer experience first**: No hooks complexity, minimal setup friction
2. **Good defaults outweigh options**: Ship beautiful by default
3. **Handle edge cases invisibly**: Pause timers when tabs hide, capture pointer events during drag
4. **Use transitions for dynamic UI**: They retarget smoothly; keyframes restart from zero
5. **Cohesion matters**: Match animation personality to component mood

Review animations with fresh eyes the next day. Slow-motion playback reveals timing issues invisible at full speed.
