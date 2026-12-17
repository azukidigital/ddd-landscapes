import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { wormPose } from '../lib/worm';
import { animateHedgehog } from './hedgehog';
import { onPoke } from './poke';
import { animateBarrow } from './wheelbarrow';

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger);

const scrub = 0.35;

// Plays while a mouse is over it, or for `tapFor` seconds after a tap
function playWhileHovered(
  target: SVGElement,
  animation: gsap.core.Animation,
  tapFor: number,
) {
  let stop: gsap.core.Tween | undefined;
  const stopPoke = onPoke(target, (how) => {
    stop?.kill();
    animation.play();
    if (how === 'tap') stop = gsap.delayedCall(tapFor, () => animation.pause());
  });
  function leave(event: PointerEvent) {
    if (event.pointerType !== 'touch') animation.pause();
  }
  target.addEventListener('pointerleave', leave);
  return () => {
    stopPoke();
    stop?.kill();
    target.removeEventListener('pointerleave', leave);
  };
}

function animateHero(hero: HTMLElement) {
  const scene = hero.querySelector<SVGSVGElement>('.hero-art')!;
  const flight = scene.querySelector<SVGPathElement>('#hero-flight')!;
  const timeline = gsap.timeline({
    defaults: { duration: 1, ease: 'none' },
    scrollTrigger: {
      trigger: hero,
      start: 'clamp(bottom 112%)',
      end: 'bottom 25%',
      scrub,
    },
  });

  timeline
    .to('.hero-sun', { y: 78, x: 18 }, 0)
    .to('.hero-cloud', { x: (i: number) => (i % 2 ? 108 : 64), y: 18 }, 0)
    .to('.butterfly-flight', { motionPath: { path: flight } }, 0)
    .to(
      '.butterfly-wings-scroll',
      {
        scaleX: 0.76,
        transformOrigin: 'center',
        ease: 'sine.inOut',
        duration: 0.25,
        repeat: 3,
        yoyo: true,
      },
      0,
    )
    .to(
      '.hero-flower',
      {
        transformOrigin: 'bottom center',
        keyframes: { rotation: [0, -7, 5, 0], easeEach: 'sine.inOut' },
        stagger: 0.012,
        duration: 0.88,
      },
      0,
    );

  const hoverPath = scene.querySelector<SVGPathElement>('#hero-hover-flight')!;
  const stopButterflies = Array.from(
    scene.querySelectorAll<SVGGElement>('.butterfly-flight'),
    (butterfly) => {
      const wings = butterfly.querySelector('.butterfly-wings');
      const flap = {
        scaleX: 0.35,
        transformOrigin: 'center',
        ease: 'sine.inOut',
        duration: 0.13,
        repeat: 5,
        yoyo: true,
      };
      const hover = gsap.timeline({ paused: true, repeat: -1 });
      hover
        .to(
          butterfly.querySelector('.butterfly-hover-flight'),
          {
            duration: 5.4,
            ease: 'none',
            motionPath: { path: hoverPath },
          },
          0,
        )
        .to(wings, flap, 0)
        .to(wings, flap, 2.7);
      // a tap flies it once round its loop
      return playWhileHovered(butterfly, hover, hover.duration());
    },
  );
  const resetBarrow = animateBarrow(hero, scene);
  const resetHedgehog = animateHedgehog(hero, scene);
  const resetBird = animateBird(scene.querySelector<SVGGElement>('.bird')!);
  return () => {
    stopButterflies.forEach((stop) => stop());
    resetBarrow();
    resetHedgehog();
    resetBird();
  };
}

