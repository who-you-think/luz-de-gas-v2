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

/** Nav scroll state */
export function initNavScroll(navEl: HTMLElement, threshold = 60) {
  if (typeof window === 'undefined') return;

  const update = () => {
    navEl.classList.toggle('is-scrolled', window.scrollY > threshold);
  };

  window.addEventListener('scroll', update, { passive: true });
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
