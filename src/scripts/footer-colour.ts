// Turns the page behind everything the footer's green while the footer is
// on screen (see :root.at-footer in global.css). Phones' browsers tint their
// bottom bar, and fill any bounce past the end, with that colour, so the
// footer seems to run on under the bar instead of stopping at a cream strip.
const root = document.documentElement;

new IntersectionObserver(([entry]) => {
  root.classList.toggle('at-footer', entry.isIntersecting);
}).observe(document.querySelector('footer')!);

export {};
