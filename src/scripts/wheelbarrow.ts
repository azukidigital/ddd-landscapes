import { gsap } from 'gsap';
import { onPoke } from './poke';

type Barrow = {
  x: number;
  y: number;
  wheelX: number;
  wheelY: number;
  wheelR: number;
  from: number;
  step: number;
  ground: number[];
};

const degreesPerRadian = 180 / Math.PI;
const isNight = () => document.documentElement.dataset.theme === 'night';

export function animateBarrow(hero: HTMLElement, scene: SVGSVGElement) {
  const barrow = scene.querySelector<SVGGElement>('.barrow')!;
  const wheel = barrow.querySelector<SVGGElement>('.barrow-wheel')!;
  const trail = scene.querySelector<SVGPathElement>('.barrow-trail')!;
  const hoverTrail = scene.querySelector<SVGPathElement>(
    '.barrow-hover-trail',
  )!;
  const b: Barrow = JSON.parse(barrow.dataset.barrow!);
  const home = b.x + b.wheelX;
  const contactY = b.wheelY + b.wheelR;
  const exitEnd = 0.72;
  const exitEase = gsap.parseEase('sine.in');
  const returnEase = gsap.parseEase('sine.out');
  const scroll = { progress: 0 };
  const hover = { progress: 0 };

  let leftExit = 0;
  let rightEntry = 0;
  let launchX = home;
  let exitTrack = '';
  let onTour = false;

  function groundAt(x: number) {
    const last = b.ground.length - 1;
    const sample = gsap.utils.clamp(0, last, (x - b.from) / b.step);
    const i = Math.min(Math.floor(sample), last - 1);
    return gsap.utils.interpolate(b.ground[i], b.ground[i + 1], sample - i);
  }

  function trackBetween(from: number, to: number) {
    let path = `M${from} ${groundAt(from)}`;
    for (let x = from - b.step; x > to; x -= b.step) {
      path += `L${x} ${groundAt(x)}`;
    }
    return `${path}L${to} ${groundAt(to)}`;
  }

  function render() {
    // At night the barrow stays parked, and the hedgehog walks instead
    if (isNight()) {
      barrow.setAttribute('transform', `translate(${b.x} ${b.y})`);
      wheel.removeAttribute('transform');
      trail.removeAttribute('d');
      hoverTrail.removeAttribute('d');
      return;
    }
    const parkedX = gsap.utils.interpolate(home, leftExit, scroll.progress);
    let x = parkedX;
    let tipIn = Math.min(1, scroll.progress * 8);
    if (scroll.progress) trail.setAttribute('d', trackBetween(home, parkedX));
    else trail.removeAttribute('d');

    if (onTour) {
      const t = hover.progress;
      if (t < exitEnd) {
        x = gsap.utils.interpolate(launchX, leftExit, exitEase(t / exitEnd));
        hoverTrail.setAttribute('d', trackBetween(launchX, x));
      } else {
        const returning = returnEase((t - exitEnd) / (1 - exitEnd));
        x = gsap.utils.interpolate(rightEntry, parkedX, returning);
        // Stop where the scroll's track begins, rather than run over it
        hoverTrail.setAttribute(
          'd',
          exitTrack + trackBetween(rightEntry, Math.max(x, home)),
        );
      }
      tipIn = Math.min(1, tipIn + t * 12, tipIn + (1 - t) * 12);
    } else if (x === home) {
      barrow.setAttribute('transform', `translate(${b.x} ${b.y})`);
      wheel.removeAttribute('transform');
      return;
    }

    const y = groundAt(x);
    const slope =
      Math.atan2(groundAt(x + 4) - groundAt(x - 4), 8) * degreesPerRadian;
    barrow.setAttribute(
      'transform',
      `translate(${x} ${y}) rotate(${(slope - 6) * tipIn}) translate(${-b.wheelX} ${-contactY})`,
    );
    wheel.setAttribute(
      'transform',
      `rotate(${((x - home) / b.wheelR) * degreesPerRadian} ${b.wheelX} ${b.wheelY})`,
    );
  }

  function refreshRoute() {
    const width = scene.viewBox.baseVal.width;
    const visibleWidth =
      (hero.clientWidth / scene.getBoundingClientRect().width) * width;
    const left = width - visibleWidth;
    // Allow room for the handles and legs to clear the hero's left edge.
    leftExit = left - 180;
    rightEntry = width + 28;
    exitTrack = trackBetween(launchX, leftExit);
  }

  const fadeTrack = gsap.to(hoverTrail, {
    opacity: 0,
    delay: 0.3,
    duration: 0.9,
    paused: true,
    onComplete: () => hoverTrail.removeAttribute('d'),
  });
  const tour = gsap.to(hover, {
    progress: 1,
    paused: true,
    ease: 'none',
    onUpdate: render,
    onComplete() {
      onTour = false;
      render();
      fadeTrack.restart(true);
    },
  });

  gsap.to(scroll, {
    progress: 1,
    ease: 'sine.in',
    onUpdate() {
      if (scroll.progress === 1 && onTour) {
        tour.pause();
        onTour = false;
        hoverTrail.removeAttribute('d');
      }
      render();
    },
    scrollTrigger: {
      trigger: hero,
      start: 'clamp(bottom 110%)',
      end() {
        const sceneHeight = scene.viewBox.baseVal.height;
        const barrowDepth = sceneHeight - b.y + 46; // room above the raised handles
        const clearance =
          (barrowDepth / sceneHeight) * scene.getBoundingClientRect().height;
        return `bottom ${Math.min(clearance, window.innerHeight * 0.8)}px`;
      },
      scrub: true,
      onRefresh() {
        refreshRoute();
        render();
      },
    },
  });

  function startTour() {
    if (onTour || scroll.progress === 1 || isNight()) return;
    launchX = gsap.utils.interpolate(home, leftExit, scroll.progress);
    refreshRoute();
    fadeTrack.pause(0);
    onTour = true;
    const distance = launchX - leftExit + rightEntry - home;
    tour.duration(gsap.utils.clamp(1.8, 4.3, distance / 420)).restart();
  }
  const stopPoke = onPoke(barrow, startTour);
  document.addEventListener('themechange', render);

  return () => {
    stopPoke();
    document.removeEventListener('themechange', render);
    onTour = false;
    scroll.progress = 0;
    hoverTrail.removeAttribute('d');
    render();
  };
}
