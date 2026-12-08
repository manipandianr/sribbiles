import { useMemo } from 'react';
import { motion } from 'framer-motion';

const LEAF_COLORS = ['#143320', '#1B4332', '#2D6A4F', '#40916C', '#52B788'];

/**
 * Global botanical tree backdrop + abundant falling green leaves across every storefront page.
 */
export default function FloatingNatureLayer() {
  const fallingLeaves = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        id: i,
        left: `${3 + ((i * 4.1) % 92)}%`,
        size: 14 + (i % 4) * 5,
        color: LEAF_COLORS[i % LEAF_COLORS.length],
        duration: 7 + (i % 5) * 2.2,
        delay: (i % 7) * 1.1,
        sway: (i % 2 === 0 ? 1 : -1) * (25 + (i % 4) * 15),
        rotateEnd: (i % 2 === 0 ? 1 : -1) * (260 + (i % 3) * 90),
      })),
    []
  );

  return (
    <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
      {/* Graceful botanical tree silhouette on left edge */}
      <svg
        viewBox="0 0 360 640"
        className="absolute -left-10 bottom-0 h-[85vh] w-auto opacity-25 text-sage-600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M95 640 C98 520, 102 420, 88 310 C75 210, 110 140, 155 75 M88 330 C130 280, 185 250, 250 220 M95 250 C145 190, 200 155, 270 135 M90 410 C55 360, 30 330, 10 300"
          stroke="#2D503C"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <ellipse cx="170" cy="110" rx="110" ry="70" fill="#2D6A4F" fillOpacity="0.45" />
        <ellipse cx="245" cy="160" rx="85" ry="55" fill="#40916C" fillOpacity="0.4" />
        <ellipse cx="95" cy="165" rx="90" ry="60" fill="#1B4332" fillOpacity="0.4" />
        <ellipse cx="220" cy="230" rx="75" ry="48" fill="#52B788" fillOpacity="0.35" />
      </svg>

      {/* Abundant falling green leaves */}
      {fallingLeaves.map((leaf) => (
        <motion.div
          key={leaf.id}
          style={{ left: leaf.left, top: '-40px', width: leaf.size, height: leaf.size }}
          animate={{
            y: ['0vh', '110vh'],
            x: [0, leaf.sway, -leaf.sway * 0.6, leaf.sway * 0.4],
            rotate: [0, leaf.rotateEnd],
            opacity: [0, 0.85, 0.8, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: leaf.duration,
            delay: leaf.delay,
            ease: 'linear',
          }}
          className="absolute"
        >
          <svg viewBox="0 0 24 24" fill={leaf.color} xmlns="http://www.w3.org/2000/svg">
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