// Hovering or tapping the bird in the nest makes it look round to the right,
// then back.
// At night it's asleep, and an owl peeks out over the top of the tree.
function animateBird(bird: SVGGElement) {
  const head = bird.querySelector<SVGGElement>('.bird-head')!;
  const face = head.querySelector('circle')!;
  // Turn about the centre of the head, not the middle of head and beak
  const box = head.getBBox();
  const origin = `${face.cx.baseVal.value - box.x}px ${face.cy.baseVal.value - box.y}px`;
  const look = gsap
    .timeline({ paused: true, defaults: { transformOrigin: origin } })
    .to(head, { scaleX: -1, y: -2, duration: 0.22, ease: 'power2.inOut' })
    .to(head, { rotation: -8, duration: 0.18, ease: 'sine.inOut' }, '+=0.25')
    .to(head, { rotation: 0, duration: 0.18, ease: 'sine.inOut' }, '+=0.2')
    .to(
      head,
      { scaleX: 1, y: 0, duration: 0.22, ease: 'power2.inOut' },
      '+=0.3',
    );

  const owl = bird.ownerSVGElement!.querySelector<SVGGElement>('.owl')!;
  const blink = {
    scaleY: 0.1,
    transformOrigin: '50% 50%',
    duration: 0.08,
    yoyo: true,
    repeat: 1,
  };
  const peek = gsap
    .timeline({ paused: true })
    .to(owl, { y: -58, duration: 0.55, ease: 'back.out(1.4)' })
    .to(owl.querySelector('.owl-eyes'), blink, '+=0.35')
    .to(
      owl,
      {
        rotation: 12,
        transformOrigin: '50% 100%',
        duration: 0.3,
        ease: 'sine.inOut',
      },
      '+=0.2',
    )
    .to(owl, { rotation: 0, duration: 0.3, ease: 'sine.inOut' }, '+=0.5')
    .to(owl.querySelector('.owl-eyes'), blink, '+=0.2')
    .to(owl, { y: 0, duration: 0.45, ease: 'power2.in' }, '+=0.4');

  const stopPoke = onPoke(bird, () => {
    const night = document.documentElement.dataset.theme === 'night';
    const animation = night ? peek : look;
    if (!animation.isActive()) animation.restart();
  });
  return () => {
    stopPoke();
    look.revert();
    peek.revert();
  };
}

function animateWorm(worm: SVGSVGElement) {
  const outline = worm.querySelectorAll('.worm-body');
  const details = Array.from(
    worm.querySelectorAll<SVGElement>('[data-worm-point]'),
    (element) => ({
      element,
      index: Number(element.dataset.wormPoint),
    }),
  );
  const motion = { progress: 0 };
  const hover = { progress: 0 };

  function render() {
    const pose = wormPose(motion.progress + hover.progress);
    outline.forEach((path) => path.setAttribute('d', pose.outline));
    details.forEach(({ element, index }) => {
      element.setAttribute(
        'transform',
        `translate(${pose.points[index].join(' ')})`,
      );
    });
  }

  const timeline = gsap.timeline({
    scrollTrigger: { trigger: worm, start: 'top 97%', end: 'top 20%', scrub },
    defaults: { ease: 'none', duration: 1 },
  });
  timeline
    .to(motion, { progress: 2, onUpdate: render }, 0)
    .to(worm.querySelector('.worm-crawl'), { x: 10 }, 0);

  const crawl = gsap.to(hover, {
    progress: 1,
    paused: true,
    repeat: -1,
    duration: 2.6,
    ease: 'none',
    onUpdate: render,
  });
  // a tap: one wriggle
  const stopHover = playWhileHovered(worm, crawl, crawl.duration());
  return () => {
    stopHover();
    motion.progress = 0;
    hover.progress = 0;
    render();
  };
}

