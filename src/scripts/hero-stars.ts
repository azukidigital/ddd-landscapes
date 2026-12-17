// The hero's night sky is drawn behind its text, and how much of the sky
// the text covers depends on the screen's width. Hide any star that would
// sit behind the heading, paragraph or buttons, so the words stay clear.
const hero = document.querySelector<HTMLElement>('.hero')!;
const stars = hero.querySelectorAll<SVGGElement>('.hero-star');
const words = hero.querySelectorAll<HTMLElement>('.hero-content > *');
const CLEAR = 14; // room to leave round the words

function uncover() {
  const boxes = Array.from(words, (word) => word.getBoundingClientRect());
  stars.forEach((star) => {
    const s = star.getBoundingClientRect();
    const covered =
      s.width > 0 &&
      boxes.some(
        (b) =>
          s.right > b.left - CLEAR &&
          s.left < b.right + CLEAR &&
          s.bottom > b.top - CLEAR &&
          s.top < b.bottom + CLEAR,
      );
    star.classList.toggle('is-covered', covered);
  });
}

new ResizeObserver(uncover).observe(hero);
document.fonts.ready.then(uncover);

export {}; // a module, so its names stay its own
