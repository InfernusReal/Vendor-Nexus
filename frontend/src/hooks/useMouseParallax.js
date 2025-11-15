import { useEffect, useState } from 'react';

export const useMouseParallax = (strength = 12) => {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    let rafId;
    const handleMouseMove = (event) => {
      const { innerWidth, innerHeight } = window;
      const targetX = (event.clientX / innerWidth - 0.5) * strength;
      const targetY = (event.clientY / innerHeight - 0.5) * strength;

      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setOffset({ x: targetX, y: targetY });
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, [strength]);

  return offset;
};