// The bee flies along its dotted path, which fills in behind it. Scrolling
// carries it from the start of the path to its resting place at the end;
// hovering or tapping sends it back to the start to fly the path again.
function animateBee(bee: SVGSVGElement) {
  const body = bee.querySelector<SVGGElement>('.bee-body')!;
  const wings = bee.querySelectorAll('.bee-wing');
  const trail = bee.querySelector<SVGPathElement>('.bee-trail')!;
  const reveal = bee.querySelector<SVGPathElement>('.bee-trail-reveal')!;
  const route = MotionPathPlugin.cacheRawPathMeasurements(
    MotionPathPlugin.getRawPath(trail),
  );
  const length = trail.getTotalLength();
  // Where the bee is drawn: the end of the path, sting first
  const rest = MotionPathPlugin.getPositionOnPath(route, 1, true) as {
    x: number;
    y: number;
    angle: number;
  };
  const flight = { scroll: 0, hover: 1 };

  // Turn and scale the bee about its sting. Set once, before it moves: GSAP
  // shifts an element to make up for an origin that changes after it moves.
  gsap.set(body, { svgOrigin: `${rest.x} ${rest.y}` });
  reveal.style.strokeDasharray = `${length} ${length}`;
  function render() {
    const t = flight.scroll * flight.hover;
    const at = MotionPathPlugin.getPositionOnPath(
      route,
      t,
      true,
    ) as typeof rest;
    gsap.set(body, {
      x: at.x - rest.x,
      y: at.y - rest.y,
      rotation: at.angle - rest.angle,
    });
    reveal.style.strokeDashoffset = String(length * (1 - t));
  }
  const flap = (repeat: number, duration: number) => ({
    scaleY: 0.45,
    transformOrigin: '50% 100%',
    ease: 'sine.inOut',
    duration,
    repeat,
    yoyo: true,
  });

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: bee, start: 'top 100%', end: 'top 30%', scrub },
    })
    .to(flight, { scroll: 1, duration: 1, onUpdate: render }, 0)
    .to(wings, flap(9, 0.1), 0);

  // Out of sight at its resting place, then in again at the start of the path
  const replay = gsap
    .timeline({ paused: true })
    .to(body, { scale: 0, duration: 0.16, ease: 'back.in(2)' })
    .set(flight, { hover: 0, onComplete: render })
    .to(body, { scale: 1, duration: 0.22, ease: 'back.out(2)' })
    .to(
      flight,
      { hover: 1, duration: 1.9, ease: 'sine.inOut', onUpdate: render },
      '<',
    )
    .to(wings, flap(19, 0.05), '<');

  const stopPoke = onPoke(body, () => {
    if (!replay.isActive()) replay.restart();
  });
  return () => {
    stopPoke();
    gsap.set(body, { clearProps: 'all' });
    reveal.style.strokeDasharray = '';
    reveal.style.strokeDashoffset = '';
  };
}

const media = gsap.matchMedia();
media.add('(prefers-reduced-motion: no-preference)', () => {
  const hero = document.querySelector<HTMLElement>('.hero')!;
  const resetHero = animateHero(hero);
  const resetWorms = Array.from(
    document.querySelectorAll<SVGSVGElement>('.worm'),
    animateWorm,
  );
  const resetBees = Array.from(
    document.querySelectorAll<SVGSVGElement>('.bee'),
    animateBee,
  );

  document.querySelectorAll('[data-scroll-rise]').forEach((section) => {
    gsap.from(section.children, {
      y: 20,
      ease: 'power1.out',
      stagger: 0.045,
      scrollTrigger: {
        trigger: section,
        start: 'top 97%',
        end: 'top 63%',
        scrub,
      },
    });
  });

  document.querySelectorAll('.service-card-slot').forEach((slot, i) => {
    gsap.from(slot.querySelector('.service-card'), {
      '--card-rise': `${22 + i * 10}px`,
      ease: 'power1.out',
      scrollTrigger: { trigger: slot, start: 'top 99%', end: 'top 64%', scrub },
    });
  });

  gsap.from('.boot-print', {
    opacity: 0,
    duration: 0.24,
    stagger: 0.12,
    ease: 'power1.out',
    scrollTrigger: {
      trigger: '.intro',
      start: 'top 94%',
      end: 'top 28%',
      scrub,
    },
  });

  gsap.fromTo(
    '.local-image',
    { yPercent: -4, scale: 1.12 },
    {
      yPercent: 4,
      scale: 1.12,
      ease: 'none',
      scrollTrigger: {
        trigger: '.local-frame',
        start: 'top bottom',
        end: 'bottom top',
        scrub,
      },
    },
  );

  gsap.fromTo(
    '.contact-flower svg',
    { rotation: -16, scale: 0.72 },
    {
      rotation: 8,
      scale: 1,
      ease: 'power1.out',
      scrollTrigger: {
        trigger: '.contact',
        start: 'top 90%',
        end: 'clamp(top 45%)',
        scrub,
      },
    },
  );

  return () => {
    resetHero();
    resetWorms.forEach((reset) => reset());
    resetBees.forEach((reset) => reset());
  };
});
