import { Link } from 'react-router-dom';
import { MapPin, Truck, Clock, Instagram, Mail, Phone } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function Footer() {
  const { settings } = useSettings();
  const contact = settings?.contact || {};
  const shipping = settings?.shipping || {};

  return (
    <footer className="bg-cream border-t border-beige text-ink mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <div>
              <img
                src="/logo-scribbiles.jpg"
                alt="SCRIBBILES — From the Hands of Nature"
                className="h-16 w-auto rounded-xl object-contain border border-gold-300 shadow-sm mb-2"
              />
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              Handcrafted droplet resin necklaces, bracelets, and rings inspired by the quiet beauty of nature.
            </p>
            <div className="space-y-2 text-xs text-ink-muted pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sage-500 shrink-0" />
                {shipping.businessLocation || 'Tamil Nadu, India'}
              </p>
              <p className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-sage-500 shrink-0" />
                Delivery: {shipping.coverage || 'All over India'}
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-sage-500 shrink-0" />
                Estimated Delivery: {shipping.estimatedDelivery || '5–7 business days'}
              </p>
            </div>
          </div>

          {/* Collections */}
          <div>
            <h4 className="font-serif text-xl font-semibold mb-4">Collections</h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/shop" className="hover:text-gold-600 transition">
                  All Handcrafted Pieces
                </Link>
              </li>
              <li>
                <Link to="/category/necklaces" className="hover:text-gold-600 transition">
                  Resin Necklaces / Chains
                </Link>
              </li>
              <li>
                <Link to="/category/bracelets" className="hover:text-gold-600 transition">
                  Resin Bracelets
                </Link>
              </li>
              <li>
                <Link to="/category/rings" className="hover:text-gold-600 transition">
                  Resin Rings
                </Link>
              </li>
              <li>
                <Link to="/category/earrings" className="hover:text-gold-600 transition">
                  Resin Earrings
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-gold-600 transition">
                  Our Story & Craft
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Care */}
          <div>
            <h4 className="font-serif text-xl font-semibold mb-4">Customer Care</h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/faq" className="hover:text-gold-600 transition">
                  Frequently Asked Questions
                </Link>
              </li>
              <li>
                <Link to="/shipping-policy" className="hover:text-gold-600 transition">
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link to="/return-refund-policy" className="hover:text-gold-600 transition">
                  Return & Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/cancellation-policy" className="hover:text-gold-600 transition">
                  Cancellation Policy
                </Link>
              </li>
              <li>
                <Link to="/privacy-policy" className="hover:text-gold-600 transition">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-gold-600 transition">
                  Terms & Conditions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Studio */}
          <div>
            <h4 className="font-serif text-xl font-semibold mb-4">Studio & Connect</h4>
            <ul className="space-y-2.5 text-sm text-ink-muted">
              <li>
                <Link to="/contact" className="hover:text-gold-600 transition">
                  Contact Us Form
                </Link>
              </li>
              <li>
                <Link to="/account" className="hover:text-gold-600 transition">
                  Track My Orders
                </Link>
              </li>
              {contact.email && (
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-gold-500" />
                  <a href={`mailto:${contact.email}`} className="hover:text-gold-600 transition">
                    {contact.email}
                  </a>
                </li>
              )}
              {(contact.whatsapp || contact.phone) && (
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-gold-500" />
                  <a
                    href={`https://wa.me/${String(contact.whatsapp || contact.phone).replace(/\D/g, '')}?text=${encodeURIComponent('Hi SCRIBBILES, I would like to enquire about your handmade resin jewellery.')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-gold-600 transition"
                  >
                    {contact.phone || '+91 70104 37818'} (WhatsApp)
                  </a>
                </li>
              )}
              {contact.instagramUrl && (
                <li className="flex items-center gap-2 pt-1">
                  <Instagram className="w-4 h-4 text-gold-500" />
                  <a
                    href={contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-gold-600 transition"
                  >
                    Follow on Instagram
                  </a>
                </li>
              )}
              <li className="pt-3">
                <Link
                  to="/admin/login"
                  className="inline-flex items-center text-xs text-ink-soft hover:text-gold-600 underline underline-offset-4"
                >
                  Admin Studio Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-beige flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-soft">
          <p>© {new Date().getFullYear()} SCRIBBILES — From the Hands of Nature. All rights reserved.</p>
          <p>Handcrafted in Tamil Nadu • Currency: ₹ INR • Pan-India Shipping</p>
        </div>
      </div>
    </footer>
  );
}
