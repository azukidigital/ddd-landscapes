// The menu button, where the header's menu doesn't fit. It opens a panel
// of the page's sections under the header. Choosing one, pressing Escape,
// tapping elsewhere or moving focus out of the panel closes it again.
const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]')!;
const menu = document.querySelector<HTMLElement>('[data-menu]')!;
const wide = matchMedia('(min-width: 981px)'); // as in global.css

const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

function setOpen(open: boolean, { refocus = false } = {}) {
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
  menu.classList.toggle('is-open', open);
  if (open) menu.querySelector<HTMLElement>('a')!.focus();
  else if (refocus) toggle.focus();
}

toggle.addEventListener('click', () => setOpen(!isOpen()));
// A link closes it; the page glides to the section (smooth-scroll.ts)
menu.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) setOpen(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && isOpen()) setOpen(false, { refocus: true });
});
document.addEventListener('pointerdown', (event) => {
  const target = event.target as Node;
  if (isOpen() && !menu.contains(target) && !toggle.contains(target)) {
    setOpen(false);
  }
});
menu.addEventListener('focusout', (event) => {
  const next = event.relatedTarget as Node | null;
  if (isOpen() && next && !menu.contains(next) && next !== toggle) {
    setOpen(false);
  }
});
// Widened until the header's own menu shows: put this one away
wide.addEventListener('change', (event) => {
  if (event.matches) setOpen(false);
});

export {}; // a module, so its names stay its own
