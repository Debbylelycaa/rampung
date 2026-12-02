import { useEffect } from 'react';
import { canUsePointerMotion } from '../motion';

const SMOOTHING = 0.18;

/**
 * Menggerakkan kursor kustom, cahaya, dan efek parallax di panel ilustrasi.
 */
export function useHeroPointer(heroRef) {
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || !canUsePointerMotion()) {
      return undefined;
    }

    let rect = hero.getBoundingClientRect();
    let frame = null;
    const target = { x: rect.width / 2, y: rect.height / 2 };
    const current = { ...target };

    const render = () => {
      current.x += (target.x - current.x) * SMOOTHING;
      current.y += (target.y - current.y) * SMOOTHING;
      hero.style.setProperty('--cursor-x', `${current.x}px`);
      hero.style.setProperty('--cursor-y', `${current.y}px`);
      hero.style.setProperty('--parallax-x', (current.x / rect.width - 0.5).toFixed(3));
      hero.style.setProperty('--parallax-y', (current.y / rect.height - 0.5).toFixed(3));

      const isSettled = Math.abs(target.x - current.x) < 0.5 && Math.abs(target.y - current.y) < 0.5;
      frame = isSettled ? null : requestAnimationFrame(render);
    };

    const requestRender = () => {
      frame ??= requestAnimationFrame(render);
    };

    const handleEnter = (event) => {
      rect = hero.getBoundingClientRect();
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      Object.assign(current, target);
      hero.dataset.pointer = 'active';
      requestRender();
    };

    const handleMove = (event) => {
      target.x = event.clientX - rect.left;
      target.y = event.clientY - rect.top;
      requestRender();
    };

    const handleLeave = () => {
      delete hero.dataset.pointer;
      target.x = rect.width / 2;
      target.y = rect.height / 2;
      requestRender();
    };

    hero.addEventListener('pointerenter', handleEnter);
    hero.addEventListener('pointermove', handleMove);
    hero.addEventListener('pointerleave', handleLeave);

    return () => {
      hero.removeEventListener('pointerenter', handleEnter);
      hero.removeEventListener('pointermove', handleMove);
      hero.removeEventListener('pointerleave', handleLeave);
      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, [heroRef]);
}
