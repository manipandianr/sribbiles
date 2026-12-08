import { useState } from 'react';
import { MapPin, Truck, Clock, Mail, Phone, Send, Instagram } from 'lucide-react';
import api from '../api/client';
import { useSettings } from '../context/SettingsContext';
import { useToast } from '../components/common/ToastProvider';

export default function ContactPage() {
  const { settings } = useSettings();
  const { addToast } = useToast();
  const contact = settings?.contact || {};
  const shipping = settings?.shipping || {};

  const [form, setForm] = useState({ name: '', email: '', mobile: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      addToast(data.message);
      setForm({ name: '', email: '', mobile: '', message: '' });
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to send message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
          Get in Touch
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-ink mt-2">
          Contact Scribbiles
        </h1>
        <p className="text-sm sm:text-base text-ink-muted mt-2">
          Questions about a custom resin droplet piece, order status, or gifting? Write to our studio.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Studio Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-warmwhite rounded-3xl border border-beige p-7 shadow-card3d space-y-5">
            <h2 className="font-serif text-2xl font-bold text-ink">Studio & Delivery</h2>

            <div className="space-y-4 text-sm text-ink-muted">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-sage-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Business Location</p>
                  <p>{contact.location || shipping.businessLocation || 'Tamil Nadu, India'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Truck className="w-5 h-5 text-sage-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Delivery Coverage</p>
                  <p>{shipping.coverage || 'All over India'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-sage-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-ink">Estimated Delivery</p>
                  <p>{shipping.estimatedDelivery || '5–7 business days'}</p>
                </div>
              </div>

              {contact.email && (
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-ink">Email</p>
                    <a href={`mailto:${contact.email}`} className="hover:text-gold-600">
                      {contact.email}
                    </a>
                  </div>
                </div>
              )}

              {(contact.whatsapp || contact.phone) && (
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-ink">WhatsApp / Phone</p>
                    <a
                      href={`https://wa.me/${String(contact.whatsapp || contact.phone).replace(/\D/g, '')}?text=${encodeURIComponent('Hi SCRIBBILES, I would like to enquire about your handmade resin jewellery.')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sage-600 hover:text-gold-600 underline"
                    >
                      {contact.phone || '+91 70104 37818'} — Message on WhatsApp
                    </a>
                  </div>
                </div>
              )}

              {contact.instagramUrl && (
                <div className="flex items-start gap-3">
                  <Instagram className="w-5 h-5 text-gold-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-ink">Instagram</p>
                    <a
                      href={contact.instagramUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sage-600 hover:text-gold-600 underline"
                    >
                      Visit Scribbiles on Instagram
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-warmwhite rounded-3xl border border-beige p-7 sm:p-9 shadow-luxury space-y-5"
          >
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">Send Us a Message</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted mb-1.5">
                Message *
              </label>
              <textarea
                required
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="How can we help you today?"
                className="w-full px-4 py-3 rounded-xl bg-ivory border border-beige focus:border-gold-400 focus:outline-none text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium shadow-sm transition disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
