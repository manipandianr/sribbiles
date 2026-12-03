import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';
import Tilt3DCard from '../common/Tilt3DCard';

export default function CategoryShowcase() {
  const { categories } = useSettings();

  if (!categories.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
          Curated Forms
        </span>
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-2">
          Shop by Category
        </h2>
        <p className="text-sm sm:text-base text-ink-muted mt-2">
          Explore delicate resin droplets shaped into timeless necklaces, charm bracelets, and sculpted rings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
        {categories.map((cat) => (
          <Tilt3DCard key={cat._id} intensity={6}>
            <Link
              to={`/category/${cat.slug}`}
              className="group relative block rounded-3xl overflow-hidden bg-warmwhite border border-beige shadow-card3d hover:shadow-luxury transition-all duration-300 aspect-[4/4.2]"
            >
              <img
                src={resolveImageUrl(cat.image)}
                alt={cat.name}
                onError={handleImgError}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/65 via-ink/15 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 flex items-end justify-between text-warmwhite">
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-xs sm:text-sm text-warmwhite/85 mt-1 line-clamp-2 max-w-xs">
                      {cat.description}
                    </p>
                  )}
                </div>
                <span className="w-10 h-10 rounded-full bg-warmwhite/90 text-ink flex items-center justify-center shrink-0 group-hover:bg-gold-400 group-hover:text-white transition-colors">
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </div>
            </Link>
          </Tilt3DCard>
        ))}
      </div>
    </section>
  );
}
