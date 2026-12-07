import { motion } from 'framer-motion';

/**
 * 3D Scrollytelling section wrapper that unfolds with depth as the user scrolls.
 */
export default function ScrollReveal3D({ children, delay = 0 }) {
  return (
    <div style={{ perspective: '1200px' }}>
      <motion.div
        initial={{ opacity: 0, y: 56, rotateX: 14, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
