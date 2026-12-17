// The day/night switches: one in the header, and on phones one in the menu.
// The page starts in the theme the inline script in <head> chose; this
// keeps the switches in step with it,
// remembers a choice once one is made, and until then follows the device.
const COLOURS = { day: '#fcfdf0', night: '#172038' };
const root = document.documentElement;
const buttons = document.querySelectorAll<HTMLButtonElement>(
  '[data-theme-toggle]',
);
const meta = document.querySelector('meta[name="theme-color"]')!;
const deviceNight = matchMedia('(prefers-color-scheme: dark)');

function show(theme: 'day' | 'night') {
  root.dataset.theme = theme;
  buttons.forEach((button) =>
    button.setAttribute('aria-pressed', String(theme === 'night')),
  );
  meta.setAttribute('content', COLOURS[theme]);
  // The hero's barrow parks at night (wheelbarrow.ts)
  document.dispatchEvent(new CustomEvent('themechange'));
}

function saved() {
  try {
    return localStorage.getItem('theme');
  } catch {
    return null;
  }
}

show(root.dataset.theme === 'night' ? 'night' : 'day');

// The new theme grows out from the switch in a circle, where the browser
// can animate between two views of the page; otherwise it just changes.
function switchTo(theme: 'day' | 'night', from: Element) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || still) {
    show(theme);
    return;
  }
  const box = from.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  // far enough to reach the furthest corner of the screen
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  const transition = document.startViewTransition(() => show(theme));
  transition.ready.then(() => {
    root.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${radius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 750,
        easing: 'cubic-bezier(0.45, 0, 0.2, 1)',
        pseudoElement: '::view-transition-new(root)',
      },
    );
  });
}

buttons.forEach((button) =>
  button.addEventListener('click', () => {
    const theme = root.dataset.theme === 'night' ? 'day' : 'night';
    // the menu's switch grows it from the switch's knob
    switchTo(theme, button.querySelector('.switch') ?? button);
    try {
      localStorage.setItem('theme', theme);
    } catch {}
  }),
);

deviceNight.addEventListener('change', (event) => {
  if (!saved()) show(event.matches ? 'night' : 'day');
});
