/**
 * Motion utilities — Emil Kowalski SKILL.md principles
 * GPU-only: only animate transform + opacity
 * Frequency-first: no animation on keyboard or high-frequency actions
 */

export const ease = {
  enter:     'cubic-bezier(0.16, 1, 0.3, 1)',
  exit:      'cubic-bezier(0.55, 0, 1, 0.45)',
  spotlight: 'cubic-bezier(0.22, 1, 0.36, 1)',
  curtain:   'cubic-bezier(0.65, 0, 0.35, 1)',
  hover:     'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export const dur = {
  instant:  0.15,
  swift:    0.3,
  smooth:   0.6,
  dramatic: 1.0,
} as const;

/** Scroll reveal: fade up on enter */
export function initReveal() {
  if (typeof window === 'undefined') return;

  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

/** Staggered child reveals */
export function initStaggerReveal(
  container: Element,
  childSelector = '[data-reveal-child]',
  baseDelay = 80
) {
  const children = container.querySelectorAll<HTMLElement>(childSelector);
  children.forEach((child, i) => {
    child.style.transitionDelay = `${i * baseDelay}ms`;
    child.classList.add('is-visible');
  });
}

/** Nav + ribbon scroll behaviour
 *  - Ribbon: scrolls away with the page (natural feel)
 *  - Nav: tracks below ribbon → snaps to top once ribbon is gone
 *  - Nav hides on scroll-down past threshold, reappears on scroll-up
 *  - is-scrolled (bg blur) activates once ribbon is fully off screen
 */
export function initNavScroll(navEl: HTMLElement) {
  if (typeof window === 'undefined') return;

  const ribbon = document.querySelector<HTMLElement>('.ribbon');
  const ribbonH = ribbon ? ribbon.offsetHeight : 0;

  // On hero page, wait until hero animation zone is clear before hiding nav
  const hasHero = !!document.getElementById('hero-scene');
  const HIDE_AFTER = hasHero ? 500 : 80;

  let lastY = window.scrollY;
  let navHidden = false;
  let ticking = false;

  const update = () => {
    const y = window.scrollY;
    const dy = y - lastY;

    // Ribbon: slides off with page scroll, instant (no transition lag)
    if (ribbon) {
      ribbon.style.transition = 'none';
      ribbon.style.transform = `translateY(${Math.max(-ribbonH, -y)}px)`;
    }

    // Nav position
    if (y <= ribbonH) {
      // Tracking zone: nav follows ribbon off screen together
      navEl.style.transition = 'none';
      navEl.style.transform = `translateY(${ribbonH - y}px)`;
      navHidden = false;
    } else if (!navHidden && dy > 4 && y > HIDE_AFTER) {
      // Scroll down past threshold → hide
      navEl.style.transition = 'transform 350ms cubic-bezier(0.4, 0, 0.2, 1)';
      navEl.style.transform = 'translateY(-110%)';
      navHidden = true;
    } else if (navHidden && dy < -4) {
      // Scroll up → show
      navEl.style.transition = 'transform 350ms cubic-bezier(0.4, 0, 0.2, 1)';
      navEl.style.transform = 'translateY(0)';
      navHidden = false;
    } else if (!navHidden) {
      // Past the ribbon and visible → docked at the very top.
      // (Without this, a fast first scroll skips the tracking zone and the nav
      //  stays stuck at translateY(ribbonH), leaving a gap under the ribbon.)
      navEl.style.transition = 'none';
      navEl.style.transform = 'translateY(0)';
    }

    // Background blur: only once nav is at top (ribbon gone)
    navEl.classList.toggle('is-scrolled', y > ribbonH + 10);

    lastY = y;
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });

  update();
}

/** Ribbon pause-on-hover is handled in CSS */

/** Magnetic button effect (GSAP required) */
export async function initMagnetic(el: HTMLElement, strength = 0.4) {
  const { gsap } = await import('gsap');

  const handleMove = (e: MouseEvent) => {
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    gsap.to(el, {
      x: dx * strength,
      y: dy * strength,
      duration: 0.3,
      ease: ease.enter,
    });
  };

  const handleLeave = () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: ease.spotlight });
  };

  el.addEventListener('mousemove', handleMove);
  el.addEventListener('mouseleave', handleLeave);

  return () => {
    el.removeEventListener('mousemove', handleMove);
    el.removeEventListener('mouseleave', handleLeave);
  };
}

/** Lenis smooth scroll setup */
export async function initLenis() {
  const { default: Lenis } = await import('lenis');

  const lenis = new Lenis({
    duration: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    smoothWheel: true,
  });

  function raf(time: number) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  return lenis;
}
