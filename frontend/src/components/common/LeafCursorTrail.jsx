import { useEffect, useRef } from 'react';

/**
 * Interactive dark botanical leaf trail that flutters multiple leaves on mouse movement.
 */
export default function LeafCursorTrail() {
  const containerRef = useRef(null);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const colors = ['#1E3A2A', '#2F4F38', '#3B5E44', '#4B6651', '#7A5C2E'];

    const spawnLeaf = (x, y) => {
      const leaf = document.createElement('span');
      const size = 13 + Math.random() * 12;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const offsetX = (Math.random() - 0.5) * 16;
      const offsetY = (Math.random() - 0.5) * 16;
      const driftX = (Math.random() - 0.5) * 75;
      const driftY = 30 + Math.random() * 55;
      const rotStart = Math.random() * 360;
      const rotEnd = rotStart + (Math.random() - 0.5) * 220;

      leaf.style.position = 'fixed';
      leaf.style.left = `${x + offsetX}px`;
      leaf.style.top = `${y + offsetY}px`;
      leaf.style.width = `${size}px`;
      leaf.style.height = `${size}px`;
      leaf.style.pointerEvents = 'none';
      leaf.style.zIndex = '60';
      leaf.style.opacity = '0.92';
      leaf.style.transform = `translate(-50%, -50%) rotate(${rotStart}deg)`;
      leaf.style.transition =
        'transform 1.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.3s ease-out';

      leaf.innerHTML = `<svg viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z"/></svg>`;

      container.appendChild(leaf);

      requestAnimationFrame(() => {
        leaf.style.transform = `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) rotate(${rotEnd}deg) scale(0.45)`;
        leaf.style.opacity = '0';
      });

      setTimeout(() => {
        leaf.remove();
      }, 1350);
    };

    const handleMove = (e) => {
      const now = performance.now();
      if (now - lastTimeRef.current < 28) return;
      lastTimeRef.current = now;

      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i += 1) {
        spawnLeaf(e.clientX, e.clientY);
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[60] overflow-hidden" />;
}
