import { useState, useEffect } from 'react';
import { Save, Upload, Plus, Trash2 } from 'lucide-react';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import { resolveImageUrl } from '../../utils/imageUrl';
import { useToast } from '../../components/common/ToastProvider';
import DropletLoader from '../../components/common/DropletLoader';

export default function AdminContentSettings() {
  const { settings, refreshSettings } = useSettings();
  const { addToast } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(JSON.parse(JSON.stringify(settings)));
  }, [settings]);

  if (!form) return <DropletLoader />;

  const uploadSingle = async (file, onDone) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('images', file);
    const { data } = await api.post('/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (data.images?.[0]?.url) {
      onDone(data.images[0].url);
      addToast('Image uploaded!');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', form);
      await refreshSettings();
      addToast('Website banners and content saved!');
    } catch (err) {
      addToast(err.response?.data?.message || 'Error saving settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Banners & Website Content
          </h1>
          <p className="text-sm text-ink-muted">
            Customize hero banner, contact details, social links, About Us, policies, and FAQs.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium shadow-sm"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Changes'}
        </button>
      </div>

      {/* Announcement & Hero Banner */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-5">
        <h2 className="font-serif text-2xl font-bold text-ink">Hero Banner & Announcement Bar</h2>

        <div className="space-y-3 p-4 rounded-2xl bg-ivory border border-beige">
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={form.announcementBar?.enabled ?? true}
              onChange={(e) =>
                setForm({
                  ...form,
                  announcementBar: { ...form.announcementBar, enabled: e.target.checked },
                })
              }
            />
            Show Top Announcement Bar
          </label>
          <input
            type="text"
            value={form.announcementBar?.text || ''}
            onChange={(e) =>
              setForm({
                ...form,
                announcementBar: { ...form.announcementBar, text: e.target.value },
              })
            }
            className="w-full px-3.5 py-2.5 rounded-xl bg-warmwhite border border-beige text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">Hero Heading</label>
            <input
              type="text"
              value={form.hero?.heading || ''}
              onChange={(e) => setForm({ ...form, hero: { ...form.hero, heading: e.target.value } })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">Hero Subtitle</label>
            <input
              type="text"
              value={form.hero?.subtitle || ''}
              onChange={(e) => setForm({ ...form, hero: { ...form.hero, subtitle: e.target.value } })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-ink-muted">Main Hero Banner Image</label>
            <div className="flex items-center gap-3">
              <img
                src={resolveImageUrl(form.hero?.bannerImage)}
                alt="Hero banner"
                className="w-24 h-16 rounded-xl object-cover border border-beige"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                Change Banner
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    uploadSingle(e.target.files?.[0], (url) =>
                      setForm({ ...form, hero: { ...form.hero, bannerImage: url } })
                    )
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-ink-muted">Floating Accent Image</label>
            <div className="flex items-center gap-3">
              <img
                src={resolveImageUrl(form.hero?.accentImage)}
                alt="Hero accent"
                className="w-24 h-16 rounded-xl object-cover border border-beige"
              />
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold cursor-pointer">
                <Upload className="w-4 h-4" />
                Change Accent
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    uploadSingle(e.target.files?.[0], (url) =>
                      setForm({ ...form, hero: { ...form.hero, accentImage: url } })
                    )
                  }
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-beige/70">
          <label className="block text-xs font-semibold text-ink-muted">
            Hero Background Video (MP4 / WEBM)
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={form.hero?.bannerVideo || ''}
              onChange={(e) => setForm({ ...form, hero: { ...form.hero, bannerVideo: e.target.value } })}
              placeholder="/uploads/hero/hero-bg.mp4 (leave blank for image-only hero)"
              className="flex-1 min-w-[240px] px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
            />
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold cursor-pointer">
              <Upload className="w-4 h-4" />
              Upload Video (.mp4)
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={(e) =>
                  uploadSingle(e.target.files?.[0], (url) =>
                    setForm({ ...form, hero: { ...form.hero, bannerVideo: url } })
                  )
                }
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Contact & Social Links */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <h2 className="font-serif text-2xl font-bold text-ink">Contact Info & Social Media Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            ['email', 'Support Email'],
            ['phone', 'Phone Number'],
            ['whatsapp', 'WhatsApp Number'],
            ['location', 'Business Location'],
            ['instagramUrl', 'Instagram URL'],
            ['facebookUrl', 'Facebook URL'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-ink-muted mb-1">{label}</label>
              <input
                type="text"
                value={form.contact?.[key] || ''}
                onChange={(e) =>
                  setForm({ ...form, contact: { ...form.contact, [key]: e.target.value } })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* About Us */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <h2 className="font-serif text-2xl font-bold text-ink">About Us & Brand Story</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            ['heading', 'About Heading'],
            ['intro', 'Brand Intro'],
            ['ourStory', 'Our Story'],
            ['ourInspiration', 'Our Inspiration'],
            ['craftsmanship', 'Handmade Craftsmanship'],
            ['mission', 'Our Mission'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-ink-muted mb-1">{label}</label>
              <textarea
                rows={3}
                value={form.about?.[key] || ''}
                onChange={(e) => setForm({ ...form, about: { ...form.about, [key]: e.target.value } })}
                className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Policies */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <h2 className="font-serif text-2xl font-bold text-ink">Store Policies</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            ['privacyPolicy', 'Privacy Policy'],
            ['termsAndConditions', 'Terms & Conditions'],
            ['shippingPolicy', 'Shipping Policy'],
            ['returnRefundPolicy', 'Return & Refund Policy'],
            ['cancellationPolicy', 'Cancellation Policy'],
          ].map(([key, label]) => (
            <div key={key}>
              <label className="block text-xs font-semibold text-ink-muted mb-1">{label}</label>
              <textarea
                rows={3}
                value={form.policies?.[key] || ''}
                onChange={(e) =>
                  setForm({ ...form, policies: { ...form.policies, [key]: e.target.value } })
                }
                className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-ink">FAQs</h2>
          <button
            type="button"
            onClick={() =>
              setForm({
                ...form,
                faqs: [...(form.faqs || []), { question: '', answer: '' }],
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add FAQ
          </button>
        </div>

        {(form.faqs || []).map((faq, idx) => (
          <div key={idx} className="p-4 rounded-2xl bg-ivory border border-beige space-y-2 relative">
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  faqs: form.faqs.filter((_, i) => i !== idx),
                })
              }
              className="absolute top-3 right-3 text-rose-600"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <input
              type="text"
              placeholder="Question"
              value={faq.question}
              onChange={(e) => {
                const next = [...form.faqs];
                next[idx].question = e.target.value;
                setForm({ ...form, faqs: next });
              }}
              className="w-full pr-8 px-3 py-2 rounded-xl bg-warmwhite border border-beige text-sm font-medium"
            />
            <textarea
              rows={2}
              placeholder="Answer"
              value={faq.answer}
              onChange={(e) => {
                const next = [...form.faqs];
                next[idx].answer = e.target.value;
                setForm({ ...form, faqs: next });
              }}
              className="w-full px-3 py-2 rounded-xl bg-warmwhite border border-beige text-sm"
            />
          </div>
        ))}
      </div>

      {/* Instagram Gallery */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-2xl font-bold text-ink">Instagram Gallery</h2>
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sage-50 border border-sage-200 text-sage-600 text-xs font-semibold cursor-pointer">
            <Upload className="w-4 h-4" />
            Add Gallery Photo
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                uploadSingle(e.target.files?.[0], (url) =>
                  setForm({
                    ...form,
                    instagramGallery: [...(form.instagramGallery || []), { image: url, caption: '' }],
                  })
                )
              }
              className="hidden"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(form.instagramGallery || []).map((item, idx) => (
            <div key={idx} className="p-3 rounded-2xl bg-ivory border border-beige space-y-2 relative">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    instagramGallery: form.instagramGallery.filter((_, i) => i !== idx),
                  })
                }
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center text-xs"
              >
                ×
              </button>
              <img
                src={resolveImageUrl(item.image)}
                alt="Instagram gallery preview"
                className="w-full h-32 rounded-xl object-cover border border-beige"
              />
              <input
                type="text"
                placeholder="Caption"
                value={item.caption || ''}
                onChange={(e) => {
                  const next = [...form.instagramGallery];
                  next[idx].caption = e.target.value;
                  setForm({ ...form, instagramGallery: next });
                }}
                className="w-full px-3 py-1.5 rounded-xl bg-warmwhite border border-beige text-xs"
              />
            </div>
          ))}
        </div>
      </div>
    </form>
  );
}
