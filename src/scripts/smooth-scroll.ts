import { gsap } from 'gsap';
import { ScrollSmoother } from 'gsap/ScrollSmoother';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Eases the page's scrolling, so a mouse wheel's steps glide rather than
// jump, and the scroll animations glide with them. Phones keep their own
// (already smooth) touch scrolling, and it's off with reduced motion. It
// must be made before the ScrollTriggers, so import this first.

gsap.registerPlugin(ScrollSmoother, ScrollTrigger);

const root = document.documentElement;

function scrollToHash(smoother: ScrollSmoother, hash: string, smooth: boolean) {
  if (hash === '#top') {
    smoother.scrollTo(0, smooth);
    return true;
  }
  const target = hash.length > 1 && document.getElementById(hash.slice(1));
  if (!target) return false;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  smoother.scrollTo(target, smooth, `top ${margin}px`);
  return true;
}

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  const smoother = ScrollSmoother.create({
    wrapper: '#smooth-wrapper',
    content: '#smooth-content',
    smooth: 0.9,
    smoothTouch: false,
  });
  // The smoother does the easing now, not the browser
  root.classList.add('smooth-scroll');

  // In-page links: the content is moved by the smoother, so the browser
  // can't find where to jump to by itself
  function follow(event: MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    if (!link || event.defaultPrevented) return;
    if (scrollToHash(smoother, link.hash || '#top', true)) {
      event.preventDefault();
      history.pushState(null, '', link.hash || '#top');
    }
  }
  document.addEventListener('click', follow);
  if (location.hash) scrollToHash(smoother, location.hash, false);

  return () => {
    document.removeEventListener('click', follow);
    root.classList.remove('smooth-scroll');
    smoother.kill();
  };
});
