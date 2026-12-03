import { Link } from 'react-router-dom';
import { Heart, ArrowRight } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';
import Tilt3DCard from '../common/Tilt3DCard';

export default function HandmadeSection() {
  const { settings } = useSettings();
  const h = settings?.handmadeSection || {};

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-warmwhite rounded-3xl border border-beige shadow-luxury p-6 sm:p-10 lg:p-12">
        <div className="lg:col-span-6">
          <Tilt3DCard intensity={5}>
            <div className="rounded-2xl overflow-hidden border border-beige shadow-card3d aspect-[16/10]">
              <img
                src={resolveImageUrl(h.image)}
                alt="Handmade with love resin droplet jewellery"
                onError={handleImgError}
                className="w-full h-full object-cover"
              />
            </div>
          </Tilt3DCard>
        </div>

        <div className="lg:col-span-6 space-y-5 lg:pl-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-100 text-gold-600 text-xs font-semibold uppercase tracking-[0.16em]">
            <Heart className="w-3.5 h-3.5 fill-gold-400 text-gold-500" />
            {h.badge || 'Handmade with Love'}
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
            {h.heading || 'Poured by Hand, Inspired by Earth'}
          </h2>

          <p className="text-ink-muted text-base leading-relaxed">
            {h.description ||
              'Every Scribbiles droplet takes days of meticulous pouring, botanical placement, curing, and fine polishing in our Tamil Nadu workshop so you wear a miniature piece of nature.'}
          </p>

          <div className="pt-2">
            <Link
              to="/about"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-warmwhite hover:bg-sage-600 text-sm font-medium transition-colors"
            >
              Discover Our Story
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
