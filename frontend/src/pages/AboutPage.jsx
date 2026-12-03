import { Link } from 'react-router-dom';
import { Leaf, Sparkles, Heart, Compass, ArrowRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { resolveImageUrl } from '../utils/imageUrl';
import Tilt3DCard from '../components/common/Tilt3DCard';

export default function AboutPage() {
  const { settings } = useSettings();
  const about = settings?.about || {};

  const chapters = [
    {
      icon: Compass,
      title: 'Our Story',
      body:
        about.ourStory ||
        'Born in a sunlit studio in Tamil Nadu, Scribbiles began with a simple fascination: preserving the fleeting brilliance of morning dew, botanical petals, and organic hues inside crystal-clear resin droplets.',
    },
    {
      icon: Leaf,
      title: 'Our Inspiration',
      body:
        about.ourInspiration ||
        'From monsoon raindrops resting on tender leaves to shimmering coastal sunlight and pressed wild blooms, every Scribbiles piece carries a quiet fragment of the natural world.',
    },
    {
      icon: Sparkles,
      title: 'Handmade Craftsmanship',
      body:
        about.craftsmanship ||
        'Each necklace, bracelet, and ring is hand-poured in small batches, cured with patience, delicately shaped, and hand-polished to a mirror-like glass finish—ensuring no two pieces are ever identical.',
    },
    {
      icon: Heart,
      title: 'Our Mission',
      body:
        about.mission ||
        'Our mission is to craft soulful, lightweight, enduring wearable art that connects modern elegance with authentic handmade craftsmanship from Tamil Nadu to doorsteps across India.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Hero Story */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold uppercase tracking-[0.18em]">
            <Leaf className="w-3.5 h-3.5" />
            SCRIBBILES • Tamil Nadu, India
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-ink leading-tight">
            {about.heading || 'From the Hands of Nature'}
          </h1>
          <p className="text-base sm:text-lg text-ink-muted leading-relaxed">
            {about.intro ||
              'Scribbiles is a handmade jewellery brand inspired by the natural beauty around us. We transform nature-inspired elements into unique droplet resin jewellery, creating special pieces that bring creativity, elegance and a little touch of nature into everyday life.'}
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium shadow-sm transition"
            >
              Explore Our Creations
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <Tilt3DCard intensity={5}>
            <div className="rounded-3xl overflow-hidden border-2 border-warmwhite shadow-luxury aspect-[16/10]">
              <img
                src={resolveImageUrl(about.aboutImage || '/uploads/samples/hero-layered-dewdrop-suite.jpg')}
                alt="Scribbiles handmade nature-inspired droplet resin jewellery"
                className="w-full h-full object-cover"
              />
            </div>
          </Tilt3DCard>
        </div>
      </div>

      {/* 4 Chapters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
        {chapters.map((ch) => {
          const Icon = ch.icon;
          return (
            <div
              key={ch.title}
              className="bg-warmwhite rounded-3xl border border-beige p-7 sm:p-8 shadow-card3d space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-gold-100 text-gold-600 flex items-center justify-center">
                <Icon className="w-6 h-6" />
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">{ch.title}</h2>
              <p className="text-sm sm:text-base text-ink-muted leading-relaxed">{ch.body}</p>
            </div>
          );
        })}
      </div>

      {/* Visual Gallery Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="rounded-2xl overflow-hidden border border-beige shadow-card3d aspect-[4/3]">
          <img
            src={resolveImageUrl('/uploads/samples/bracelet-emerald-gold-drops.jpg')}
            alt="Emerald and gold resin bracelet"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="rounded-2xl overflow-hidden border border-beige shadow-card3d aspect-[4/3]">
          <img
            src={resolveImageUrl('/uploads/samples/hero-botanical-resin-suite.jpg')}
            alt="Pressed botanical resin suite"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="rounded-2xl overflow-hidden border border-beige shadow-card3d aspect-[4/3]">
          <img
            src={resolveImageUrl('/uploads/samples/bracelet-pastel-gold-foil-drops.jpg')}
            alt="Pastel teardrop resin charm bracelet"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </div>
  );
}
