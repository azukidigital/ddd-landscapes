import { gsap } from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Eases the page's scrolling, so a mouse wheel's steps glide rather than
// jump, and the scroll animations glide with them. Phones keep their own
// (already smooth) touch scrolling, and it's off with reduced motion. It
// must be made before the ScrollTriggers, so import this first.

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);

// Where a link's hash leads, as a scroll position, or null if nowhere
function positionOf(smoother: ScrollSmoother, hash: string) {
  if (hash === '#top') return 0;
  const target = hash.length > 1 && document.getElementById(hash.slice(1));
  if (!target) return null;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  return smoother.offset(target, `top ${margin}px`);
}

// Glides there with the browser's own smooth scroll, which it runs apart
// from the page's other work so it stays smooth; the smoother follows it
// with a lag, which softens the landing. (Only for these trips: set for
// all scrolling, the browser's smoothing fights the smoother's.)
function glideTo(y: number) {
  scrollTo({ top: y, behavior: 'smooth' });
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const smoother = ScrollSmoother.create({
    wrapper: '#smooth-wrapper',
    content: '#smooth-content',
    smooth: 0.9,
    smoothTouch: false,
  });

  // In-page links: the content is moved by the smoother, so the browser
  // can't find where to jump to by itself
  function follow(event: MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    if (!link || event.defaultPrevented) return;
    const hash = link.hash || '#top';
    const y = positionOf(smoother, hash);
    if (y === null) return;
    event.preventDefault();
    glideTo(y);
    history.pushState(null, '', hash);
  }
  document.addEventListener('click', follow);
  if (location.hash) {
    const y = positionOf(smoother, location.hash);
    if (y !== null) smoother.scrollTo(y, false);
  }

  return () => {
    document.removeEventListener('click', follow);
    smoother.kill();
  };
});
