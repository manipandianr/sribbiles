import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Leaf } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';
import Tilt3DCard from '../common/Tilt3DCard';

export default function HeroSection() {
  const { settings } = useSettings();
  const hero = settings?.hero || {};

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-warmwhite via-ivory to-cream border-b border-beige">
      {/* Soft ambient organic light blobs */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-sage-100/50 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-10 w-[28rem] h-[28rem] rounded-full bg-gold-100/60 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold tracking-[0.16em] uppercase shadow-sm">
              <Leaf className="w-3.5 h-3.5" />
              Handcrafted in Tamil Nadu • Pan-India Delivery
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-[1.08] tracking-tight">
              {hero.heading || "Nature's Beauty, Captured Forever."}
            </h1>

            <p className="text-base sm:text-lg text-ink-muted max-w-xl leading-relaxed">
              {hero.subtitle || 'Handcrafted resin jewellery inspired by the little wonders of nature.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="droplet-sheen inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white font-medium text-sm tracking-wide shadow-luxury transition-all active:scale-[0.98]"
              >
                {hero.primaryCtaText || 'Shop Now'}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#featured-collections"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-warmwhite border border-gold-300 hover:border-gold-500 text-ink hover:text-gold-600 font-medium text-sm tracking-wide shadow-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-gold-500" />
                {hero.secondaryCtaText || 'Explore Collection'}
              </a>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-ink-muted border-t border-beige/80 max-w-lg">
              <span>5–7 Business Days Delivery</span>
              <span className="w-1 h-1 rounded-full bg-gold-400" />
              <span>Small-Batch Resin Artistry</span>
              <span className="w-1 h-1 rounded-full bg-gold-400" />
              <span>All-India Shipping</span>
            </div>
          </motion.div>

          {/* 3D Layered Visual Showcase using User's Actual Reference Jewellery Photos */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut', delay: 0.1 }}
            className="lg:col-span-6 relative"
          >
            <Tilt3DCard intensity={6}>
              <div className="relative rounded-3xl overflow-hidden shadow-luxury border-2 border-warmwhite bg-cream aspect-[16/10] sm:aspect-[16/10.5]">
                <img
                  src={resolveImageUrl(hero.bannerImage)}
                  alt="SCRIBBILES Handmade Botanical Droplet Resin Jewellery"
                  onError={handleImgError}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent pointer-events-none" />
              </div>
            </Tilt3DCard>

            {/* Floating 3D Accent Card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
              className="hidden sm:block absolute -bottom-7 -left-6 w-48 md:w-56 rounded-2xl overflow-hidden border-2 border-warmwhite shadow-luxury bg-warmwhite"
            >
              <img
                src={resolveImageUrl(hero.accentImage)}
                alt="Layered Resin Droplet Jewellery"
                className="w-full h-28 object-cover"
              />
              <div className="px-3.5 py-2.5 bg-warmwhite">
                <p className="font-serif text-sm font-semibold text-ink">Pure Droplet Clarity</p>
                <p className="text-[11px] text-sage-600">Necklaces • Bracelets • Rings</p>
              </div>
            </motion.div>

            {/* Translucent 3D Dewdrop Badge */}
            <motion.div
              animate={{ y: [0, 7, 0] }}
              transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
              className="hidden sm:flex absolute -top-5 -right-3 glass-ivory rounded-2xl px-4 py-3 shadow-droplet items-center gap-3"
            >
              <div className="w-8 h-10 rounded-t-full rounded-b-[65%] bg-gradient-to-br from-sage-100 via-white to-gold-200 border border-gold-300 shadow-inner" />
              <div>
                <p className="text-[11px] uppercase tracking-wider text-gold-600 font-semibold">From the Hands</p>
                <p className="font-serif text-base font-bold text-ink leading-none">of Nature</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
