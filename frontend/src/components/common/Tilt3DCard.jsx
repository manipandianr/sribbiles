import { useRef, useState } from 'react';

/**
 * Interactive 3D perspective tilt wrapper with soft specular light highlight.
 */
export default function Tilt3DCard({ children, className = '', intensity = 12 }) {
  const ref = useRef(null);
  const [transform, setTransform] = useState('rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * intensity * 2;
    const rotateX = (0.5 - py) * intensity * 2;
    setTransform(`rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015,1.015,1.015)`);
    setGlare({ x: px * 100, y: py * 100, opacity: 0.28 });
  };

  const handleLeave = () => {
    setTransform('rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlare((g) => ({ ...g, opacity: 0 }));
  };

  return (
    <div className="perspective-1000 h-full">
      <div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ transform }}
        className={`relative preserve-3d transition-transform duration-300 ease-out will-change-transform h-full ${className}`}
      >
        {children}
        <div
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.75) 0%, rgba(255,253,249,0) 60%)`,
          }}
        />
      </div>
    </div>
  );
}
