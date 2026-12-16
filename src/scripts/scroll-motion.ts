import { gsap } from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { wormPose } from '../lib/worm';
import { animateBarrow } from './wheelbarrow';

gsap.registerPlugin(MotionPathPlugin, ScrollTrigger);

const scrub = 0.35;

function playWhileHovered(target: SVGElement, animation: gsap.core.Animation) {
  function enter(event: PointerEvent) {
    if (event.pointerType !== 'touch') animation.play();
  }
  function leave() {
    animation.pause();
  }
  target.addEventListener('pointerenter', enter);
  target.addEventListener('pointerleave', leave);
  return () => {
    target.removeEventListener('pointerenter', enter);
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
      return playWhileHovered(butterfly, hover);
    },
  );
  const resetBarrow = animateBarrow(hero, scene);
  return () => {
    stopButterflies.forEach((stop) => stop());
    resetBarrow();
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
  const stopHover = playWhileHovered(worm, crawl);
  return () => {
    stopHover();
    motion.progress = 0;
    hover.progress = 0;
    render();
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
      trigger: '.services',
      start: 'top 94%',
      end: 'top 28%',
      scrub,
    },
  });

  gsap.to('.bee-body', {
    transformOrigin: 'center',
    keyframes: {
      x: [0, -10, 4, 24, 16],
      y: [0, -7, 3, -19, -9],
      rotation: [0, -6, 8, -10, 0],
      easeEach: 'sine.inOut',
    },
    scrollTrigger: {
      trigger: '.section-heading',
      start: 'top 100%',
      end: 'top 24%',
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
  };
});
