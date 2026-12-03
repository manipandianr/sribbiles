import { Instagram } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { resolveImageUrl, handleImgError } from '../../utils/imageUrl';

export default function InstagramGallery() {
  const { settings } = useSettings();
  const gallery = settings?.instagramGallery || [];
  const igUrl = settings?.contact?.instagramUrl;

  if (!gallery.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold">
            Studio Moments
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">
            Instagram Gallery
          </h2>
        </div>
        {igUrl && (
          <a
            href={igUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-medium text-sage-600 hover:text-gold-600 transition"
          >
            <Instagram className="w-4 h-4" />
            Follow Scribbiles
          </a>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {gallery.map((item, idx) => (
          <div
            key={idx}
            className="group relative aspect-square rounded-2xl overflow-hidden border border-beige bg-cream shadow-card3d"
          >
            <img
              src={resolveImageUrl(item.image)}
              alt={item.caption || 'Scribbiles handmade resin piece'}
              onError={handleImgError}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            {item.caption && (
              <div className="absolute inset-0 bg-ink/45 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                <p className="text-[11px] text-warmwhite leading-snug">{item.caption}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
