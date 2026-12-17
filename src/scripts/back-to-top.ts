// Shows the back-to-top button once the hero is out of sight. The button
// is a link to #top: smooth-scroll.ts glides the page up when it's clicked,
// and without it the browser jumps there itself.
//
// When the footer comes into view, the button rides up with it and settles
// level with the footer's row, as if it belonged there. (On narrow screens the
// footer stacks, and the button keeps its corner, below the text.)
// The width matches the footer's stacking in global.css.
const button = document.querySelector<HTMLElement>('[data-to-top]')!;
const hero = document.querySelector('.hero')!;
const footer = document.querySelector('footer')!;
const row = footer.querySelector<HTMLElement>('.footer-inner')!;
const wide = matchMedia('(min-width: 861px)');
const REST = 24; // its usual distance from the bottom of the screen

new IntersectionObserver(([entry]) => {
  button.classList.toggle('is-shown', !entry.isIntersecting);
}).observe(hero);

// The smoother moves the page every frame rather than on scroll events, so
// follow the footer frame by frame while it's on screen.
let frame = 0;
function dock() {
  let lift = 0;
  if (wide.matches) {
    const box = row.getBoundingClientRect();
    const rowMiddle = box.top + box.height / 2;
    lift = innerHeight - rowMiddle - button.offsetHeight / 2 - REST;
  }
  button.style.setProperty('--dock', `${Math.max(0, lift)}px`);
  frame = requestAnimationFrame(dock);
}
new IntersectionObserver(([entry]) => {
  cancelAnimationFrame(frame);
  if (entry.isIntersecting) dock();
  else button.style.removeProperty('--dock');
}).observe(footer);

export {}; // a module, so its names stay its own
