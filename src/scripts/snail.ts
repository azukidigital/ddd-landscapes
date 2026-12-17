import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onPoke } from './poke';

// The snail round the team photo at night (Snail.astro). Its route follows
// the outside of the photo's frame: up the right-hand side, round the
// rounded corner, along the top, round the other corner and down the left.
// Scrolling down carries it along; its trail grows behind it and stays.
// Scrolling back up turns it round, to crawl back over its own trail.
// Hovering or tapping it makes it hide in its shell for a moment.

gsap.registerPlugin(ScrollTrigger);

type Sample = { x: number; y: number; tx: number; ty: number; d: number };

const STEP = 3; // pixels between samples along the route
const OUT = 1; // the route runs this far outside the frame's edge
const MARGIN = 40; // room round the frame for the snail
const START = 0.42; // how far down the right-hand side it starts
const END = 0.5; // and down the left-hand side it stops
const degreesPerRadian = 180 / Math.PI;

// Points along the route, each with the way it's heading (tx, ty) and its
// distance from the start (d). Outward from the frame is (-ty, tx). Without
// room for the snail beside the frame (`sides` false), it keeps to the top.
function routeRound(w: number, h: number, r: number, sides: boolean) {
  const route: Sample[] = [];
  const push = (x: number, y: number, tx: number, ty: number) => {
    const last = route.at(-1);
    const d = last ? last.d + Math.hypot(x - last.x, y - last.y) : 0;
    route.push({ x, y, tx, ty, d });
  };
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const length = Math.hypot(x1 - x0, y1 - y0);
    if (!length) return;
    const n = Math.max(1, Math.round(length / STEP));
    for (let i = route.length ? 1 : 0; i <= n; i++) {
      push(
        x0 + ((x1 - x0) * i) / n,
        y0 + ((y1 - y0) * i) / n,
        (x1 - x0) / length,
        (y1 - y0) / length,
      );
    }
  };
  // Anticlockwise, from angle a0 to a1 (a1 < a0)
  const corner = (cx: number, cy: number, radius: number, a0: number) => {
    const n = Math.max(1, Math.round(((Math.PI / 2) * radius) / STEP));
    for (let i = 1; i <= n; i++) {
      const a = a0 - ((Math.PI / 2) * i) / n;
      push(
        cx + radius * Math.cos(a),
        cy + radius * Math.sin(a),
        Math.sin(a),
        -Math.cos(a),
      );
    }
  };
  if (sides) {
    line(w + OUT, h * START, w + OUT, r);
    corner(w - r, r, r + OUT, 0);
  }
  line(w - r, -OUT, r, -OUT);
  if (sides) {
    corner(r, r, r + OUT, -Math.PI / 2);
    line(-OUT, r, -OUT, h * END);
  }
  return route;
}

