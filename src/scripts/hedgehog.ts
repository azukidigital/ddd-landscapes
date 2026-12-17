import { gsap } from 'gsap';
import { onPoke } from './poke';

// The hedgehog in the hero at night: scrolling walks it left along the front
// hill, the way the barrow rolls by day, reaching the left edge of the
// screen just as it scrolls out of sight. It always faces the way it walks,
// turning round when the page scrolls back up. Hovering or tapping it makes it curl up
// into a ball, rock, and uncurl.

type Hedgehog = { x: number; from: number; step: number; ground: number[] };

const degreesPerRadian = 180 / Math.PI;
const SCALE = 1.4; // drawn small, for round numbers
const HEIGHT = 30 * SCALE; // from its feet to the tips of its spines
const CLEAR = 50; // past the left edge, so its rump is out of sight too

export function animateHedgehog(hero: HTMLElement, scene: SVGSVGElement) {
  const hedgehog = scene.querySelector<SVGGElement>('.hedgehog')!;
  const h: Hedgehog = JSON.parse(hedgehog.dataset.hedgehog!);
  const [frontLeg, backLeg] = hedgehog.querySelectorAll('.hedgehog-leg');
  const walk = hedgehog.querySelector('.hedgehog-walk')!;
  const ball = hedgehog.querySelector('.hedgehog-ball')!;
  const scroll = { progress: 0 };
  // 1 faces left, as drawn; -1 faces right. In between it is turning.
  const facing = { value: 1 };
  let exit = h.x - 400;
  let lastX = h.x;
  let heading = 1;

  function groundAt(x: number) {
    const last = h.ground.length - 1;
    const sample = gsap.utils.clamp(0, last, (x - h.from) / h.step);
    const i = Math.min(Math.floor(sample), last - 1);
    return gsap.utils.interpolate(h.ground[i], h.ground[i + 1], sample - i);
  }

  // A shuffle: the legs swing in turn, and the body bobs and rocks with them
  function render() {
    const x = gsap.utils.interpolate(h.x, exit, scroll.progress);
    if (Math.abs(x - lastX) > 0.01) {
      const way = x < lastX ? 1 : -1;
      if (way !== heading) {
        heading = way;
        gsap.to(facing, {
          value: way,
          duration: 0.24,
          ease: 'sine.inOut',
          overwrite: true,
          onUpdate: render,
        });
      }
      lastX = x;
    }
    const stride = Math.sin((h.x - x) / 8);
    const slope =
      Math.atan2(groundAt(x + 4) - groundAt(x - 4), 8) * degreesPerRadian;
    hedgehog.setAttribute(
      'transform',
      `translate(${x} ${groundAt(x) - Math.abs(stride) * 2}) rotate(${slope + stride * 3 * facing.value}) scale(${SCALE * facing.value} ${SCALE})`,
    );
    frontLeg.setAttribute('transform', `translate(${stride * 3} 0)`);
    backLeg.setAttribute('transform', `translate(${-stride * 3} 0)`);
  }

  // The left edge of the screen, in drawing units: the drawing is pinned to
  // the right of the hero, and wider than it on most screens
  function refreshRoute() {
    const width = scene.viewBox.baseVal.width;
    const visibleWidth =
      (hero.clientWidth / scene.getBoundingClientRect().width) * width;
    exit = width - visibleWidth - CLEAR;
  }

  gsap.to(scroll, {
    progress: 1,
    ease: 'none',
    onUpdate: render,
    scrollTrigger: {
      trigger: hero,
      start: 'clamp(bottom 110%)',
      // when the tips of its spines reach the top of the screen
      end() {
        const sceneHeight = scene.viewBox.baseVal.height;
        const depth = sceneHeight - (groundAt(h.x) - HEIGHT);
        const clearance =
          (depth / sceneHeight) * scene.getBoundingClientRect().height;
        return `bottom ${Math.min(clearance, window.innerHeight * 0.8)}px`;
      },
      scrub: 0.35,
      onRefresh() {
        refreshRoute();
        render();
      },
    },
  });

  const shrink = { scale: 0.7, opacity: 0, transformOrigin: '50% 100%' };
  const curl = gsap
    .timeline({ paused: true })
    .to(walk, { ...shrink, duration: 0.18, ease: 'power2.in' })
    .fromTo(
      ball,
      shrink,
      { scale: 1, opacity: 1, duration: 0.22, ease: 'back.out(2)' },
      '<0.1',
    )
    .to(
      ball,
      {
        rotation: -14,
        duration: 0.4,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: 1,
      },
      '+=0.15',
    )
    .to(ball, { ...shrink, duration: 0.18, ease: 'power2.in' }, '+=0.7')
    .to(
      walk,
      { scale: 1, opacity: 1, duration: 0.25, ease: 'back.out(2)' },
      '<0.1',
    );

  const stopPoke = onPoke(hedgehog, () => {
    if (!curl.isActive()) curl.restart();
  });

  return () => {
    stopPoke();
    curl.revert();
    scroll.progress = 0;
    facing.value = heading = 1;
    lastX = h.x;
    render();
  };
}
