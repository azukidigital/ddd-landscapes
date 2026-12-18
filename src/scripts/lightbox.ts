// Opens Our work's photos large, over the page, with buttons, arrow keys
// and swipes to step through them all. Without this script each photo's
// link simply opens the large photo on its own.
const dialog = document.querySelector<HTMLDialogElement>(
  '[data-lightbox-dialog]',
);
const links = Array.from(
  document.querySelectorAll<HTMLAnchorElement>('[data-lightbox]'),
);

if (dialog && links.length) {
  const image = dialog.querySelector('img')!;
  const caption = dialog.querySelector('figcaption')!;
  let current = 0;

  const show = (index: number) => {
    current = (index + links.length) % links.length;
    const link = links[current];
    image.src = link.href;
    image.alt = link.querySelector('img')?.alt ?? '';
    caption.textContent = link.dataset.caption ?? '';
  };
  const step = (by: number) => show(current + by);

  links.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      // Let new-tab and new-window clicks through
      if (event.button !== 0 || event.metaKey || event.ctrlKey) return;
      if (event.shiftKey || event.altKey) return;
      event.preventDefault();
      show(index);
      dialog.showModal();
      // Focus the dialog, not its first button, so no ring shows on a
      // button nobody chose; Tab still reaches the buttons
      dialog.focus();
      // The page behind stays put while a photo's open
      document.documentElement.classList.add('lightbox-open');
    });
  });
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('lightbox-open');
  });

  dialog
    .querySelector('[data-lightbox-close]')!
    .addEventListener('click', () => dialog.close());
  dialog
    .querySelector('[data-lightbox-previous]')!
    .addEventListener('click', () => step(-1));
  dialog
    .querySelector('[data-lightbox-next]')!
    .addEventListener('click', () => step(1));
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  // Swipe left or right on a touch screen for the next or previous photo
  let swipeFrom: number | null = null;
  let swiped = false;
  dialog.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') swipeFrom = event.clientX;
  });
  dialog.addEventListener('pointerup', (event) => {
    if (swipeFrom === null) return;
    const distance = event.clientX - swipeFrom;
    swipeFrom = null;
    swiped = Math.abs(distance) > 50;
    if (swiped) step(distance < 0 ? 1 : -1);
  });

  // A click (or tap) on the dark space round the photo closes it, but not
  // the tap that ends a swipe
  dialog.addEventListener('click', (event) => {
    if (swiped) {
      swiped = false;
      return;
    }
    if (event.target === dialog || event.target === dialog.firstElementChild)
      dialog.close();
  });
}

export {}; // a module, so its names stay its own