export function animateSnail(holder: HTMLElement) {
  const scene = holder.querySelector<SVGSVGElement>('.snail-scene')!;
  const frame = holder.querySelector<HTMLElement>(
    ':scope > :not(.snail-scene)',
  )!;
  const snail = scene.querySelector<SVGGElement>('.snail')!;
  const slime = scene.querySelector('.snail-slime')!;
  const drops = scene.querySelector('.snail-drops')!;
  const reveal = scene.querySelector<SVGPathElement>('.snail-reveal')!;
  const facingGroup = snail.querySelector('.snail-facing')!;
  const stretch = snail.querySelector('.snail-stretch')!;
  const body = snail.querySelector('.snail-body')!;
  const stalks = snail.querySelector('.snail-stalks')!;
  const narrow = matchMedia('(max-width: 750px)');

  // With reduced motion it stays at the end of the route
  const state = { progress: 1 };
  // 1 faces the way the route goes; -1 faces back. In between it is turning.
  const facing = { value: 1 };
  let route: Sample[] = [];
  let length = 0;
  let reached = 0;
  let lastD = -1;
  let heading = 1;

  function at(d: number): Sample {
    const i = Math.max(
      1,
      route.findIndex((s) => s.d >= d),
    );
    const [a, b] = [route[i - 1], route[i] ?? route[i - 1]];
    const t = b.d > a.d ? gsap.utils.clamp(0, 1, (d - a.d) / (b.d - a.d)) : 0;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      tx: a.tx + (b.tx - a.tx) * t,
      ty: a.ty + (b.ty - a.ty) * t,
      d,
    };
  }

  // The trail swells and thins, wanders a little, breaks where it has dried
  // and drops the odd blob. Seeded, so it is the same each time it's drawn.
  function drawTrail() {
    let seed = 4271;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const centre = (d: number) =>
      0.6 + 1.1 * Math.sin(d / 37) + 0.6 * Math.sin(d / 13 + 1);
    const thickness = (d: number) =>
      Math.max(
        1.2,
        3.4 + 1.5 * Math.sin(d / 29 + 2) + 0.9 * Math.sin(d / 8.3) * random(),
      );
    const f = (n: number) => n.toFixed(1);
    let slimePath = '';
    let dropPath = '';
    for (let start = 0; start < length;) {
      const end = Math.min(length, start + 50 + random() * 190);
      const outer: string[] = [];
      const inner: string[] = [];
      for (const s of route) {
        if (s.d < start || s.d > end) continue;
        // taper to a point at each break
        const taper = Math.max(
          0.15,
          Math.min(1, (s.d - start) / 9, (end - s.d) / 9),
        );
        const half = (thickness(s.d) * taper) / 2;
        const c = centre(s.d);
        outer.push(
          `${f(s.x - s.ty * (c + half))} ${f(s.y + s.tx * (c + half))}`,
        );
        inner.unshift(
          `${f(s.x - s.ty * (c - half))} ${f(s.y + s.tx * (c - half))}`,
        );
      }
      if (outer.length > 1)
        slimePath += `M${outer.join('L')}L${inner.join('L')}Z`;
      const gap = 4 + random() * 14;
      if (random() < 0.5 && end + gap / 2 < length) {
        const s = at(end + gap / 2);
        const c = centre(s.d) + (random() - 0.5) * 3;
        const r = 0.8 + random() * 0.9;
        const [x, y] = [s.x - s.ty * c, s.y + s.tx * c];
        dropPath += `M${f(x - r)} ${f(y)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`;
      }
      start = end + gap;
    }
    slime.setAttribute('d', slimePath);
    drops.setAttribute('d', dropPath);
    reveal.setAttribute(
      'd',
      `M${route.map((s) => `${f(s.x)} ${f(s.y)}`).join('L')}`,
    );
    reveal.style.strokeDasharray = `${length} ${length}`;
  }

  function layout() {
    const w = holder.clientWidth;
    const h = holder.clientHeight;
    const r = parseFloat(getComputedStyle(frame).borderTopLeftRadius) || 0;
    scene.setAttribute(
      'viewBox',
      `${-MARGIN} ${-MARGIN} ${w + 2 * MARGIN} ${h + 2 * MARGIN}`,
    );
    // the snail stands about this far out from the frame
    const box = holder.getBoundingClientRect();
    const room = Math.min(
      box.left,
      document.documentElement.clientWidth - box.right,
    );
    route = routeRound(w, h, Math.min(r, w / 2, h / 2), room > 44);
    length = route.at(-1)!.d;
    drawTrail();
    render();
  }

  function render() {
    if (!route.length) return;
    const d = length * state.progress;
    if (lastD >= 0 && Math.abs(d - lastD) > 0.01) {
      const way = d > lastD ? 1 : -1;
      if (way !== heading) {
        heading = way;
        gsap.to(facing, {
          value: way,
          duration: 0.3,
          ease: 'sine.inOut',
          overwrite: true,
          onUpdate: render,
        });
      }
    }
    lastD = d;
    reached = Math.max(reached, state.progress);
    reveal.style.strokeDashoffset = String(length * (1 - reached));

    // Drawn facing left, so heading left along the top needs no turn
    const s = at(d);
    const angle = Math.atan2(s.ty, s.tx) * degreesPerRadian - 180;
    const size = narrow.matches ? 0.97 : 1.15;
    snail.setAttribute(
      'transform',
      `translate(${s.x - s.ty * OUT} ${s.y + s.tx * OUT}) rotate(${angle}) scale(${size})`,
    );
    facingGroup.setAttribute('transform', `scale(${facing.value} 1)`);
    // its body stretches and gathers as it goes
    const ripple = 1 + 0.06 * Math.sin(d / 9);
    stretch.setAttribute(
      'transform',
      `translate(6 0) scale(${ripple} 1) translate(-6 0)`,
    );
  }

  new ResizeObserver(layout).observe(holder);

  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    reached = 0;
    gsap.fromTo(
      state,
      { progress: 0 },
      {
        progress: 1,
        ease: 'none',
        onUpdate: render,
        scrollTrigger: {
          trigger: holder,
          start: 'top 90%',
          end: 'center 35%',
          scrub: 0.35,
        },
      },
    );

    // Eyes in, body in under the shell; a pause; then out again, slowly
    const hide = gsap
      .timeline({ paused: true })
      .to(stalks, {
        scaleY: 0,
        transformOrigin: '50% 100%',
        duration: 0.15,
        ease: 'power2.in',
      })
      .to(
        body,
        {
          scaleX: 0.3,
          transformOrigin: '63% 100%',
          duration: 0.22,
          ease: 'power2.in',
        },
        '<0.05',
      )
      .to(body, { scaleX: 1, duration: 0.6, ease: 'sine.out' }, '+=1.1')
      .to(stalks, { scaleY: 1, duration: 0.4, ease: 'back.out(2)' }, '-=0.2');

    const stopPoke = onPoke(snail, () => {
      if (!hide.isActive()) hide.restart();
    });

    return () => {
      stopPoke();
      state.progress = 1;
      facing.value = heading = 1;
      reached = 1;
      render();
    };
  });
  // The trail's shine is an SVG animation, which CSS can't stop
  media.add('(prefers-reduced-motion: reduce)', () => {
    scene.pauseAnimations();
    return () => scene.unpauseAnimations();
  });
}

document.querySelectorAll<HTMLElement>('.team-photo').forEach(animateSnail);
