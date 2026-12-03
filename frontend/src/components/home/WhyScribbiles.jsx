import { Sparkles, Leaf, ShieldCheck, Truck } from 'lucide-react';

const PILLARS = [
  {
    icon: Leaf,
    title: 'Nature-Inspired Artistry',
    desc: 'Every droplet captures real botanical warmth, organic translucence, and delicate metallic leaf.',
  },
  {
    icon: Sparkles,
    title: 'Small-Batch Handcrafted',
    desc: 'Poured, cured, and hand-polished in Tamil Nadu so every single piece feels one-of-a-kind.',
  },
  {
    icon: ShieldCheck,
    title: 'Featherlight & Skin-Safe',
    desc: 'Crystal-clear UV-resistant resin paired with thoughtful finishes for effortless all-day wear.',
  },
  {
    icon: Truck,
    title: 'Pan-India Delivery',
    desc: 'Carefully cushioned in gift-ready keepsake boxes and delivered all over India in 5–7 business days.',
  },
];

export default function WhyScribbiles() {
  return (
    <section className="bg-cream/70 border-y border-beige py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold">
            Our Promise
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-2">
            Why Choose Scribbiles?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-warmwhite rounded-2xl p-6 border border-beige shadow-card3d hover:shadow-luxury hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-sage-50 border border-sage-200 flex items-center justify-center text-sage-600 mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-semibold text-ink mb-2">{item.title}</h3>
                <p className="text-sm text-ink-muted leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
