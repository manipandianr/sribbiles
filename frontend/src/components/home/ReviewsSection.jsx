import { Star, Quote } from 'lucide-react';

export default function ReviewsSection({ reviews = [] }) {
  if (!reviews.length) return null;

  return (
    <section className="bg-sage-50/70 border-y border-sage-100 py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
            Kind Words
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-2">
            Customer Reviews
          </h2>
          <p className="text-sm text-ink-muted mt-2">
            Stories from jewellery lovers wearing Scribbiles across India.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.slice(0, 6).map((rev) => (
            <div
              key={rev._id}
              className="bg-warmwhite rounded-2xl p-6 border border-beige shadow-card3d flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < rev.rating ? 'fill-gold-400 text-gold-400' : 'text-beige-dark'
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="w-5 h-5 text-gold-300" />
                </div>
                {rev.title && (
                  <h3 className="font-serif text-xl font-semibold text-ink mb-1.5">{rev.title}</h3>
                )}
                <p className="text-sm text-ink-muted leading-relaxed">“{rev.comment}”</p>
              </div>

              <div className="pt-3 border-t border-beige/70 flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">{rev.customerName}</span>
                <span className="text-sage-600">{rev.customerLocation}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
