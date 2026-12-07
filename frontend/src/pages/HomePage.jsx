import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import api from '../api/client';
import HeroSection from '../components/home/HeroSection';
import CategoryShowcase from '../components/home/CategoryShowcase';
import WhyScribbiles from '../components/home/WhyScribbiles';
import HandmadeSection from '../components/home/HandmadeSection';
import ReviewsSection from '../components/home/ReviewsSection';
import InstagramGallery from '../components/home/InstagramGallery';
import NewsletterSection from '../components/home/NewsletterSection';
import ProductCard from '../components/common/ProductCard';
import DropletLoader from '../components/common/DropletLoader';
import ScrollReveal3D from '../components/common/ScrollReveal3D';

function ProductRow({ id, eyebrow, title, subtitle, products, viewAllTo }) {
  if (!products.length) return null;
  return (
    <section id={id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold">
            {eyebrow}
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-ink mt-1">{title}</h2>
          {subtitle && <p className="text-sm text-ink-muted mt-1">{subtitle}</p>}
        </div>
        <Link
          to={viewAllTo}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-sage-600 hover:text-gold-600 transition"
        >
          View All
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.slice(0, 4).map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/products', { params: { featured: 'true', limit: 4 } }),
      api.get('/products', { params: { bestSeller: 'true', limit: 4 } }),
      api.get('/products', { params: { newArrival: 'true', limit: 4 } }),
      api.get('/reviews', { params: { featured: 'true' } }),
    ])
      .then(([featRes, bestRes, newRes, revRes]) => {
        if (!active) return;
        setFeatured(featRes.data.products || []);
        setBestSellers(bestRes.data.products || []);
        setNewArrivals(newRes.data.products || []);
        setReviews(revRes.data.reviews || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <HeroSection />

      {loading ? (
        <DropletLoader label="Loading Scribbiles collections..." />
      ) : (
        <>
          <ScrollReveal3D>
            <ProductRow
              id="featured-collections"
              eyebrow="Signature Artistry"
              title="Featured Collections"
              subtitle="Handpicked resin droplets celebrated for their luminous clarity and botanical detail."
              products={featured}
              viewAllTo="/shop?featured=true"
            />
          </ScrollReveal3D>

          <ScrollReveal3D>
            <CategoryShowcase />
          </ScrollReveal3D>

          <ScrollReveal3D>
            <ProductRow
              id="best-sellers"
              eyebrow="Most Adored"
              title="Best Sellers"
              subtitle="Beloved pieces worn and gifted across India."
              products={bestSellers}
              viewAllTo="/shop?sort=bestseller"
            />
          </ScrollReveal3D>

          <ScrollReveal3D>
            <WhyScribbiles />
          </ScrollReveal3D>

          <ScrollReveal3D>
            <ProductRow
              id="new-arrivals"
              eyebrow="Fresh From the Studio"
              title="New Arrivals"
              subtitle="Newly cured necklaces, bracelets, and rings from Tamil Nadu."
              products={newArrivals}
              viewAllTo="/shop?sort=newest"
            />
          </ScrollReveal3D>

          <ScrollReveal3D>
            <HandmadeSection />
          </ScrollReveal3D>
          <ScrollReveal3D>
            <ReviewsSection reviews={reviews} />
          </ScrollReveal3D>
          <ScrollReveal3D>
            <InstagramGallery />
          </ScrollReveal3D>
          <ScrollReveal3D>
            <NewsletterSection />
          </ScrollReveal3D>
        </>
      )}
    </div>
  );
}
