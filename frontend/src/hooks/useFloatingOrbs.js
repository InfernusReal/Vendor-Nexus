import { useLayoutEffect } from 'react';
import gsap from 'gsap';

export const useFloatingOrbs = (refs = [], options = {}) => {
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      refs.forEach((ref, index) => {
        if (!ref?.current) return;
        gsap.to(ref.current, {
          x: options.x || gsap.utils.random(-60, 60),
          y: options.y || gsap.utils.random(-40, 40),
          scale: 1.05 + index * 0.02,
          rotate: gsap.utils.random(-6, 6),
          filter: 'blur(60px)',
          duration: 5 + index,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
        });
      });
    });

    return () => ctx.revert();
  }, [refs, options.x, options.y]);
};
