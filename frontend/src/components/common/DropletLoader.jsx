import { motion } from 'framer-motion';

export default function DropletLoader({ label = 'Curating handcrafted pieces...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <motion.div
        animate={{ scale: [1, 1.08, 1], rotate: [0, 4, -4, 0] }}
        transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
        className="w-12 h-14 rounded-t-full rounded-b-[60%] bg-gradient-to-br from-sage-100 via-warmwhite to-gold-200 border border-gold-300/60 shadow-droplet flex items-center justify-center"
      >
        <div className="w-3 h-3 rounded-full bg-white/80 -translate-x-1 -translate-y-1.5 blur-[0.5px]" />
      </motion.div>
      <p className="text-sm tracking-wide text-ink-muted font-medium">{label}</p>
    </div>
  );
}
