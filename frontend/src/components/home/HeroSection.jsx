import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Leaf } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';
import Tilt3DCard from '../common/Tilt3DCard';

export default function HeroSection() {
  const { settings } = useSettings();
  const hero = settings?.hero || {};
  const videoSrc = hero.bannerVideo || '/uploads/hero/hero-bg.mp4';

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-warmwhite via-ivory to-cream border-b border-beige">
      {/* Full-bleed HD Background (Admin-uploaded MP4 Video or Watermark-Free Cinematic Editorial) */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {videoSrc ? (
          <video
            key={videoSrc}
            autoPlay
            loop
            muted
            playsInline
            poster={resolveImageUrl(hero.bannerImage)}
            className="w-full h-full object-cover object-[center_55%]"
          >
            <source src={resolveImageUrl(videoSrc)} type="video/mp4" />
          </video>
        ) : (
          <motion.img
            src={resolveImageUrl('/uploads/hero/hero-red-square-neck.jpg')}
            alt="Woman wearing crimson square-neck satin gown with Scribbiles droplet jewellery"
            animate={{ scale: [1, 1.07, 1], x: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 18, ease: 'easeInOut' }}
            className="w-full h-full object-cover object-top"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/20 via-transparent to-transparent" />
      </div>

      {/* Subtle floating nature accents */}
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [0, 4, 0] }}
        transition={{ repeat: Infinity, duration: 7, ease: 'easeInOut' }}
        className="pointer-events-none hidden md:flex absolute top-8 right-10 z-10 glass-ivory rounded-full px-4 py-2 items-center gap-2 shadow-sm"
      >
        <Leaf className="w-4 h-4 text-sage-600" />
        <span className="text-xs font-bold tracking-wider uppercase text-ink">Botanical Resin Art</span>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative z-10 min-h-[85vh] flex items-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end w-full">
          {/* Transparent editorial overlay so background video is 100% clear */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: 'easeOut' }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-warmwhite/90 border border-sage-200 text-sage-700 text-xs font-bold tracking-[0.16em] uppercase shadow-sm backdrop-blur-sm">
              <Leaf className="w-3.5 h-3.5" />
              Handcrafted in Tamil Nadu • Pan-India Delivery
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-extrabold text-ink leading-[1.06] tracking-tight drop-shadow-[0_2px_10px_rgba(255,253,249,0.85)]">
              {hero.heading || "Nature's Beauty, Captured Forever."}
            </h1>

            <p className="text-base sm:text-lg text-ink font-semibold max-w-xl leading-relaxed drop-shadow-[0_1px_8px_rgba(255,253,249,0.9)]">
              {hero.subtitle || 'Handcrafted resin jewellery inspired by the little wonders of nature.'}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to="/shop"
                className="droplet-sheen inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white font-bold text-sm tracking-wide shadow-luxury transition-all active:scale-[0.98]"
              >
                {hero.primaryCtaText || 'Shop Now'}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <a
                href="#featured-collections"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-warmwhite/95 border border-gold-400 hover:border-gold-600 text-ink hover:text-gold-600 font-bold text-sm tracking-wide shadow-sm transition-all"
              >
                <Sparkles className="w-4 h-4 text-gold-500" />
                {hero.secondaryCtaText || 'Explore Collection'}
              </a>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-bold text-ink border-t border-ink/15 max-w-lg">
              <span>5–7 Business Days Delivery</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500" />
              <span>Small-Batch Resin Artistry</span>
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500" />
              <span>All-India Shipping</span>
            </div>
          </motion.div>

          {/* Compact Small Jewellery Card tucked slightly below-right so background subject stays visible */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut', delay: 0.1 }}
            className="lg:col-span-6 flex justify-end items-end pt-8 lg:pt-28"
          >
            <div className="w-56 sm:w-64 translate-y-4">
              <Tilt3DCard intensity={6}>
                <div className="relative rounded-2xl overflow-hidden shadow-luxury border-2 border-warmwhite bg-warmwhite">
                  <img
                    src={resolveImageUrl(hero.bannerImage)}
                    alt="SCRIBBILES Handmade Botanical Droplet Resin Jewellery"
                    onError={handleImgError}
                    className="w-full h-32 sm:h-36 object-cover"
                  />
                  <div className="px-3.5 py-2.5 bg-warmwhite">
                    <p className="font-serif text-sm font-bold text-ink">Pure Droplet Clarity</p>
                    <p className="text-[11px] font-semibold text-sage-600">Necklaces • Bracelets • Rings</p>
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
