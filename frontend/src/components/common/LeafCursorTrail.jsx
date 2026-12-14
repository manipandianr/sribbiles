import { useEffect, useRef } from 'react';

/**
 * Lightweight, smooth botanical leaf cursor trail (capped for 60fps performance).
 */
export default function LeafCursorTrail() {
  const containerRef = useRef(null);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const leafColors = ['#143320', '#1B4332', '#2D6A4F', '#40916C'];

    const spawnLeaf = (x, y) => {
      if (container.childElementCount >= 18) return;

      const leaf = document.createElement('span');
      const size = 14 + Math.random() * 10;
      const color = leafColors[Math.floor(Math.random() * leafColors.length)];
      const driftX = (Math.random() - 0.5) * 70;
      const driftY = 30 + Math.random() * 45;
      const rotZStart = Math.random() * 360;
      const rotZEnd = rotZStart + (Math.random() - 0.5) * 180;

      leaf.style.position = 'fixed';
      leaf.style.left = `${x}px`;
      leaf.style.top = `${y}px`;
      leaf.style.width = `${size}px`;
      leaf.style.height = `${size}px`;
      leaf.style.pointerEvents = 'none';
      leaf.style.zIndex = '60';
      leaf.style.opacity = '0.9';
      leaf.style.willChange = 'transform, opacity';
      leaf.style.transform = `translate(-50%, -50%) rotate(${rotZStart}deg)`;
      leaf.style.transition = 'transform 1s ease-out, opacity 1s ease-out';

      leaf.innerHTML = `<svg viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z"/></svg>`;

      container.appendChild(leaf);

      requestAnimationFrame(() => {
        leaf.style.transform = `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) rotate(${rotZEnd}deg) scale(0.45)`;
        leaf.style.opacity = '0';
      });

      setTimeout(() => {
        leaf.remove();
      }, 1050);
    };

    const handleMove = (e) => {
      const now = performance.now();
      if (now - lastTimeRef.current < 90) return;
      lastTimeRef.current = now;
      spawnLeaf(e.clientX, e.clientY);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[60] overflow-hidden" />;
}
