const track = document.querySelector<HTMLElement>('#review-track');
const controls = document.querySelector<HTMLElement>('[data-review-controls]');
const previous = controls?.querySelector<HTMLButtonElement>(
  '[data-review-previous]',
);
const next = controls?.querySelector<HTMLButtonElement>('[data-review-next]');
const [firstCard, secondCard] =
  track?.querySelectorAll<HTMLElement>('.review-card') ?? [];

if (track && controls && previous && next && firstCard && secondCard) {
  const updateControls = () => {
    const lastPosition = track.scrollWidth - track.clientWidth;
    previous.setAttribute('aria-disabled', String(track.scrollLeft <= 1));
    next.setAttribute(
      'aria-disabled',
      String(track.scrollLeft >= lastPosition - 1),
    );
  };

  const move = (direction: number, button: HTMLButtonElement) => {
    if (button.getAttribute('aria-disabled') === 'true') return;

    const step =
      secondCard.getBoundingClientRect().left -
      firstCard.getBoundingClientRect().left;
    const currentCard = Math.round(track.scrollLeft / step);
    track.scrollTo({ left: (currentCard + direction) * step });
  };

  previous.addEventListener('click', () => move(-1, previous));
  next.addEventListener('click', () => move(1, next));
  track.addEventListener('scroll', updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();
  controls.hidden = false;
}
