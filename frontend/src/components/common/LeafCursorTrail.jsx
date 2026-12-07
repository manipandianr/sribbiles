import { useEffect, useRef } from 'react';

/**
 * Rich interactive dark-green cursor aura + abundant 3D flying dark-green leaves & dewdrops on mouse move.
 */
export default function LeafCursorTrail() {
  const containerRef = useRef(null);
  const auraRef = useRef(null);
  const lastTimeRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    const aura = auraRef.current;
    if (!container) return;

    const leafColors = ['#0F2E1A', '#143320', '#1B4332', '#2D6A4F', '#1E3A2A'];

    const spawnLeaf = (x, y) => {
      const leaf = document.createElement('span');
      const size = 16 + Math.random() * 16;
      const color = leafColors[Math.floor(Math.random() * leafColors.length)];
      const offsetX = (Math.random() - 0.5) * 28;
      const offsetY = (Math.random() - 0.5) * 28;
      const driftX = (Math.random() - 0.5) * 140;
      const driftY = 45 + Math.random() * 90;
      const rotZStart = Math.random() * 360;
      const rotZEnd = rotZStart + (Math.random() - 0.5) * 320;
      const rotYEnd = (Math.random() - 0.5) * 180;

      leaf.style.position = 'fixed';
      leaf.style.left = `${x + offsetX}px`;
      leaf.style.top = `${y + offsetY}px`;
      leaf.style.width = `${size}px`;
      leaf.style.height = `${size}px`;
      leaf.style.pointerEvents = 'none';
      leaf.style.zIndex = '60';
      leaf.style.opacity = '0.96';
      leaf.style.filter = 'drop-shadow(0 3px 6px rgba(15, 46, 26, 0.35))';
      leaf.style.transform = `translate(-50%, -50%) rotateZ(${rotZStart}deg)`;
      leaf.style.transition =
        'transform 1.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.55s ease-out';

      leaf.innerHTML = `<svg viewBox="0 0 24 24" fill="${color}" xmlns="http://www.w3.org/2000/svg"><path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z"/></svg>`;

      container.appendChild(leaf);

      requestAnimationFrame(() => {
        leaf.style.transform = `translate(calc(-50% + ${driftX}px), calc(-50% + ${driftY}px)) rotateZ(${rotZEnd}deg) rotateY(${rotYEnd}deg) scale(0.45)`;
        leaf.style.opacity = '0';
      });

      setTimeout(() => {
        leaf.remove();
      }, 1600);
    };

    const handleMove = (e) => {
      if (aura) {
        aura.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
        aura.style.opacity = '1';
      }

      const now = performance.now();
      if (now - lastTimeRef.current < 14) return;
      lastTimeRef.current = now;

      const count = 5 + Math.floor(Math.random() * 3);
      for (let i = 0; i < count; i += 1) {
        spawnLeaf(e.clientX, e.clientY);
      }
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMove);
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      <div
        ref={auraRef}
        className="fixed top-0 left-0 -ml-6 -mt-6 w-12 h-12 rounded-full bg-emerald-800/30 border-2 border-emerald-900/50 shadow-[0_0_20px_rgba(20,83,45,0.4)] opacity-0 transition-opacity duration-150 pointer-events-none"
      />
    </div>
  );
}
