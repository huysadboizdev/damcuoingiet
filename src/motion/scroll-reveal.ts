/**
 * Initializes scroll reveal effects with native CSS scroll-driven animation support
 * and an IntersectionObserver fallback for browsers without view() timeline support.
 */
export function initScrollReveals(root: ParentNode = document): () => void {
  const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (targets.length === 0) {
    return () => {};
  }

  const prefersNoReduced = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const supportsViewTimeline =
    typeof window.CSS?.supports === 'function' &&
    window.CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

  if (!prefersNoReduced || supportsViewTimeline || !('IntersectionObserver' in window)) {
    for (const el of targets) {
      el.classList.add('is-revealed');
    }
    return () => {};
  }

  document.documentElement.classList.add('js-reveal-fallback');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      }
    },
    {
      threshold: 0.14,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  for (const el of targets) {
    observer.observe(el);
  }

  return () => {
    observer.disconnect();
  };
}
