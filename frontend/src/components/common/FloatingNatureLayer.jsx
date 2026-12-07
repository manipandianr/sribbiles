import { motion } from 'framer-motion';

const FLOATING_ITEMS = [
  { x: '6%', y: '18%', size: 28, color: '#2D6A4F', dur: 11, delay: 0 },
  { x: '88%', y: '24%', size: 24, color: '#40916C', dur: 13, delay: 1 },
  { x: '14%', y: '58%', size: 22, color: '#C5A267', dur: 12, delay: 2 },
  { x: '82%', y: '68%', size: 30, color: '#1B4332', dur: 14, delay: 0.5 },
  { x: '48%', y: '42%', size: 20, color: '#5F7E66', dur: 15, delay: 1.5 },
];

/**
 * Subtle ambient floating botanical leaves across the storefront.
 */
export default function FloatingNatureLayer() {
  return (
    <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
      {FLOATING_ITEMS.map((item, idx) => (
        <motion.div
          key={idx}
          style={{ left: item.x, top: item.y, width: item.size, height: item.size }}
          animate={{
            y: [0, -24, 0],
            x: [0, 12, 0],
            rotate: [0, 18, -12, 0],
          }}
          transition={{
            repeat: Infinity,
            duration: item.dur,
            delay: item.delay,
            ease: 'easeInOut',
          }}
          className="absolute opacity-25"
        >
          <svg viewBox="0 0 24 24" fill={item.color} xmlns="http://www.w3.org/2000/svg">
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
