// The illustrations' little reactions: a mouse or pen sets them off by
// hovering, a finger by tapping. A tap is a click that began with a touch,
// so a finger that starts a scroll on them doesn't count.

export type Poke = 'hover' | 'tap';

export function onPoke(target: Element, react: (how: Poke) => void) {
  let touched = false;
  function down(event: Event) {
    touched = (event as PointerEvent).pointerType === 'touch';
  }
  function enter(event: Event) {
    if ((event as PointerEvent).pointerType !== 'touch') react('hover');
  }
  function tap() {
    if (touched) react('tap');
  }
  target.addEventListener('pointerdown', down);
  target.addEventListener('pointerenter', enter);
  target.addEventListener('click', tap);
  return () => {
    target.removeEventListener('pointerdown', down);
    target.removeEventListener('pointerenter', enter);
    target.removeEventListener('click', tap);
  };
}
